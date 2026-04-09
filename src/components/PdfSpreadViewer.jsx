import React, { useRef, useState, useEffect, useCallback } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

const PDF_URL = 'https://zlyqiqrgdgjbsynbuycp.supabase.co/storage/v1/object/public/public-assets/Technical%20Cut%20Sheets_CEE%20ZEE%20Roll%20Forming_2.pdf'
const PDF_DOWNLOAD_URL = 'https://zlyqiqrgdgjbsynbuycp.supabase.co/storage/v1/object/public/public-assets/Technical%20Cut%20Sheets_CEE%20ZEE%20Roll%20Forming_2.pdf'

export default function PdfSpreadViewer() {
  const [pdfDoc, setPdfDoc] = useState(null)
  const [numPages, setNumPages] = useState(0)
  const [pageIndex, setPageIndex] = useState(1) // 1-indexed current page
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showFsHint, setShowFsHint] = useState(true)

  const containerRef = useRef(null)
  const topBarRef = useRef(null)
  const botBarRef = useRef(null)
  const bookAreaRef = useRef(null)
  const canvasRef = useRef(null)
  const renderTaskRef = useRef(null)

  // Load PDF
  useEffect(() => {
    const loadingTask = pdfjsLib.getDocument({
      url: PDF_URL,
      cMapUrl: 'https://unpkg.com/pdfjs-dist@4.4.168/cmaps/',
      cMapPacked: true,
    })
    loadingTask.onProgress = ({ loaded, total }) => {
      if (total > 0) setProgress(Math.round((loaded / total) * 100))
    }
    loadingTask.promise.then(doc => {
      setPdfDoc(doc)
      setNumPages(doc.numPages)
      setLoading(false)
    }).catch(err => {
      setError(err.message || 'Failed to load PDF')
      setLoading(false)
    })
    return () => loadingTask.destroy?.()
  }, [])

  // Single-page rendering: each PDF page is already a full spread
  const renderCurrentPage = useCallback(() => {
    if (!pdfDoc || !canvasRef.current || !bookAreaRef.current) return
    const area = bookAreaRef.current.getBoundingClientRect()
    if (area.width === 0 || area.height === 0) return

    const maxW = area.width - 16
    const maxH = area.height - 16

    if (renderTaskRef.current) {
      try { renderTaskRef.current.cancel() } catch (_) {}
      renderTaskRef.current = null
    }

    pdfDoc.getPage(pageIndex).then(page => {
      const nativeVp = page.getViewport({ scale: 1 })
      const scaleW = maxW / nativeVp.width
      const scaleH = maxH / nativeVp.height
      const scale = Math.min(scaleW, scaleH) * window.devicePixelRatio
      const viewport = page.getViewport({ scale })
      const canvas = canvasRef.current
      if (!canvas) return
      canvas.width = viewport.width
      canvas.height = viewport.height
      canvas.style.width = `${viewport.width / window.devicePixelRatio}px`
      canvas.style.height = `${viewport.height / window.devicePixelRatio}px`
      const ctx = canvas.getContext('2d')
      const task = page.render({ canvasContext: ctx, viewport })
      renderTaskRef.current = task
      task.promise.catch(e => {
        if (e?.name !== 'RenderingCancelledException') console.error(e)
      })
    })
  }, [pdfDoc, pageIndex])

  useEffect(() => { renderCurrentPage() }, [renderCurrentPage])

  useEffect(() => {
    if (!bookAreaRef.current) return
    const ro = new ResizeObserver(() => renderCurrentPage())
    ro.observe(bookAreaRef.current)
    const onFs = () => setTimeout(renderCurrentPage, 100)
    document.addEventListener('fullscreenchange', onFs)
    return () => { ro.disconnect(); document.removeEventListener('fullscreenchange', onFs) }
  }, [renderCurrentPage])

  const goPrev = () => setPageIndex(i => Math.max(1, i - 1))
  const goNext = () => setPageIndex(i => Math.min(numPages, i + 1))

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
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goNext()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goPrev()
      if (e.key === 'f' || e.key === 'F') toggleFullscreen()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [numPages])

  const goNextRef = useRef(goNext)
  const goPrevRef = useRef(goPrev)
  useEffect(() => { goNextRef.current = goNext }, [goNext])
  useEffect(() => { goPrevRef.current = goPrev }, [goPrev])

  useEffect(() => {
    let touchStartX = 0
    let touchStartY = 0
    const onTouchStart = (e) => {
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    }
    const onTouchEnd = (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX
      const dy = e.changedTouches[0].clientY - touchStartY
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
        if (dx < 0) goNextRef.current()
        else goPrevRef.current()
      }
    }
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  const displayPage = pageIndex
  const displayTotal = numPages

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full gap-4" style={{ backgroundColor: '#999999' }}>
        <img src="https://zlyqiqrgdgjbsynbuycp.supabase.co/storage/v1/object/public/public-assets/Rafter-Rollforming-Color.png" alt="Rafter Rollforming" style={{ width: '160px', height: 'auto' }} />
        <div className="w-48 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}>
          <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progress}%`, backgroundColor: '#440000' }} />
        </div>
        <p className="text-xs font-medium" style={{ color: 'rgba(0,0,0,0.5)' }}>Loading document… {progress}%</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-full bg-[#1a1a1a] text-white gap-4">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="flex flex-col w-full"
      style={{
        height: isFullscreen ? '100vh' : '100%',
        backgroundColor: '#757575',
        backgroundImage: 'radial-gradient(circle, #828282 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      {/* Top bar */}
      <div ref={topBarRef} className="w-full flex items-center justify-between px-4 bg-[#1a1a1a] border-b border-white/10 shrink-0" style={{ height: '44px' }}>
        <span className="text-white/80 text-xs font-semibold tracking-wide">RAFTER AUTOMATION &nbsp;|&nbsp; SFS INTERNATIONAL</span>
        <span className="text-white/50 text-xs font-mono tabular-nums">PAGE {displayPage} / {displayTotal}</span>
        <div className="flex items-center gap-2">
          <a
            href={PDF_DOWNLOAD_URL}
            download="Technical-Cut-Sheets-CEE-ZEE-Roll-Forming.pdf"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#660000] hover:bg-[#880000] text-white text-xs font-bold transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>
            </svg>
            <span className="hidden sm:inline">Download</span>
          </a>
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen
              ? <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>
              : <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/></svg>
            }
          </button>
        </div>
      </div>

      {/* Fullscreen hint */}
      {showFsHint && !isFullscreen && (
        <div className="w-full flex items-center justify-center gap-3 px-4 bg-[#660000]/90 text-white text-xs shrink-0" style={{ height: '32px' }}>
          <span>For best legibility, view in fullscreen</span>
          <button onClick={() => { toggleFullscreen(); setShowFsHint(false) }} className="px-3 py-0.5 rounded-full bg-white text-[#660000] font-bold hover:bg-white/90 transition-colors">Fullscreen</button>
          <button onClick={() => setShowFsHint(false)} className="text-white/60 hover:text-white ml-1">✕</button>
        </div>
      )}

      {/* Page area */}
      <div
        ref={bookAreaRef}
        style={{
          flex: 1,
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '8px',
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            flexShrink: 0,
            boxShadow: '0 12px 48px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.5)',
          }}
        />
      </div>

      {/* Bottom nav */}
      <div ref={botBarRef} className="w-full flex items-center justify-center gap-4 px-4 bg-[#1a1a1a] border-t border-white/10 shrink-0" style={{ height: '48px' }}>
        <button
          onClick={goPrev}
          disabled={pageIndex === 1}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m15 18-6-6 6-6"/></svg>
          Prev
        </button>

        <div className="flex items-center gap-1 overflow-hidden max-w-[240px]">
          {Array.from({ length: numPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPageIndex(i + 1)}
              className={`rounded-full transition-all ${i + 1 === pageIndex ? 'bg-[#660000] w-2.5 h-2.5' : 'bg-white/25 hover:bg-white/50 w-1.5 h-1.5'}`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={pageIndex >= numPages}
          className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all active:scale-95"
        >
          Next
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>
    </div>
  )
}
