import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initAppData } from './repo'
import { runRepoSmoke } from './dev/repoSmoke'

initAppData().catch((error) => {
  console.error('[LogOps] init failed', error)
})

if (import.meta.env.DEV) {
  ;(window as typeof window & { __logopsSmoke?: () => Promise<void> }).__logopsSmoke = runRepoSmoke
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
