import React from 'react'

/**
 * The HreFTrack mark: the HreF "Link" mark with a checklist in its green square.
 * Master files live in the href-institute repo under brand/. Use variant="light" on light backgrounds.
 */
export function LogoIcon({ className = "w-6 h-6", variant = 'dark' }: { className?: string, variant?: 'light' | 'dark' }) {
  const isDarkBg = variant === 'dark'
  const outline = isDarkBg ? '#ffffff' : '#16181d'
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect x="12" y="12" width="30" height="30" rx="8" fill="none" stroke={outline} strokeWidth="5.5" />
      <rect x="24" y="24" width="30" height="30" rx="8" fill="#1f7a55" />
      <g transform="translate(39 39) scale(0.75) translate(-12 -12)" fill="none" stroke="#ffffff" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m3 7 2 2 4-4" /><path d="m3 17 2 2 4-4" /><path d="M13 7h8" /><path d="M13 17h8" /></g>
    </svg>
  )
}

/** "HreF" in the text colour and "Track" in the logo green, Geist 650 at -2% like the brand kit lockups. */
export function LogoText({ className = "text-lg font-[650] tracking-[-0.02em]", variant = 'dark' }: { className?: string, variant?: 'light' | 'dark' }) {
  const isDarkBg = variant === 'dark'
  return (
    <span className={`flex items-center ${className}`}>
      <span className={isDarkBg ? "text-white" : "text-slate-950"}>HreF</span>
      <span className={isDarkBg ? "text-brand-400" : "text-brand-600"}>Track</span>
    </span>
  )
}

export function Logo({ className = "text-lg font-[650] tracking-[-0.02em]", iconClassName = "w-8 h-8 mr-2", variant = 'dark' }: { className?: string, iconClassName?: string, variant?: 'light' | 'dark' }) {
  return (
    <div className="flex items-center">
      <LogoIcon className={iconClassName} variant={variant} />
      <LogoText className={className} variant={variant} />
    </div>
  )
}
