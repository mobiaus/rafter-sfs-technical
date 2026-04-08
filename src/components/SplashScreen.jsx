import React, { useEffect, useState } from 'react'

export default function SplashScreen({ onDone }) {
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2200)
    const doneTimer = setTimeout(() => onDone(), 2900)
    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [onDone])

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-50 transition-opacity duration-700"
      style={{ backgroundColor: '#999999', opacity: fadeOut ? 0 : 1 }}
    >
      <img src="https://zlyqiqrgdgjbsynbuycp.supabase.co/storage/v1/object/public/public-assets/Rafter-Rollforming-Color.png" alt="Rafter Rollforming" style={{ width: '260px', height: 'auto' }} />
    </div>
  )
}
