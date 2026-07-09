import { useState } from 'react'
import '../styles/Collection.css'
import '../styles/Wishlist.css'

function ConfirmDelete({ disco, onConfirm, onCancel }) {
  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <p>Remover <strong>"{disco.title}"</strong> da lista de desejos?</p>
        <div className="confirm-actions">
          <button className="btn-cancel" onClick={onCancel}>Cancelar</button>
          <button className="btn-confirm-delete" onClick={onConfirm}>Remover</button>
        </div>
      </div>
    </div>
  )
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  )
}

export default function Wishlist({ discos, onAdd, onDelete, onMoveToCollection, onBack }) {
  const [pendingDelete, setPendingDelete] = useState(null)

  return (
    <div className="collection-page">
      <div className="collection-header">
        <div>
          <button className="btn-back" onClick={onBack}>← Voltar para coleção</button>
          <h2>Lista de Desejos <span className="count">({discos.length})</span></h2>
        </div>
        <button className="btn-add" onClick={onAdd}>+ Adicionar</button>
      </div>

      {discos.length === 0 ? (
        <p className="empty">Sua lista de desejos está vazia.</p>
      ) : (
        <div className="discos-grid">
          {discos.map((disco) => (
            <div key={disco.id} className="disco-card">
              {disco.image
                ? <img src={disco.image} alt={disco.title} className="disco-cover" />
                : <div className="disco-no-cover" />
              }
              <div className="disco-info">
                <div className="disco-title-row">
                  <h3>{disco.title}</h3>
                  <button className="btn-delete" onClick={() => setPendingDelete(disco)} title="Remover">
                    <TrashIcon />
                  </button>
                </div>
                <p className="disco-artist">{disco.artist}</p>
                {disco.releaseDate && <p className="disco-year">{disco.releaseDate.slice(0, 4)}</p>}
                {disco.genres?.length > 0 && (
                  <div className="disco-genres">
                    {disco.genres.slice(0, 3).map((g) => (
                      <span key={g} className="genre-tag">{g}</span>
                    ))}
                  </div>
                )}
                <button className="btn-move" onClick={() => onMoveToCollection(disco.id)}>
                  + Adicionar à coleção
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {pendingDelete && (
        <ConfirmDelete
          disco={pendingDelete}
          onConfirm={() => { onDelete(pendingDelete.id); setPendingDelete(null) }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  )
}
