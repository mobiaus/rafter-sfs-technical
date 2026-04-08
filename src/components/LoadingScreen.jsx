import React from 'react'

export default function LoadingScreen({ progress }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#1a1a1a] z-40">
      <img src="https://zlyqiqrgdgjbsynbuycp.supabase.co/storage/v1/object/public/public-assets/Rafter-Rollforming-Color.png" alt="Rafter Rollforming" className="w-20 h-20 mb-8 opacity-80" />
      <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-[#660000] rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-white/40 text-xs font-mono mt-3 tabular-nums">
        Loading proposal… {progress}%
      </p>
    </div>
  )
}
