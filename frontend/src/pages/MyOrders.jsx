import { useEffect, useState } from 'react'
import api from '../api'

const STATUS_COLOR = {
  pending:   'bg-yellow-100 text-yellow-700',
  preparing: 'bg-blue-100 text-blue-700',
  ready:     'bg-green-100 text-green-700',
  completed: 'bg-gray-100 text-gray-500',
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/orders/my').then(r => { setOrders(r.data); setLoading(false) })
  }, [])

  if (loading) return <div className="flex justify-center items-center h-64 text-gray-400">Loading orders...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-800 mb-1">My Orders</h1>
      <p className="text-sm text-gray-500 mb-6">Track your order status in real time</p>
      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🍱</p>
          <p className="text-sm">No orders yet. Go grab some food!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white border border-gray-200 rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-semibold text-gray-800 text-sm">Token: {order.token_number}</span>
                  <span className="text-xs text-gray-400 ml-3">{new Date(order.created_at).toLocaleString('en-IN')}</span>
                </div>
                <span className={`text-xs font-medium px-3 py-1 rounded-full capitalize ${STATUS_COLOR[order.status]}`}>
                  {order.status}
                </span>
              </div>
              <div className="space-y-1 mb-3">
                {order.items.map((oi, i) => (
                  <div key={i} className="flex justify-between text-sm text-gray-600">
                    <span>{oi.menu_item.name} × {oi.quantity}</span>
                    <span>₹{(oi.menu_item.price * oi.quantity).toFixed(0)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-sm font-medium text-gray-800">
                <span>Total</span>
                <span>₹{order.total_price}</span>
              </div>
              {order.status === 'ready' && (
                <div className="mt-3 bg-green-50 border border-green-200 rounded-xl px-4 py-2 text-sm text-green-700 font-medium text-center">
                  Your order is ready! Show token {order.token_number} at the counter.
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}