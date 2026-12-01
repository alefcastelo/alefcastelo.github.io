import { useEffect, useState } from 'react'

const MEASUREMENT_ID = 'G-5QW8LSPC9W'
const CHOICE_KEY = 'analytics-consent'

type Choice = 'granted' | 'denied'

declare global {
  interface Window {
    dataLayer: Array<unknown>
  }
}

/**
 * Asks once whether the reader allows Google Analytics. Nothing from Google loads
 * and no cookie is set until the reader accepts (LGPD and GDPR require consent first).
 */
export function AnalyticsConsent() {
  // undefined until the stored choice is read in the browser, so the prerendered HTML never shows the prompt
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined)

  useEffect(() => setChoice(storedChoice()), [])
  useEffect(() => {
    if (choice === 'granted') loadAnalytics()
  }, [choice])

  if (choice !== null) return null

  function decide(next: Choice) {
    localStorage.setItem(CHOICE_KEY, next)
    setChoice(next)
  }

  return (
    <div
      role="dialog"
      aria-label="Analytics consent"
      className="fixed right-4 bottom-4 left-4 z-50 bg-well p-5 sm:left-auto sm:max-w-[360px]"
    >
      <p className="text-sm leading-relaxed text-text">
        Can I use Google Analytics cookies to count visits? Nothing is tracked unless you accept.
      </p>
      <div className="mt-4 flex gap-2 font-pixel text-[1.375rem] leading-none">
        <button type="button" onClick={() => decide('granted')} className="px-[0.9rem] py-[0.45rem] text-ivory hover:text-amber">
          Accept
        </button>
        <button type="button" onClick={() => decide('denied')} className="px-[0.9rem] py-[0.45rem] text-muted hover:text-amber">
          Reject
        </button>
      </div>
    </div>
  )
}

function storedChoice(): Choice | null {
  const value = localStorage.getItem(CHOICE_KEY)
  return value === 'granted' || value === 'denied' ? value : null
}

function loadAnalytics() {
  if (document.querySelector('script[data-analytics]')) return
  window.dataLayer = window.dataLayer || []
  gtag('js', new Date())
  gtag('config', MEASUREMENT_ID)
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  script.dataset.analytics = ''
  document.head.append(script)
}

// gtag.js only reads commands pushed as an `arguments` object, not as an array.
function gtag(..._command: Array<unknown>) {
  window.dataLayer.push(arguments)
}
