import { useEffect, useState } from 'react'
import { projectImage } from './media'

let cache = null
let inflight = null

function load() {
  if (cache) return Promise.resolve(cache)
  if (!inflight) {
    inflight = fetch('/api/public/site')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('Failed to load'))))
      .then((data) => {
        cache = data
        return data
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

export function usePublicSite() {
  const [data, setData] = useState(cache)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (cache) return
    let alive = true
    load()
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError(e))
    return () => {
      alive = false
    }
  }, [])

  return {
    company: data?.company || null,
    properties: data?.properties || [],
    loading: !data && !error,
    error,
  }
}

export async function submitPublicLead(payload) {
  const res = await fetch('/api/public/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.')
  return body
}

export function propertyMedia(p, index = 0) {
  return { backgroundImage: `url(${projectImage(p, index)})` }
}
