import React from 'react'

/**
 * The HreFTrack mark: the HreF linked-tiles mark with the link symbol in its brass meeting space.
 * Master files live in the href-institute repo under brand/. Use variant="light" on light backgrounds.
 */
export function LogoIcon({ className = "w-6 h-6", variant = 'dark' }: { className?: string, variant?: 'light' | 'dark' }) {
  const isDarkBg = variant === 'dark'
  const back = isDarkBg ? '#6b95f0' : '#2563eb'
  const front = isDarkBg ? '#ffffff' : '#1b2438'
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <path d="M30 23H41V34A7 7 0 0 1 34 41H23V30A7 7 0 0 1 30 23Z" fill="#e0a85a" />
      <g transform="translate(32 32) scale(.624) translate(-12 -12)" fill="none" stroke="#1b2438" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></g>
      <rect x="8" y="8" width="36" height="36" rx="10" fill="none" stroke={back} strokeWidth="6" />
      <rect x="20" y="20" width="36" height="36" rx="10" fill="none" stroke={front} strokeWidth="6" />
      <path d="M14 44H26" fill="none" stroke={back} strokeWidth="6" />
    </svg>
  )
}

export function LogoText({ className = "text-xl font-bold tracking-wider", variant = 'dark' }: { className?: string, variant?: 'light' | 'dark' }) {
  const isDarkBg = variant === 'dark'
  return (
    <span className={`flex items-center ${className}`}>
      <span className={isDarkBg ? "text-white" : "text-slate-900"}>HreF</span>
      <span className={isDarkBg ? "text-blue-400" : "text-blue-600"}>Track</span>
    </span>
  )
}

export function Logo({ className = "text-xl font-bold tracking-wider", iconClassName = "w-6 h-6 mr-2", variant = 'dark' }: { className?: string, iconClassName?: string, variant?: 'light' | 'dark' }) {
  return (
    <div className="flex items-center">
      <LogoIcon className={iconClassName} variant={variant} />
      <LogoText className={className} variant={variant} />
    </div>
  )
}
