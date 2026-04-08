import React, { useState, useCallback } from 'react'
import SplashScreen from './components/SplashScreen.jsx'
import PdfSpreadViewer from './components/PdfSpreadViewer.jsx'

export default function App() {
  const [splashDone, setSplashDone] = useState(false)
  const handleSplashDone = useCallback(() => setSplashDone(true), [])

  return (
    <div className="w-full" style={{ height: '100dvh', overflow: 'hidden' }}>
      {!splashDone && <SplashScreen onDone={handleSplashDone} />}
      {splashDone && <PdfSpreadViewer />}
    </div>
  )
}
