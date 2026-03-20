import { useEffect, useState } from 'react'
import api from '../api'

const STATUS_OPTIONS = ['pending', 'preparing', 'ready', 'completed']
const STATUS_COLOR = {
  pending:   'bg-yellow-100 text-yellow-700',
  preparing: 'bg-blue-100 text-blue-700',
  ready:     'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-500',
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const fetchOrders = () => {
    api.get('/orders/all').then(r => { setOrders(r.data); setLoading(false) })
  }

  useEffect(() => {
    fetchOrders()
    const t = setInterval(fetchOrders, 15000)
    return () => clearInterval(t)
  }, [])

  const updateStatus = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status?status=${status}`)
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o))
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)
  const counts = orders.reduce((acc, o) => { acc[o.status] = (acc[o.status] || 0) + 1; return acc }, {})

  if (loading) return <div className="flex justify-center items-center h-64 text-gray-400">Loading dashboard...</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">Canteen Dashboard</h1>
          <p className="text-xs text-gray-400 mt-0.5">Auto-refreshes every 15 seconds</p>
        </div>
        <button onClick={fetchOrders} className="text-sm text-green-600 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-50">
          Refresh
        </button>
      </div>
      <div className="grid grid-cols-4 gap-3 mb-6">
        {STATUS_OPTIONS.map(s => (
          <div key={s} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <div className="text-2xl font-semibold text-gray-800">{counts[s] || 0}</div>
            <div className="text-xs text-gray-500 capitalize mt-1">{s}</div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', ...STATUS_OPTIONS].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm capitalize border transition-colors ${
              filter === s ? 'bg-green-600 text-white border-green-600' : 'bg-white text-gray-600 border-gray-200 hover:border-green-400'
            }`}>
            {s} {s !== 'all' && counts[s] ? `(${counts[s]})` : ''}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No orders here.</div>}
        {filtered.map(order => (
          <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className="font-semibold text-gray-800">Token: {order.token_number}</span>
                <span className="text-xs text-gray-500 ml-2">{order.user.name}</span>
                <span className="text-xs text-gray-400 ml-2">{new Date(order.created_at).toLocaleTimeString('en-IN')}</span>
              </div>
              <span className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${STATUS_COLOR[order.status]}`}>
                {order.status}
              </span>
            </div>
            <div className="space-y-1 mb-4">
              {order.items.map((oi, i) => (
                <div key={i} className="text-sm text-gray-600">
                  {oi.menu_item.name} × {oi.quantity}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-800">₹{order.total_price}</span>
              <div className="flex gap-2">
                {STATUS_OPTIONS.filter(s => s !== order.status && s !== 'completed').map(s => (
                  <button key={s} onClick={() => updateStatus(order.id, s)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 capitalize">
                    Mark {s}
                  </button>
                ))}
                {order.status !== 'completed' && (
                  <button onClick={() => updateStatus(order.id, 'completed')}
                    className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200">
                    Complete
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}