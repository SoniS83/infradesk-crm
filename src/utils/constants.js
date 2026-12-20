export const COLORS = {
  navy: '#0A1628',
  navyMid: '#142240',
  navyLight: '#1E3A5F',
  gold: '#C9A84C',
  goldLight: '#E8D5A3',
  offWhite: '#F5F3EE',
  white: '#FFFFFF',
  silver: '#E5E0D8',
  border: '#E5E0D8',
  text: '#1A2B45',
  textMuted: '#8B95A8',
  green: '#2D7A4F',
  greenLight: '#E8F5EE',
  greenBg: '#E8F5EE',
  red: '#C0392B',
  redLight: '#FDECEA',
  redBg: '#FDECEA',
  blue: '#2B6CB0',
  blueLight: '#EBF3FB',
  blueBg: '#EBF3FB',
  orange: '#D97706',
  orangeLight: '#FEF3C7',
  orangeBg: '#FEF3C7',
}

export const STAGES = [
  'New Lead',
  'Contacted',
  'Site Visit',
  'Negotiation',
  'Won',
  'Lost',
]

export const PRIORITIES = ['Hot', 'Warm', 'Cold']

export const SOURCES = [
  'Facebook Ads',
  'Google Ads',
  'Instagram',
  '99acres',
  'MagicBricks',
  'Housing.com',
  'NoBroker',
  'Referral',
  'Walk-in',
  'YouTube Ads',
  'LinkedIn Ads',
  'WhatsApp',
  'Website',
]

export const CITIES = [
  'Surat',
  'Ahmedabad',
  'Mumbai',
  'Pune',
  'Bangalore',
  'Vadodara',
  'Rajkot',
  'Delhi',
]

export const SIDEBAR_WIDTH = 220

export const FONT_BRAND = '"Cormorant Garamond", "Instrument Serif", Georgia, serif'
export const FONT_UI = '"DM Sans", "Plus Jakarta Sans", system-ui, sans-serif'

export function stageColor(stage) {
  const map = {
    'New Lead': COLORS.blue,
    Contacted: COLORS.navyLight,
    'Site Visit': COLORS.orange,
    Negotiation: COLORS.gold,
    Won: COLORS.green,
    Lost: COLORS.red,
  }
  return map[stage] || COLORS.textMuted
}

export function stageBg(stage) {
  const map = {
    'New Lead': COLORS.blueLight,
    Contacted: 'rgba(30,58,95,0.12)',
    'Site Visit': COLORS.orangeLight,
    Negotiation: 'rgba(201,168,76,0.18)',
    Won: COLORS.greenLight,
    Lost: COLORS.redLight,
  }
  return map[stage] || COLORS.offWhite
}

export function priorityColor(p) {
  if (p === 'Hot') return COLORS.red
  if (p === 'Warm') return COLORS.orange
  return COLORS.blue
}

export function priorityBg(p) {
  if (p === 'Hot') return COLORS.redLight
  if (p === 'Warm') return COLORS.orangeLight
  return COLORS.blueLight
}

export const btnGold = {
  background: COLORS.gold,
  color: COLORS.navy,
  border: 'none',
  borderRadius: 9,
  padding: '10px 16px',
  fontSize: 13,
  fontWeight: 650,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export const btnGhost = {
  background: COLORS.offWhite,
  color: COLORS.text,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 9,
  padding: '9px 14px',
  fontSize: 13,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export const btnSmall = {
  background: COLORS.offWhite,
  color: COLORS.navy,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 7,
  padding: '5px 10px',
  fontSize: 11,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export const btnDangerSmall = {
  background: COLORS.redLight,
  color: COLORS.red,
  border: `1px solid ${COLORS.red}`,
  borderRadius: 7,
  padding: '5px 10px',
  fontSize: 11,
  fontWeight: 600,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export const cardStyle = {
  background: COLORS.white,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 14,
  padding: 24,
  boxShadow: '0 1px 2px rgba(10,22,40,0.04)',
}

export const inputStyle = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 13,
  fontFamily: 'inherit',
  background: COLORS.offWhite,
  color: COLORS.text,
  boxSizing: 'border-box',
}
