import { useEffect, useState } from 'react'
import * as pdfjsLib from 'pdfjs-dist'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

const PDF_URL = '/Hayes-SFS-Proposal-v3.pdf'

export function usePdfPages() {
  const [pages, setPages] = useState([])
  const [pageSize, setPageSize] = useState(null) // { width, height } in PDF points
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const loadingTask = pdfjsLib.getDocument({
          url: PDF_URL,
          cMapUrl: 'https://unpkg.com/pdfjs-dist@4.4.168/cmaps/',
          cMapPacked: true,
        })

        loadingTask.onProgress = ({ loaded, total }) => {
          if (total > 0) setProgress(Math.round((loaded / total) * 100))
        }

        const pdf = await loadingTask.promise
        const total = pdf.numPages
        const rendered = []
        let pdfPageSize = null
        let renderedW = null, renderedH = null

        for (let i = 1; i <= total; i++) {
          if (cancelled) return
          const page = await pdf.getPage(i)
          const viewport = page.getViewport({ scale: 4.0 })
          if (i === 1) {
            const vp1 = page.getViewport({ scale: 1.0 })
            pdfPageSize = { width: vp1.width, height: vp1.height }
            renderedW = viewport.width
            renderedH = viewport.height
          }
          const canvas = document.createElement('canvas')
          canvas.width = viewport.width
          canvas.height = viewport.height
          const ctx = canvas.getContext('2d')
          await page.render({ canvasContext: ctx, viewport }).promise
          rendered.push(canvas.toDataURL('image/jpeg', 0.95))
          setProgress(Math.round((i / total) * 100))
        }

        if (!cancelled) {
          // Prepend blank page so cover sits alone on the right
          const blankCanvas = document.createElement('canvas')
          blankCanvas.width = renderedW
          blankCanvas.height = renderedH
          const blankCtx = blankCanvas.getContext('2d')
          blankCtx.fillStyle = '#ffffff'
          blankCtx.fillRect(0, 0, blankCanvas.width, blankCanvas.height)
          setPageSize(pdfPageSize)
          setPages([blankCanvas.toDataURL('image/jpeg', 1.0), ...rendered])
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load PDF')
          setLoading(false)
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  return { pages, pageSize, loading, progress, error }
}
