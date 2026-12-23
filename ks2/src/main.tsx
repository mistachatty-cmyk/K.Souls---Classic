import React from 'react'
import ReactDOM from 'react-dom/client'
import KineticSouls from './pages/KineticSouls'
import { prefersClassic } from './game/edition'

// Arcade card previews and shared game links always use Modern.
const query = new URLSearchParams(location.search)
if (import.meta.env.MODE !== "single" && prefersClassic() && !query.has('embed') && !query.has('lok')) {
  location.replace(`./classic.html${location.search}`)
} else {
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <KineticSouls />
    </React.StrictMode>,
  )
}
