import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { schoolDayStart, SCHOOL_TIME_ZONE } from '@/lib/today'

/**
 * Shared server helpers for the admin records pages (English Hours, Mabbeppa, Action Plan): the date range and
 * search read from the address, paging, and CSV export. Plain server code: no "use client".
 */

export const PER_PAGE = 25

export const RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
] as const

export type Range = (typeof RANGES)[number]['value']

export type SearchParams = Record<string, string | string[] | undefined>

export type RecordFilters = { range: Range; q: string; page: number }

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

/** The tab in the address, if it is one of the page's tabs; otherwise the first (records) tab. */
export function pickTab<T extends string>(searchParams: SearchParams, tabs: readonly T[]): T {
  const tab = first(searchParams.tab)
  return (tabs as readonly string[]).includes(tab ?? '') ? (tab as T) : tabs[0]
}

/** Letters, digits, spaces and a few name characters only, so a search can't change the database filter. */
const UNSAFE_SEARCH = new RegExp("[^\\p{L}\\p{N}\\s.'-]", 'gu')

export function cleanSearch(value: string | undefined) {
  return (value ?? '').replace(UNSAFE_SEARCH, ' ').replace(/\s+/g, ' ').trim().slice(0, 60)
}

export function readFilters(searchParams: SearchParams, defaultRange: Range = '7d'): RecordFilters {
  const range = first(searchParams.range)
  const page = Number.parseInt(first(searchParams.page) ?? '1', 10)
  return {
    range: RANGES.some((r) => r.value === range) ? (range as Range) : defaultRange,
    q: cleanSearch(first(searchParams.q)),
    page: Number.isFinite(page) && page > 0 ? page : 1,
  }
}

/** The start of the range as an ISO time (school midnight), or null for all time. */
export function rangeStart(range: Range, now = new Date()) {
  if (range === 'all') return null
  const days = range === 'today' ? 0 : range === '7d' ? 6 : 29
  const start = new Date(schoolDayStart(now))
  start.setUTCDate(start.getUTCDate() - days)
  return start.toISOString()
}

/** A link to the same page with some parameters changed; empty or default values are left out of the address. */
export function hrefWith(path: string, params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '' || (key === 'page' && value === 1)) continue
    query.set(key, String(value))
  }
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

/** "2026-12-14": the calendar date in school time (for date columns). */
export const SCHOOL_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: SCHOOL_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

/** "14 Dec 2026" for a calendar date such as "2026-12-14" (no time zone shift). */
export function calendarDate(date: string) {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  if (!y || !m || !d) return date
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, d)))
}

/** "14 Dec 2026, 13:40" in school time. */
export function schoolDateTime(iso: string) {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: SCHOOL_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso))
}

/** One related row from a Supabase join, which may come back as an object or a one-item list. */
export function one<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/** Checks the caller is a Track admin (role read from the database, never a cookie). Returns the client or null. */
export async function adminClient() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? supabase : null
}

/** Reads every row of a query, 1000 at a time (the database returns at most 1000 per request), up to a cap. */
export async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>, cap = 20000) {
  const rows: T[] = []
  for (let from = 0; from < cap; from += 1000) {
    const { data, error } = await page(from, Math.min(from + 999, cap - 1))
    if (error) throw error
    rows.push(...(data ?? []))
    if (!data || data.length < 1000) break
  }
  return rows
}

function csvCell(value: unknown) {
  const text = value === null || value === undefined ? '' : String(value)
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

/** A CSV download (with a byte-order mark so spreadsheet apps read names with accents correctly). */
export function csvResponse(rows: Record<string, unknown>[], headers: string[], filename: string) {
  const body = [headers.map(csvCell).join(','), ...rows.map((row) => headers.map((h) => csvCell(row[h])).join(','))].join('\n')
  return new NextResponse('﻿' + body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  })
}

export function forbidden() {
  return new NextResponse('Forbidden', { status: 403 })
}
