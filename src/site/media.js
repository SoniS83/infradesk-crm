const u = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`

export const IMG = {
  hero: u('1600596542815-ffad4c1539a9', 1920),
  about: u('1600585154340-be6161a56a0c', 900),
  spotlight: u('1512917774080-9991f1c4c750', 1920),
}

const BY_TYPE = {
  apartment: ['1545324418-cc1a3fa10c00', '1460317442991-0ec209397118', '1600607687939-ce8a6c25118c'],
  villa: ['1613490493576-7fde63acd811', '1564013799919-ab600027ffc6', '1570129477492-45c003edd2be'],
  commercial: ['1486406146926-c627a92ad1ab', '1497366216548-37526070297c', '1582268611958-ebfd161ef9cf'],
  office: ['1486406146926-c627a92ad1ab', '1497366216548-37526070297c'],
  plot: ['1500382017468-9049fed747ef', '1416331108676-a22ccb276e35'],
  default: ['1600596542815-ffad4c1539a9', '1600585154340-be6161a56a0c', '1576941089067-2de3c901e126'],
}

export function projectImage(p, index = 0, w = 900) {
  if (p?.image) return p.image
  const type = String(p?.type || '').toLowerCase()
  const key = Object.keys(BY_TYPE).find((k) => type.includes(k)) || 'default'
  const pool = BY_TYPE[key]
  return u(pool[index % pool.length], w)
}

export const GALLERY = [
  { src: u('1600607687939-ce8a6c25118c', 900), title: 'Living room' },
  { src: u('1613490493576-7fde63acd811', 900), title: 'Villa exterior' },
  { src: u('1600566753190-17f0baa2a6c3', 900), title: 'Modular kitchen' },
  { src: u('1512917774080-9991f1c4c750', 900), title: 'Pool deck' },
  { src: u('1560448204-e02f11c3d0e2', 900), title: 'Master bedroom' },
  { src: u('1545324418-cc1a3fa10c00', 900), title: 'Residential tower' },
  { src: u('1600210492486-724fe5c67fb0', 900), title: 'Lounge' },
  { src: u('1502672260266-1c1ef2d93688', 900), title: 'Sample flat' },
  { src: u('1600573472550-8090b5e0745e', 900), title: 'Clubhouse' },
]

export const TESTIMONIALS = [
  {
    quote: 'From the first site visit to getting our keys, everything was transparent and on time. Our new home is exactly what was promised.',
    name: 'Ritika Shah',
    place: 'Home owner, Vesu',
    img: u('1494790108377-be9c29b29330', 120),
  },
  {
    quote: 'Excellent construction quality and a very helpful team. They even handled our home loan paperwork end-to-end.',
    name: 'Mehul Desai',
    place: 'Investor, Adajan',
    img: u('1507003211169-0a1dd7228f2d', 120),
  },
  {
    quote: 'We compared many builders. The amenities, location and after-sales support here are simply the best in the city.',
    name: 'Priyanka Joshi',
    place: 'Home owner, Pal',
    img: u('1438761681033-6461ffad8d80', 120),
  },
  {
    quote: 'Our office in their commercial project gets great footfall. Smooth booking process and possession before the promised date.',
    name: 'Arjun Mehta',
    place: 'Business owner, Ring Road',
    img: u('1472099645785-5658abf4ff4e', 120),
  },
]

export const OFFERS = [
  { tag: 'Limited period', title: 'Zero Stamp Duty', text: 'Book this month and we pay your stamp duty & registration.', img: u('1600585154340-be6161a56a0c', 800) },
  { tag: 'Finance', title: 'Home Loan @ 8.4%', text: 'Pre-approved loans with leading banks, up to 90% funding.', img: u('1576941089067-2de3c901e126', 800) },
  { tag: 'Bonus', title: 'Free Modular Kitchen', text: 'Premium modular kitchen with every 3 & 4 BHK booking.', img: u('1600566753190-17f0baa2a6c3', 800) },
]
