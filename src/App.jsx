import { useState, useEffect } from 'react'
import './styles/App.css'
import Header from './components/Header'
import Collection from './components/Collection'
import Wishlist from './components/Wishlist'
import Search from './components/Search'
import SuccessModal from './components/SuccessModal'
import Toast from './components/Toast'
import Login from './components/Login'
import { supabase } from './lib/supabase'
import { api } from './api'

function App() {
  const [session, setSession] = useState(undefined)
  const [discos, setDiscos] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [loadingCollection, setLoadingCollection] = useState(false)
  const [view, setView] = useState('collection')
  const [showModal, setShowModal] = useState(false)
  const [addKey, setAddKey] = useState(0)
  const [toast, setToast] = useState(null)

  function showToast(message) {
    setToast(message)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return

    const headers = authHeaders(session)
    setLoadingCollection(true)

    Promise.all([
      fetch(api('/api/discos'), { headers }).then((r) => r.json()),
      fetch(api('/api/wishlist'), { headers }).then((r) => r.json()),
    ])
      .then(([discosData, wishlistData]) => {
        setDiscos(discosData)
        setWishlist(wishlistData)
      })
      .catch(console.error)
      .finally(() => setLoadingCollection(false))
  }, [session])

  function authHeaders(s = session) {
    return { Authorization: `Bearer ${s.access_token}` }
  }

  async function handleAddDisco(data) {
    const newItem = { id: crypto.randomUUID(), ...data }
    await fetch(api('/api/discos'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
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
    await fetch(api(`/api/discos/${id}`), { method: 'DELETE', headers: authHeaders() })
    setDiscos((prev) => prev.filter((d) => d.id !== id))
    showToast('Disco removido da coleção.')
  }

  async function handleDeleteWishlist(id) {
    await fetch(api(`/api/discos/${id}`), { method: 'DELETE', headers: authHeaders() })
    setWishlist((prev) => prev.filter((d) => d.id !== id))
    showToast('Disco removido da lista de desejos.')
  }

  async function handleMoveToCollection(id) {
    await fetch(api(`/api/wishlist/${id}/move-to-collection`), { method: 'POST', headers: authHeaders() })
    const item = wishlist.find((d) => d.id === id)
    setWishlist((prev) => prev.filter((d) => d.id !== id))
    setDiscos((prev) => [{ ...item, list: 'collection' }, ...prev])
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    setDiscos([])
    setWishlist([])
    setView('collection')
  }

  if (session === undefined) return null

  if (!session) return <Login />

  return (
    <>
      <Header onLogout={handleLogout} user={session.user} />
      {loadingCollection && (
        <div className="loading-overlay">
          <div className="loading-spinner-large" />
        </div>
      )}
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
