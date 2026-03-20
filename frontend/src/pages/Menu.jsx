import { useEffect, useState } from 'react'
import api from '../api'

const CATEGORIES = ['all', 'breakfast', 'lunch', 'snacks', 'beverages']

export default function Menu() {
  const [items, setItems] = useState([])
  const [cart, setCart] = useState({})
  const [category, setCategory] = useState('all')
  const [loading, setLoading] = useState(true)
  const [ordering, setOrdering] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    api.get('/menu/').then(r => { setItems(r.data); setLoading(false) })
  }, [])

  const filtered = category === 'all' ? items : items.filter(i => i.category === category)

  const addToCart = (id) => setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }))
  const removeFromCart = (id) => setCart(c => {
    const updated = { ...c, [id]: (c[id] || 1) - 1 }
    if (updated[id] <= 0) delete updated[id]
    return updated
  })

  const cartTotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = items.find(i => i.id === parseInt(id))
    return sum + (item ? item.price * qty : 0)
  }, 0)

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0)

  const placeOrder = async () => {
    if (!cartCount) return
    setOrdering(true)
    try {
      const payload = { items: Object.entries(cart).map(([id, qty]) => ({ menu_item_id: parseInt(id), quantity: qty })) }
      const res = await api.post('/orders/', payload)
      setCart({})
      setToast(`Order placed! Your token: ${res.data.token_number}`)
      setTimeout(() => setToast(''), 4000)
    } catch {
      setToast('Failed to place order. Try again.')
      setTimeout(() => setToast(''), 3000)
    } finally {
      setOrdering(false)
    }
  }

  if (loading) return <div className="flex justify-center items-center h-64 text-gray-400">Loading menu...</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-xl text-sm shadow-lg z-50">
          {toast}
        </div>
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Today's Menu</h1>
          <p className="text-sm text-gray-500 mt-0.5">Pre-order and skip the queue</p>
        </div>
        {cartCount > 0 && (
          <button onClick={placeOrder} disabled={ordering}
            className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-green-700 disabled:opacity-50 flex items-center gap-2">
            {ordering ? 'Placing...' : `Place Order · ₹${cartTotal.toFixed(0)}`}
            <span className="bg-white text-green-700 rounded-full w-5 h-5 text-xs flex items-center justify-center font-semibold">{cartCount}</span>
          </button>
        )}
      </div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize border transition-colors ${
              category === cat ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
            }`}>
            {cat}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => (
          <div key={item.id} className="bg-white border border-gray-200 rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between mb-1">
                <h3 className="font-medium text-gray-800 text-sm">{item.name}</h3>
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full ml-2 capitalize shrink-0">{item.category}</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">{item.description}</p>
              <div className="flex gap-3 text-xs text-gray-400 mb-3">
                <span>{item.calories} cal</span>
                <span>{item.protein}g protein</span>
                <span>{item.carbs}g carbs</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="font-semibold text-gray-800">₹{item.price}</span>
              {cart[item.id] ? (
                <div className="flex items-center gap-2">
                  <button onClick={() => removeFromCart(item.id)}
                    className="w-7 h-7 rounded-full border border-gray-300 text-gray-600 hover:bg-gray-100 text-sm">−</button>
                  <span className="text-sm font-medium w-4 text-center">{cart[item.id]}</span>
                  <button onClick={() => addToCart(item.id)}
                    className="w-7 h-7 rounded-full bg-green-600 text-white hover:bg-green-700 text-sm">+</button>
                </div>
              ) : (
                <button onClick={() => addToCart(item.id)}
                  className="bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-100">
                  Add
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}