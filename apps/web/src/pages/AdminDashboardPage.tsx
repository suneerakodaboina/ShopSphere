
import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api'
import './AdminDashboardPage.css'

type Stats = {
  totalOrders: number
  totalCustomers: number
  totalProducts: number
  pendingOrders: number
  totalRevenue: number
}

type AdminOrder = {
  _id: string
  orderNumber?: string
  user?: {
    name?: string
    email?: string
  }
  total: number
  status: string
  paymentMethod?: string
  createdAt?: string
}

type Customer = {
  _id: string
  name: string
  email: string
  createdAt?: string
}

type Product = {
  _id: string
  id: number
  name: string
  category: string
  price: number
  stock?: number
  image?: string
}

type DashboardTab = 'overview' | 'orders' | 'products' | 'customers'

const API_URL = `${API_BASE_URL}/api/admin`

function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview')
  const [stats, setStats] = useState<Stats | null>(null)
  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [updatingOrder, setUpdatingOrder] = useState('')

  const token = localStorage.getItem('shopsphereToken')

  const request = async (path: string, options: RequestInit = {}) => {
    if (!token) {
      throw new Error('Please log in again.')
    }

    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong.')
    }

    return data
  }

  const loadDashboard = async () => {
    setLoading(true)
    setError('')

    try {
      const [statsData, ordersData, customersData, productsData] =
        await Promise.all([
          request('/stats'),
          request('/orders'),
          request('/customers'),
          request('/products')
        ])

      setStats(statsData.stats)
      setOrders(ordersData.orders || [])
      setCustomers(customersData.customers || [])
      setProducts(productsData.products || [])
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const updateOrderStatus = async (orderId: string, status: string) => {
    setUpdatingOrder(orderId)
    setMessage('')
    setError('')

    try {
      await request(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
      })

      setMessage('Order status updated successfully.')
      await loadDashboard()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to update order.'
      )
    } finally {
      setUpdatingOrder('')
    }
  }

  const deleteProduct = async (productId: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    setError('')
    setMessage('')

    try {
      await request(`/products/${productId}`, {
        method: 'DELETE'
      })

      setMessage('Product deleted successfully.')
      await loadDashboard()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to delete product.'
      )
    }
  }

  const formatDate = (date?: string) => {
    if (!date) return 'N/A'

    return new Date(date).toLocaleDateString('en-IN')
  }

  if (loading) {
    return (
      <div className="admin-loading">
        <h2>Loading ShopSphere Admin Dashboard...</h2>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage your ShopSphere store</p>
        </div>

        <button onClick={loadDashboard} className="admin-refresh">
          Refresh Data
        </button>
      </header>

      {error && <div className="admin-error">{error}</div>}
      {message && <div className="admin-success">{message}</div>}

      <nav className="admin-tabs">
        {(['overview', 'orders', 'products', 'customers'] as DashboardTab[]).map(
          tab => (
            <button
              key={tab}
              className={activeTab === tab ? 'active' : ''}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          )
        )}
      </nav>

      {activeTab === 'overview' && (
        <>
          <section className="admin-stats-grid">
            <div className="admin-stat-card">
              <span>Total Orders</span>
              <strong>{stats?.totalOrders ?? 0}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Customers</span>
              <strong>{stats?.totalCustomers ?? 0}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Total Products</span>
              <strong>{stats?.totalProducts ?? 0}</strong>
            </div>

            <div className="admin-stat-card">
              <span>Pending Orders</span>
              <strong>{stats?.pendingOrders ?? 0}</strong>
            </div>

            <div className="admin-stat-card revenue">
              <span>Total Revenue</span>
              <strong>
                ₹{(stats?.totalRevenue ?? 0).toLocaleString('en-IN')}
              </strong>
            </div>
          </section>

          <section className="admin-section">
            <h2>Recent Orders</h2>
            <OrdersTable
              orders={orders.slice(0, 5)}
              updatingOrder={updatingOrder}
              onStatusChange={updateOrderStatus}
            />
          </section>
        </>
      )}

      {activeTab === 'orders' && (
        <section className="admin-section">
          <h2>All Orders ({orders.length})</h2>
          <OrdersTable
            orders={orders}
            updatingOrder={updatingOrder}
            onStatusChange={updateOrderStatus}
          />
        </section>
      )}

      {activeTab === 'products' && (
        <section className="admin-section">
          <h2>Products ({products.length})</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map(product => (
                  <tr key={product._id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>₹{product.price.toLocaleString('en-IN')}</td>
                    <td>{product.stock ?? 'N/A'}</td>
                    <td>
                      <button
                        className="admin-delete-button"
                        onClick={() => deleteProduct(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}

                {products.length === 0 && (
                  <tr>
                    <td colSpan={6}>No products found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === 'customers' && (
        <section className="admin-section">
          <h2>Customers ({customers.length})</h2>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Registered</th>
                </tr>
              </thead>

              <tbody>
                {customers.map(customer => (
                  <tr key={customer._id}>
                    <td>{customer.name}</td>
                    <td>{customer.email}</td>
                    <td>{formatDate(customer.createdAt)}</td>
                  </tr>
                ))}

                {customers.length === 0 && (
                  <tr>
                    <td colSpan={3}>No customers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}

type OrdersTableProps = {
  orders: AdminOrder[]
  updatingOrder: string
  onStatusChange: (orderId: string, status: string) => void
}

function OrdersTable({
  orders,
  updatingOrder,
  onStatusChange
}: OrdersTableProps) {
  const statuses = [
    'Order Placed',
    'Confirmed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled'
  ]

  return (
    <div className="admin-table-wrapper">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update Status</th>
          </tr>
        </thead>

        <tbody>
          {orders.map(order => (
            <tr key={order._id}>
              <td>{order.orderNumber || order._id.slice(-8)}</td>
              <td>
                {order.user?.name || 'Customer'}
                <small>{order.user?.email || ''}</small>
              </td>
              <td>{new Date(order.createdAt || '').toLocaleDateString('en-IN')}</td>
              <td>₹{(order.total || 0).toLocaleString('en-IN')}</td>
              <td>
                <span className="admin-status">{order.status}</span>
              </td>
              <td>
                <select
                  value={order.status}
                  disabled={updatingOrder === order._id}
                  onChange={event =>
                    onStatusChange(order._id, event.target.value)
                  }
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}

          {orders.length === 0 && (
            <tr>
              <td colSpan={6}>No orders found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default AdminDashboardPage
