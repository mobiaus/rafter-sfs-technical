import React, { useRef, useState, useEffect } from 'react'
import { PageFlip } from 'page-flip'

const PDF_DOWNLOAD_URL = '/Hayes-SFS-Proposal-v3.pdf'

function computeBookSize(containerW, containerH, pageAspect) {
  const availW = containerW - 8
  const availH = containerH - 4

  let h = availH
  let w = Math.round(h * pageAspect)
  if (w * 2 > availW) {
    w = Math.floor(availW / 2)
  }
  h = Math.round(w / pageAspect)
  return { width: w, height: h, single: false }
}

export default function FlipBook({ pages, pageSize }) {
  const wrapperRef = useRef(null)   // stable outer div — never removed
  const flipBookRef = useRef(null)
  const containerRef = useRef(null)
  const [currentPage, setCurrentPage] = useState(0)
  const [totalPages] = useState(pages.length)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const topBarRef = useRef(null)
  const botBarRef = useRef(null)
  const bookAreaRef = useRef(null)
  const pageAspect = pageSize ? pageSize.width / pageSize.height : 612 / 792
  const [size, setSize] = useState(null)

  useEffect(() => {
    if (!bookAreaRef.current) return
    const el = bookAreaRef.current
    const measure = () => {
      // Use getBoundingClientRect for accuracy across zoom/fullscreen states
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) setSize(computeBookSize(r.width, r.height, pageAspect))
    }
    const raf = requestAnimationFrame(measure)
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    const onFsChange = () => {
      // Delay to let fullscreen layout settle
      setTimeout(measure, 100)
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [pageAspect])

  // Init flipbook once pages are ready and size is computed
  useEffect(() => {
    if (!wrapperRef.current || pages.length === 0 || !size) return

    let cancelled = false

    async function init() {
      // Destroy previous instance cleanly
      if (flipBookRef.current) {
        try {
          flipBookRef.current.off('flip')
          if (wrapperRef.current) wrapperRef.current.innerHTML = ''
        } catch (_) {}
        flipBookRef.current = null
      }

      // Wait one animation frame so the DOM has settled dimensions
      await new Promise(r => requestAnimationFrame(r))
      if (cancelled || !wrapperRef.current) return

      const bookEl = document.createElement('div')
      wrapperRef.current.appendChild(bookEl)

      const fb = new PageFlip(bookEl, {
        width: size.width,
        height: size.height,
        size: 'fixed',
        drawShadow: true,
        flippingTime: 650,
        usePortrait: false,  // always double-page spread
        startZIndex: 10,
        autoSize: false,
        maxShadowOpacity: 0.5,
        showCover: false,           // blank page prepended in PdfLoader
        mobileScrollSupport: false,
        swipeDistance: 30,
        useMouseEvents: true,
      })

      fb.on('flip', (e) => setCurrentPage(e.data))
      fb.loadFromImages(pages)
      flipBookRef.current = fb
    }

    init()

    return () => {
      cancelled = true
      try {
        if (flipBookRef.current) flipBookRef.current.off('flip')
        if (wrapperRef.current) wrapperRef.current.innerHTML = ''
      } catch (_) {}
      flipBookRef.current = null
    }
  }, [pages, size])

  const goPrev = () => flipBookRef.current?.flipPrev()
  const goNext = () => flipBookRef.current?.flipNext()

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen?.()
      setIsFullscreen(false)
    }
  }

  useEffect(() => {
    const handler = () => { if (!document.fullscreenElement) setIsFullscreen(false) }
    document.addEventListener('fullscreenchange', handler)
    return () => document.removeEventListener('fullscreenchange', handler)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goPrev()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goNext()
      if (e.key === 'f' || e.key === 'F') toggleFullscreen()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const displayPage = currentPage + 1
  const [showFsHint, setShowFsHint] = useState(true)

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-center justify-between w-full"
      style={{ height: isFullscreen ? '100vh' : '100%', backgroundColor: '#7a7a7a', backgroundImage: 'radial-gradient(circle, #888 1px, transparent 1px)', backgroundSize: '12px 12px' }}
    >
      {/* Top bar */}
      <div ref={topBarRef} className="w-full flex items-center justify-between px-4 py-1.5 bg-[#1a1a1a] border-b border-white/10 shrink-0" style={{ height: '44px' }}>
        <div className="flex items-center gap-2">
          <img src="/hayes-sfs-logo.svg" alt="Hayes SFS" className="w-8 h-8" />
          <span className="text-white/80 text-xs font-semibold tracking-wide hidden sm:block">
            HAYES SFS INTERNATIONAL
          </span>
        </div>
        <span className="text-white/50 text-xs font-mono tabular-nums">
          PAGE {displayPage} / {totalPages}
        </span>
        <div className="flex items-center gap-2">
          <a
            href={PDF_DOWNLOAD_URL}
            download="Hayes-SFS-International-Proposal.pdf"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#660000] hover:bg-[#880000] text-white text-xs font-bold transition-colors"
            title="Download PDF"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
            </svg>
            <span className="hidden sm:inline">Download</span>
          </a>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen hint */}
      {showFsHint && !isFullscreen && (
        <div className="w-full flex items-center justify-center gap-3 px-4 py-1.5 bg-[#660000]/90 text-white text-xs shrink-0">
          <span>For best legibility, view in fullscreen</span>
          <button
            onClick={() => { toggleFullscreen(); setShowFsHint(false) }}
            className="px-3 py-0.5 rounded-full bg-white text-[#660000] font-bold hover:bg-white/90 transition-colors"
          >
            Fullscreen
          </button>
          <button onClick={() => setShowFsHint(false)} className="text-white/60 hover:text-white ml-1">✕</button>
        </div>
      )}

      {/* Book area */}
      <div ref={bookAreaRef} className="flex-1 flex items-center justify-center w-full overflow-hidden" style={{ padding: '0 8px' }}>
        <div
          ref={wrapperRef}
          style={{
            width: size ? size.width * 2 : 0,
            height: size ? size.height : 0,
            position: 'relative',
            flexShrink: 0,
            boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)',
          }}
        />
      </div>

      {/* Bottom nav */}
      <div ref={botBarRef} className="w-full flex items-center justify-center gap-4 px-4 bg-[#1a1a1a] border-t border-white/10 shrink-0" style={{ height: '48px' }}>
        <button
          onClick={goPrev}
          disabled={currentPage === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
          Prev
        </button>

        <div className="flex items-center gap-1 overflow-hidden max-w-[200px] sm:max-w-xs">
          {Array.from({ length: Math.min(totalPages, 20) }).map((_, i) => {
            const pageIdx = Math.floor((i / Math.max(19, 1)) * (totalPages - 1))
            const isActive = Math.abs(pageIdx - currentPage) <= Math.ceil(totalPages / 20)
            return (
              <button
                key={i}
                onClick={() => flipBookRef.current?.flip(pageIdx)}
                className={`rounded-full transition-all ${isActive ? 'bg-[#660000] w-2.5 h-2.5' : 'bg-white/20 hover:bg-white/40 w-1.5 h-1.5'}`}
              />
            )
          })}
        </div>

        <button
          onClick={goNext}
          disabled={currentPage >= totalPages - 1}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all active:scale-95"
        >
          Next
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </div>
  )
}
