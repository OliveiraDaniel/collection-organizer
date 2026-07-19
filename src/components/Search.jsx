import { useState, useRef, useEffect } from 'react'
import '../styles/Search.css'
import { api } from '../api'

const PAGE_SIZE = 6
const FORMAT_LABELS = { Vinyl: 'LP', CD: 'CD' }

function FormatBadge({ format, className = '' }) {
  if (!format) return null
  const variant = format === 'CD' ? 'format-badge--cd' : format === 'Vinyl' ? 'format-badge--vinyl' : ''
  return <span className={`format-badge ${variant} ${className}`.trim()}>{FORMAT_LABELS[format] ?? format}</span>
}

function BarcodeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 5v14M7 5v14M11 5v14M15 5v14M19 5v14M21 5v4M21 15v4M21 11v2"/>
    </svg>
  )
}

export default function Search({ onSubmit, onBack, mode = 'collection' }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [barcodeInput, setBarcodeInput] = useState('')
  const [showBarcodeField, setShowBarcodeField] = useState(false)
  const [showTooltip, setShowTooltip] = useState(false)
  const videoRef = useRef(null)
  const controlsRef = useRef(null)

  async function fetchPage(q, pageIndex) {
    setLoading(true)
    setError(null)
    try {
      const p = pageIndex + 1
      const res = await fetch(api(`/api/discogs/search?q=${encodeURIComponent(q)}&page=${p}`))
      const data = await res.json()
      setResults(data.releases)
      setTotal(data.total)
      setPage(pageIndex)
      setSearched(true)
    } catch {
      setError('Erro ao buscar. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function fetchByBarcode(code) {
    setLoading(true)
    setError(null)
    setSearched(false)
    try {
      const res = await fetch(api(`/api/discogs/barcode?code=${encodeURIComponent(code)}`))
      const data = await res.json()
      if (data.releases.length === 0) {
        setError(`Nenhum disco encontrado para o código ${code}.`)
        setSearched(true)
      } else if (data.releases.length === 1) {
        setSelected(data.releases[0])
      } else {
        setResults(data.releases)
        setTotal(data.total)
        setPage(0)
        setSearched(true)
      }
    } catch {
      setError('Erro ao buscar pelo código de barras.')
    } finally {
      setLoading(false)
    }
  }

  function stopCamera() {
    setScanning(false)
  }

  function startScanner() {
    setScanning(true)
  }

  useEffect(() => {
    if (!scanning) return
    let cancelled = false

    Promise.all([import('@zxing/browser'), import('@zxing/library')]).then(
      ([{ BrowserMultiFormatReader }, { DecodeHintType, BarcodeFormat }]) => {
        if (cancelled) return

        const hints = new Map()
        hints.set(DecodeHintType.POSSIBLE_FORMATS, [
          BarcodeFormat.EAN_13,
          BarcodeFormat.EAN_8,
          BarcodeFormat.UPC_A,
          BarcodeFormat.UPC_E,
        ])

        const codeReader = new BrowserMultiFormatReader(hints)
        codeReader.decodeFromConstraints(
          { video: { facingMode: 'environment' } },
          videoRef.current,
          (result) => {
            if (result && !cancelled) {
              const code = result.getText()
              cancelled = true
              stopCamera()
              fetchByBarcode(code)
            }
          }
        ).then((controls) => {
          if (cancelled) {
            controls.stop()
          } else {
            controlsRef.current = controls
          }
        }).catch(() => {
          if (!cancelled) {
            setScanning(false)
            setShowBarcodeField(true)
          }
        })
      }
    )

    return () => {
      cancelled = true
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [scanning])

  function handleSearch() {
    if (!query.trim()) return
    setSelected(null)
    setSearched(false)
    document.activeElement?.blur()
    fetchPage(query, 0)
  }

  function handleBarcodeSubmit() {
    if (!barcodeInput.trim()) return
    document.activeElement?.blur()
    setShowBarcodeField(false)
    fetchByBarcode(barcodeInput.trim())
  }

  async function handleConfirm() {
    setSubmitting(true)
    await onSubmit({
      discogsId: selected.id,
      title: selected.title,
      artist: selected.artist,
      releaseDate: selected.releaseDate,
      image: selected.image,
      genres: selected.genres,
      format: selected.format,
      addedAt: new Date().toISOString(),
      list: mode,
    })
    setSubmitting(false)
  }

  const totalPages = Math.ceil(total / PAGE_SIZE)
  const title = mode === 'wishlist' ? 'Adicionar à Lista de Desejos' : 'Adicionar Disco'
  const submitLabel = mode === 'wishlist' ? 'Adicionar à Lista de Desejos' : 'Adicionar'

  return (
    <div className="page">
      <div className="card spotify-card">
        <div className="spotify-header">
          <button className="btn-back-sm" onClick={onBack}>← Voltar</button>
          <h2 className="title">{title}</h2>
        </div>

        {!selected ? (
          <>
            <div className="search-row">
              <input
                type="text"
                className="search-input"
                placeholder="Buscar álbum..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                disabled={showBarcodeField || scanning}
              />
              <div className="btn-barcode-wrapper">
                <button className="btn-barcode" onClick={startScanner} disabled={loading || scanning || showBarcodeField}>
                  <BarcodeIcon />
                  <span className="btn-barcode-label">Código de Barras</span>
                </button>
                <button
                  className="btn-tooltip-trigger"
                  onClick={() => setShowTooltip((v) => !v)}
                  aria-label="Saiba mais sobre o código de barras"
                >?</button>
                {showTooltip && (
                  <div className="barcode-tooltip barcode-tooltip--visible" onClick={() => setShowTooltip(false)}>
                    Escaneie o código de barras (EAN) na contracapa do disco para busca automática.
                  </div>
                )}
              </div>
              <button className="btn-search" onClick={handleSearch} disabled={loading || showBarcodeField || scanning}>
                {loading ? '...' : 'Buscar'}
              </button>
            </div>

            {scanning && (
              <div className="scanner-container">
                <video ref={videoRef} className="scanner-video" muted playsInline />
                <p className="scanner-hint">Aponte para o código de barras do disco</p>
                <button className="btn-cancel-scan" onClick={stopCamera}>Cancelar</button>
              </div>
            )}

            {showBarcodeField && (
              <div className="barcode-field">
                <p className="barcode-hint">Digite o código de barras (EAN) do disco:</p>
                <div className="search-row">
                  <input
                    type="number"
                    className="search-input"
                    placeholder="Ex: 0602547235404"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleBarcodeSubmit()}
                    autoFocus
                  />
                  <button className="btn-search" onClick={handleBarcodeSubmit} disabled={loading}>
                    {loading ? '...' : 'Buscar'}
                  </button>
                </div>
                <button className="btn-cancel-scan" onClick={() => { setShowBarcodeField(false); setBarcodeInput('') }}>Cancelar</button>
              </div>
            )}

            {error && <p className="search-error">{error}</p>}

            {!loading && searched && results.length === 0 && !error && (
              <p className="search-empty">Nenhum álbum encontrado para "{query}".</p>
            )}

            {results.length > 0 && (
              <>
                <div className="results-grid">
                  {results.map((album) => (
                    <div key={album.id} className="result-card" onClick={() => setSelected(album)}>
                      {album.image
                        ? <img src={album.image} alt={album.title} />
                        : <div className="no-image">sem capa</div>
                      }
                      <FormatBadge format={album.format} className="result-format-badge" />
                      <div className="result-info">
                        <strong>{album.title}</strong>
                        <span>{album.artist}</span>
                        <span>{album.releaseDate?.slice(0, 4)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pagination">
                  <button className="btn-page" onClick={() => fetchPage(query, page - 1)} disabled={page === 0 || loading}>
                    ← Anterior
                  </button>
                  <span className="page-info">{page + 1} / {totalPages}</span>
                  <button className="btn-page" onClick={() => fetchPage(query, page + 1)} disabled={page >= totalPages - 1 || loading}>
                    Próximo →
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <div>
            <div className="preview">
              {selected.image && <img src={selected.image} alt={selected.title} className="preview-image" />}
              <div className="preview-info">
                <h3>{selected.title}</h3>
                <p>{selected.artist}</p>
                <p>{selected.releaseDate?.slice(0, 4)}</p>
                <FormatBadge format={selected.format} className="preview-format-badge" />
              </div>
            </div>

            <button type="button" className="btn-change" onClick={() => setSelected(null)}>
              Trocar álbum
            </button>

            <button type="button" className="submit" onClick={handleConfirm} disabled={submitting}>
              {submitting ? <span className="spinner" /> : submitLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
