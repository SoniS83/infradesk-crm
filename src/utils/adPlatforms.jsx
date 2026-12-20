const svg = (size, children, viewBox = '0 0 24 24') => (
  <svg width={size} height={size} viewBox={viewBox} aria-hidden>
    {children}
  </svg>
)

export const AD_PLATFORMS = [
  {
    id: 'instagram',
    label: 'Instagram',
    source: 'Instagram',
    color: '#E1306C',
    gradient: 'linear-gradient(135deg, #FEDA75 0%, #FA7E1E 25%, #D62976 50%, #962FBF 75%, #4F5BD5 100%)',
    cta: 'Book your dream home from Instagram',
    icon: (s = 28) =>
      svg(
        s,
        <>
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="#fff" strokeWidth="2" />
          <circle cx="12" cy="12" r="4.3" fill="none" stroke="#fff" strokeWidth="2" />
          <circle cx="17.4" cy="6.6" r="1.3" fill="#fff" />
        </>,
      ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    source: 'Facebook Ads',
    color: '#1877F2',
    gradient: 'linear-gradient(135deg, #1877F2 0%, #0B5FCC 100%)',
    cta: 'Get exclusive Facebook offer pricing',
    icon: (s = 28) =>
      svg(
        s,
        <path
          fill="#fff"
          d="M13.5 21.5v-7.7h2.6l.4-3h-3V8.9c0-.9.3-1.5 1.5-1.5h1.6V4.7c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6v7.7h3.1Z"
        />,
      ),
  },
  {
    id: 'youtube',
    label: 'YouTube',
    source: 'YouTube Ads',
    color: '#FF0000',
    gradient: 'linear-gradient(135deg, #FF0000 0%, #C4302B 100%)',
    cta: 'Watched our video? Book a site visit',
    icon: (s = 28) =>
      svg(
        s,
        <>
          <rect x="2" y="5" width="20" height="14" rx="4" fill="#fff" />
          <path d="M10 9v6l5.2-3L10 9Z" fill="#FF0000" />
        </>,
      ),
  },
  {
    id: 'google',
    label: 'Google',
    source: 'Google Ads',
    color: '#4285F4',
    gradient: 'linear-gradient(135deg, #4285F4 0%, #34A853 100%)',
    cta: 'Searching for a home? Talk to our expert',
    icon: (s = 28) =>
      svg(
        s,
        <path
          fill="#fff"
          d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3ZM12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Zm-5.6-8.1a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6ZM12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6Z"
        />,
      ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    source: 'LinkedIn Ads',
    color: '#0A66C2',
    gradient: 'linear-gradient(135deg, #0A66C2 0%, #004182 100%)',
    cta: 'Smart investment for professionals',
    icon: (s = 28) =>
      svg(
        s,
        <path
          fill="#fff"
          d="M6.9 8.8H3.6V20h3.3V8.8ZM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8ZM20.4 13.6c0-3-1.6-5-4.3-5-1.6 0-2.6.9-3 1.6V8.8H9.8V20h3.3v-5.6c0-1.5.3-2.9 2.1-2.9s1.9 1.7 1.9 3V20h3.3v-6.4Z"
        />,
      ),
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    source: 'WhatsApp',
    color: '#25D366',
    gradient: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
    cta: 'Chat with us about your new home',
    icon: (s = 28) =>
      svg(
        s,
        <path
          fill="#fff"
          d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.3 21.7l4.8-1.3A9.8 9.8 0 1 0 12 2.2Zm5.7 13.9c-.2.7-1.4 1.3-2 1.4-.5.1-1.2.1-1.9-.1a17 17 0 0 1-1.7-.6 13.4 13.4 0 0 1-5.2-4.6c-.4-.5-1.2-1.7-1.2-3.2s.8-2.3 1.1-2.6c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .7.5l1 2.4c.1.2.1.4 0 .6l-.3.5-.4.5c-.2.2-.3.4-.1.7.2.4.9 1.4 1.9 2.3 1.3 1.1 2.4 1.5 2.7 1.7.3.2.5.1.7-.1l1-1.2c.2-.3.4-.3.7-.2l2.3 1.1c.3.2.6.2.6.4.1.2.1.8-.1 1.4Z"
        />,
      ),
  },
]

export const AD_PLATFORM_BY_ID = Object.fromEntries(AD_PLATFORMS.map((p) => [p.id, p]))

export const SOURCE_COLORS = {
  ...Object.fromEntries(AD_PLATFORMS.map((p) => [p.source, p.color])),
  Website: '#C9A84C',
}

export function adFormUrl(slug) {
  return `${window.location.origin}/f/${slug}`
}
