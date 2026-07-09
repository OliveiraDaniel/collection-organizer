import { useState, useEffect } from 'react'
import './styles/App.css'
import Header from './components/Header'
import Collection from './components/Collection'
import Wishlist from './components/Wishlist'
import Search from './components/Search'
import SuccessModal from './components/SuccessModal'
import Toast from './components/Toast'
import { api } from './api'

function App() {
  const [discos, setDiscos] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [view, setView] = useState('collection')
  const [showModal, setShowModal] = useState(false)
  const [addKey, setAddKey] = useState(0)
  const [toast, setToast] = useState(null)

  function showToast(message) {
    setToast(message)
  }

  useEffect(() => {
    fetch(api('/api/discos'))
      .then((r) => r.json())
      .then(setDiscos)
      .catch(console.error)

    fetch(api('/api/wishlist'))
      .then((r) => r.json())
      .then(setWishlist)
      .catch(console.error)
  }, [])

  async function handleAddDisco(data) {
    const newItem = { id: crypto.randomUUID(), ...data }
    await fetch(api('/api/discos'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem),
    })
    if (data.list === 'wishlist') {
      setWishlist((prev) => [newItem, ...prev])
    } else {
      setDiscos((prev) => [newItem, ...prev])
    }
    setShowModal(true)
  }

  async function handleDeleteDisco(id) {
    await fetch(api(`/api/discos/${id}`), { method: 'DELETE' })
    setDiscos((prev) => prev.filter((d) => d.id !== id))
    showToast('Disco removido da coleção.')
  }

  async function handleDeleteWishlist(id) {
    await fetch(api(`/api/discos/${id}`), { method: 'DELETE' })
    setWishlist((prev) => prev.filter((d) => d.id !== id))
    showToast('Disco removido da lista de desejos.')
  }

  async function handleMoveToCollection(id) {
    await fetch(api(`/api/wishlist/${id}/move-to-collection`), { method: 'POST' })
    const item = wishlist.find((d) => d.id === id)
    setWishlist((prev) => prev.filter((d) => d.id !== id))
    setDiscos((prev) => [{ ...item, list: 'collection' }, ...prev])
  }

  return (
    <>
      <Header />
      <main>
        {view === 'collection' && (
          <Collection
            discos={discos}
            onAdd={() => setView('add')}
            onDelete={handleDeleteDisco}
            onWishlist={() => setView('wishlist')}
          />
        )}
        {view === 'wishlist' && (
          <Wishlist
            discos={wishlist}
            onAdd={() => setView('add-wishlist')}
            onDelete={handleDeleteWishlist}
            onMoveToCollection={handleMoveToCollection}
            onBack={() => setView('collection')}
          />
        )}
        {view === 'add' && (
          <Search
            key={addKey}
            mode="collection"
            onSubmit={handleAddDisco}
            onBack={() => setView('collection')}
          />
        )}
        {view === 'add-wishlist' && (
          <Search
            key={`wishlist-${addKey}`}
            mode="wishlist"
            onSubmit={handleAddDisco}
            onBack={() => setView('wishlist')}
          />
        )}
      </main>

      {toast && <Toast message={toast} onClose={() => setToast(null)} />}

      {showModal && (
        <SuccessModal
          onAddAnother={() => { setShowModal(false); setAddKey((k) => k + 1) }}
          onViewCollection={() => { setShowModal(false); setView('collection') }}
        />
      )}
    </>
  )
}

export default App
