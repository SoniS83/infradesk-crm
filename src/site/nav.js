import { useLocation, useNavigate } from 'react-router-dom'

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'location', label: 'Location' },
  { id: 'contact', label: 'Contact' },
]

export function scrollToSection(id) {
  if (id === 'home') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return true
  }
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return true
}

export function useSectionLink() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (id) => (e) => {
    e?.preventDefault()
    if (pathname === '/site' || pathname === '/site/') {
      scrollToSection(id)
      window.history.replaceState(window.history.state, '', id === 'home' ? '/site' : `/site#${id}`)
    } else {
      navigate(id === 'home' ? '/site' : `/site#${id}`)
    }
  }
}
