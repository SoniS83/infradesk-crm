const base = (size, children) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {children}
  </svg>
)

export const SiteIcon = {
  pool: (s = 28) => base(s, <><path d="M2 18c2 1.3 4 1.3 6 0s4-1.3 6 0 4 1.3 6 0" /><path d="M2 14c2 1.3 4 1.3 6 0s4-1.3 6 0 4 1.3 6 0" /><path d="M8 12V5a2 2 0 0 1 4 0" /><path d="M16 12V5a2 2 0 0 0-4 0" /><path d="M8 8h8" /></>),
  gym: (s = 28) => base(s, <><path d="M6 7v10M3 9v6M18 7v10M21 9v6M6 12h12" /></>),
  club: (s = 28) => base(s, <><path d="M3 21h18M5 21V10l7-6 7 6v11" /><path d="M9 21v-6h6v6" /></>),
  kids: (s = 28) => base(s, <><circle cx="12" cy="5" r="2" /><path d="M12 7v7M8 10h8M9 21l3-7 3 7" /></>),
  shield: (s = 28) => base(s, <><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></>),
  power: (s = 28) => base(s, <><path d="M13 2L4 14h7l-1 8 9-12h-7z" /></>),
  tree: (s = 28) => base(s, <><path d="M12 22v-6" /><path d="M12 2l6 8h-3l4 6H5l4-6H6z" /></>),
  car: (s = 28) => base(s, <><path d="M5 17h14M5 17v2M19 17v2M3 13l2-6h14l2 6v4H3z" /><circle cx="7.5" cy="14.5" r="1" /><circle cx="16.5" cy="14.5" r="1" /></>),
  phone: (s = 22) => base(s, <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />),
  mail: (s = 22) => base(s, <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>),
  pin: (s = 22) => base(s, <><path d="M12 22s7-6.3 7-12a7 7 0 0 0-14 0c0 5.7 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>),
  clock: (s = 22) => base(s, <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>),
  instagram: (s = 18) => base(s, <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></>),
  facebook: (s = 18) => base(s, <path d="M15 3h-2.5A4.5 4.5 0 0 0 8 7.5V10H5.5v4H8v7h4v-7h3l1-4h-4V7.5a.5.5 0 0 1 .5-.5H15z" />),
  youtube: (s = 18) => base(s, <><rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></>),
  linkedin: (s = 18) => base(s, <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>),
}
