import './App.css'
import { API_BASE_URL } from './config/api'
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  Outlet,
  useNavigate,
  useLocation
} from 'react-router-dom'

import {
  useState,
  useEffect,
  type ChangeEvent,
  type FormEvent
} from 'react'
import { CartProvider, useCart } from './context/CartContext'

import {
  WishlistProvider,
  useWishlist
} from './context/WishlistContext'
import CartPage from './pages/CartPage'
import WishlistPage from './pages/WishlistPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderSuccessPage from './pages/OrderSuccessPage'
import AdminDashboardPage from './pages/AdminDashboardPage'
import HomePage from './pages/HomePage'
import ElectronicsPage from './pages/categories/ElectronicsPage'
import FashionPage from './pages/categories/FashionPage'
import BeautyPage from './pages/categories/BeautyPage'
import HomeLivingPage from './pages/categories/HomeLivingPage'
import GroceriesPage from './pages/categories/GroceriesPage'
import SportsPage from './pages/categories/SportsPage'


// ADDRESS TYPES

type Address = {
  id: number
  fullName: string
  street: string
  address: string
  phone: string
}

type OrderAddress = {
  id?: string | number
  name?: string
  fullName?: string
  street?: string
  address?: string
  phone?: string
  pincode?: string
  city?: string
  state?: string
  type?: string
}


// ORDER TYPES

type OrderItem = {
  id: number
  name: string
  price: number
  quantity: number
  image?: string
  category?: string
}

type TrackingEntry = {
  status: string
  date: string
  description: string
}

type Order = {
  id: string
  date: string
  estimatedDeliveryDate?: string
  items: OrderItem[]
  subtotal: number
  deliveryCharge: number
  total: number
  paymentMethod: string
  paymentStatus: string
  paymentDetails?: any
  status: string
  address: OrderAddress
  trackingHistory?: TrackingEntry[]
}


// LOGIN PAGE

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`,{
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Login failed. Please try again.')
        return
      }

      localStorage.setItem('shopsphereToken', data.token)
      localStorage.setItem('shopsphereLoggedIn', 'true')
      localStorage.setItem('shopsphereName', data.user.name)
      localStorage.setItem('shopsphereEmail', data.user.email)
      localStorage.setItem('shopsphereRole', data.user.role)

      const redirectPath = location.state?.from?.pathname || '/home'
      navigate(redirectPath, { replace: true })
    } catch (error) {
      console.error('Login error:', error)
      setError('Unable to connect to the server. Please try again.')
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleLogin}>
        <h1>Welcome Back!</h1>
        <p>Login to your ShopSphere account</p>

        {error && (
          <div className="auth-message auth-error">
            {error}
          </div>
        )}

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          required
        />

        <button type="submit">Login</button>
        <button
          type="button"
          className="auth-skip-button"
          onClick={() => navigate('/home')}
        >
          Skip Login & Continue Shopping
        </button>

        <p>
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  )
}


// REGISTER PAGE

function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, password })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Registration failed. Please try again.')
        return
      }

      localStorage.setItem('shopsphereName', data.user.name)
      localStorage.setItem('shopsphereEmail', data.user.email)
      navigate('/login', { state: location.state })
    } catch (error) {
      console.error('Registration error:', error)
      setError('Unable to connect to the server. Please try again.')
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleRegister}>
        <h1>Create Account</h1>
        <p>Join the ShopSphere shopping community</p>

        {error && (
          <div className="auth-message auth-error">
            {error}
          </div>
        )}

        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={event => setName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Create password"
          value={password}
          onChange={event => setPassword(event.target.value)}
          required
          minLength={6}
        />

        <button type="submit">Register</button>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  )
}


// NAVBAR

function Navbar() {
  const { cartCount } = useCart()
  const { wishlistCount } = useWishlist()
  const isAdmin = localStorage.getItem('shopsphereRole') === 'admin'

  return (
    <nav className="app-navbar">
      <Link to="/home" className="app-logo">
        ShopSphere
      </Link>

      <div className="app-nav-links">
        <Link to="/home">Home</Link>
        <Link to="/electronics">Electronics</Link>
        <Link to="/fashion">Fashion</Link>
        <Link to="/beauty">Beauty</Link>
        <Link to="/home-living">Home & Living</Link>
        <Link to="/groceries">Groceries</Link>
        <Link to="/sports">Sports</Link>
        <Link to="/profile">Profile</Link>
        {isAdmin && (
        <Link to="/admin" className="admin-nav-link">
        Admin Dashboard
        </Link>
        )}
        <Link to="/contact">Contact</Link>

        <Link to="/wishlist" className="navbar-wishlist-link">
          ♡ Wishlist ({wishlistCount})
        </Link>

        <Link to="/cart" className="navbar-cart-link">
          🛒 Cart ({cartCount})
        </Link>
      </div>
    </nav>
  )
}


// PROFILE PAGE

function ProfilePage() {
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('Address')

  const [name, setName] = useState(
    localStorage.getItem('shopsphereName') || ''
  )

  const [email, setEmail] = useState(
    localStorage.getItem('shopsphereEmail') || ''
  )

  const [addresses, setAddresses] = useState<Address[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('shopsphereAddresses') || '[]'
      )
    } catch {
      return []
    }
  })

  const [orders, setOrders] = useState<Order[]>([])

const [ordersLoading, setOrdersLoading] = useState(true)

const [ordersError, setOrdersError] = useState('')

useEffect(() => {
  let isMounted = true

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('shopsphereToken')

      if (!token) {
        throw new Error('Please log in to view your orders.')
      }

      const response = await fetch(
        `${API_BASE_URL}/api/orders/myorders`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(
          result.message || 'Unable to fetch your orders.'
        )
      }

      const mappedOrders: Order[] = (result.orders || []).map(
        (order: any) => ({
          id: order.orderNumber || order._id,
          // Keep the original ISO date from MongoDB.
          // The UI formats it when displaying the order.
          date: order.createdAt || '',
          // Keep the original ISO date from MongoDB.
          estimatedDeliveryDate: order.estimatedDeliveryDate || '',
          items: (order.orderItems || []).map((item: any) => ({
            id: Number(item.productId),
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.image,
            category: item.category
          })),
          subtotal: order.subtotal,
          deliveryCharge: order.deliveryCharge,
          total: order.total,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          status: order.status,
          address: {
            name: order.shippingAddress?.name,
            fullName: order.shippingAddress?.name,
            phone: order.shippingAddress?.phone,
            pincode: order.shippingAddress?.pincode,
            city: order.shippingAddress?.city,
            state: order.shippingAddress?.state,
            address: order.shippingAddress?.address,
            type: order.shippingAddress?.type
          },
          trackingHistory: (order.trackingHistory || []).map(
            (entry: any) => ({
              status: entry.status,
              // Keep the original ISO date for consistent UI formatting.
              date: entry.date || '',
              description: entry.description
            })
          )
        })
      )

      if (isMounted) {
        setOrders(mappedOrders)
        setOrdersError('')
      }

    } catch (error) {
      if (isMounted) {
        setOrdersError(
          error instanceof Error
            ? error.message
            : 'Unable to fetch your orders.'
        )
      }
    } finally {
      if (isMounted) {
        setOrdersLoading(false)
      }
    }
  }

  fetchOrders()

  return () => {
    isMounted = false
  }
}, [])

  const [trackingOrder, setTrackingOrder] =
    useState<Order | null>(null)

  const [detailsOrder, setDetailsOrder] =
    useState<Order | null>(null)

  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [fullName, setFullName] = useState('')
  const [street, setStreet] = useState('')
  const [addressText, setAddressText] = useState('')
  const [phone, setPhone] = useState('')

  const menuItems = [
    { label: 'Personal Details', icon: '♙' },
    { label: 'Address', icon: '⌖' },
    { label: 'Orders', icon: '🛒' },
    { label: 'Merchandise Returns', icon: '↩' },
    { label: 'Back in Stock Notification', icon: '♧' },
    { label: 'Wishlists', icon: '♡' },
    { label: 'Loyalty Points', icon: '♜' },
    { label: 'Change Password', icon: '▣' },
    { label: 'My Reviews', icon: '☆' }
  ]

  const saveAddresses = (updatedAddresses: Address[]) => {
    setAddresses(updatedAddresses)

    localStorage.setItem(
      'shopsphereAddresses',
      JSON.stringify(updatedAddresses)
    )
  }

  const openAddAddress = () => {
    setEditingId(null)
    setFullName(name)
    setStreet('')
    setAddressText('')
    setPhone('')
    setShowAddressForm(true)
  }

  const editAddress = (item: Address) => {
    setEditingId(item.id)
    setFullName(item.fullName)
    setStreet(item.street)
    setAddressText(item.address)
    setPhone(item.phone)
    setShowAddressForm(true)
  }

  const handleAddressSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const newAddress: Address = {
      id: editingId ?? Date.now(),
      fullName,
      street,
      address: addressText,
      phone
    }

    const updatedAddresses = editingId
      ? addresses.map(item =>
          item.id === editingId ? newAddress : item
        )
      : [...addresses, newAddress]

    saveAddresses(updatedAddresses)
    setShowAddressForm(false)
    setEditingId(null)
  }

  const deleteAddress = (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this address?'
    )

    if (confirmed) {
      saveAddresses(addresses.filter(item => item.id !== id))
    }
  }
    const handleLogout = () => {
  localStorage.removeItem('shopsphereToken')
  localStorage.removeItem('shopsphereLoggedIn')
  navigate('/login')
}

  return (
    <div className="account-page">

      <aside className="account-sidebar">
        <h2>My Account</h2>

        <nav className="account-menu">
          {menuItems.map(item => (
            <button
              key={item.label}
              className={
                activeTab === item.label
                  ? 'account-menu-item active'
                  : 'account-menu-item'
              }
              onClick={() => {
                setActiveTab(item.label)
                setShowAddressForm(false)

                if (item.label === 'Wishlists') {
                  navigate('/wishlist')
                }
              }}
            >
              <span className="account-menu-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <button className="account-logout" onClick={handleLogout}>
          ↪ Logout
        </button>
      </aside>


      <main className="account-content">

        {/* ADDRESS SECTION */}

        {activeTab === 'Address' && (
          <section className="account-panel">

            <div className="account-panel-header">
              <h2>Address</h2>

              {!showAddressForm && (
                <button
                  className="add-address-btn"
                  onClick={openAddAddress}
                >
                  Add Address <span>＋</span>
                </button>
              )}
            </div>

            {showAddressForm ? (
              <form
                className="address-form"
                onSubmit={handleAddressSubmit}
              >
                <h3>
                  {editingId ? 'Edit Address' : 'Add New Address'}
                </h3>

                <label>Full Name</label>
                <input
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  required
                />

                <label>Street Name</label>
                <input
                  value={street}
                  onChange={e => setStreet(e.target.value)}
                  placeholder="Enter street name"
                  required
                />

                <label>Address</label>
                <textarea
                  value={addressText}
                  onChange={e => setAddressText(e.target.value)}
                  placeholder="House number, area, city, state and PIN code"
                  rows={3}
                  required
                />

                <label>Phone Number</label>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="Enter phone number"
                  required
                />

                <div className="address-form-actions">
                  <button type="submit" className="save-address-btn">
                    Save Address
                  </button>

                  <button
                    type="button"
                    className="cancel-address-btn"
                    onClick={() => setShowAddressForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>

            ) : addresses.length > 0 ? (

              <div className="address-list">
                {addresses.map((item, index) => (
                  <div className="address-card" key={item.id}>
                    <h3>
                      Address-{String(index + 1).padStart(2, '0')}
                    </h3>

                    <p>{item.fullName}</p>
                    <p>{item.street}</p>
                    <p>{item.address}</p>
                    <p>Phone: {item.phone}</p>

                    <div className="address-actions">
                      <button onClick={() => editAddress(item)}>
                        Edit
                      </button>

                      <button onClick={() => deleteAddress(item.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

            ) : (

              <div className="no-address">
                <span>⌖</span>
                <h3>No saved addresses</h3>

                <p>
                  Add your delivery address to make checkout easier.
                </p>

                <button onClick={openAddAddress}>
                  Add Your First Address
                </button>
              </div>
            )}

          </section>
        )}


        {/* PERSONAL DETAILS */}

        {activeTab === 'Personal Details' && (
          <section className="account-panel">

            <div className="account-panel-header">
              <h2>Personal Details</h2>
            </div>

            <form
              className="address-form"
              onSubmit={event => {
                event.preventDefault()

                localStorage.setItem('shopsphereName', name)
                localStorage.setItem('shopsphereEmail', email)

                alert('Personal details saved successfully!')
              }}
            >
              <label>Full Name</label>

              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your name"
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />

              <button type="submit" className="save-address-btn">
                Save Details
              </button>
            </form>

          </section>
        )}


        {/* MY ORDERS */}

        {activeTab === 'Orders' && (
          <section className="account-panel">

            <div className="account-panel-header">
              <h2>My Orders ({orders.length})</h2>
            </div>

            {ordersLoading ? (
  <div className="account-placeholder">
    <h3>Loading your orders...</h3>
    <p>Please wait while we retrieve your orders.</p>
  </div>
) : ordersError ? (
  <div className="account-placeholder">
    <h3>Unable to load orders</h3>
    <p>{ordersError}</p>
  </div>
) : orders.length === 0 ? (
  <div className="account-placeholder">
    <span>🛒</span>
    <h3>No orders yet</h3>
    <p>Your placed orders will appear here.</p>

    <button onClick={() => navigate('/home')}>

      Start Shopping
    </button>
  </div>
) : (
  <div className="my-orders-list">

                {orders.map(order => (
                  <article className="my-order-card" key={order.id}>

                    <div className="my-order-header">
                      <div>
                        <h3>Order #{order.id}</h3>
                        <p>
                          {order.date
                            ? new Date(order.date).toLocaleString()
                            : 'Date unavailable'}
                        </p>
                      </div>

                      <span className="my-order-status">
                        {order.status || 'Order Placed'}
                      </span>
                    </div>

                    <div className="my-order-info">
                      <p>
                        <strong>Items:</strong> {order.items?.length || 0}
                      </p>

                      <p>
                        <strong>Payment:</strong>{' '}
                        {order.paymentMethod || 'Not available'}
                      </p>

                      <p>
                        <strong>Payment status:</strong>{' '}
                        {order.paymentStatus || 'Not available'}
                      </p>

                      <p>
                        <strong>Total:</strong>{' '}
                        ₹{Number(order.total || 0).toLocaleString('en-IN')}
                      </p>

                      <p>
                        <strong>Estimated delivery:</strong>{' '}
                        {order.estimatedDeliveryDate
                          ? new Date(
                              order.estimatedDeliveryDate
                            ).toLocaleDateString()
                          : 'To be confirmed'}
                      </p>
                    </div>

                    <div className="my-order-address">
                      <strong>Delivery address</strong>

                      <p>
                        {order.address?.name ||
                          order.address?.fullName || ''}
                      </p>

                      <p>
                        {order.address?.address ||
                          order.address?.street || ''}
                      </p>

                      <p>
                        {[
                          order.address?.city,
                          order.address?.state,
                          order.address?.pincode
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </p>

                      <p>{order.address?.phone || ''}</p>
                    </div>

                    <div className="my-order-products">
                      <strong>Ordered products</strong>

                      {order.items?.map((item, index) => (
                        <div
                          key={`${order.id}-${item.id}-${index}`}
                        >
                          {item.name} × {item.quantity}
                        </div>
                      ))}
                    </div>

                    <div className="my-order-actions">

                      <button
                        type="button"
                        className="track-order-button"
                        onClick={() => {
                          setTrackingOrder(order)
                          setDetailsOrder(null)
                        }}
                      >
                        Track Order
                      </button>

                      <button
                        type="button"
                        className="view-order-button"
                        onClick={() => {
                          setDetailsOrder(order)
                          setTrackingOrder(null)
                        }}
                      >
                        View Details
                      </button>

                    </div>

                  </article>
                ))}

              </div>
            )}


            {/* ORDER TRACKING POPUP */}

            {trackingOrder && (
              <div className="order-popup-overlay">

                <div
                  className="order-popup"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Track your order"
                >

                  <button
                    type="button"
                    className="order-popup-close"
                    onClick={() => setTrackingOrder(null)}
                    aria-label="Close tracking"
                  >
                    ×
                  </button>

                  <h2>Track Your Order</h2>

                  <p className="order-popup-id">
                    Order #{trackingOrder.id}
                  </p>

                  <div className="tracking-estimate">
                    <span>Estimated delivery</span>

                    <strong>
                      {trackingOrder.estimatedDeliveryDate
                        ? new Date(
                            trackingOrder.estimatedDeliveryDate
                          ).toLocaleDateString()
                        : 'To be confirmed'}
                    </strong>
                  </div>

                  {(() => {
                    const steps = [
                      'Order Placed',
                      'Confirmed',
                      'Shipped',
                      'Delivered'
                    ]

                    const history =
                      trackingOrder.trackingHistory || []

                    const currentStatus = String(
                      trackingOrder.status || 'Order Placed'
                    ).toLowerCase()

                    const statusIndex = steps.findIndex(
                      step =>
                        step.toLowerCase() === currentStatus
                    )

                    const completedIndex =
                      statusIndex >= 0 ? statusIndex : 0

                    return (
                      <div className="tracking-timeline">

                        {steps.map((step, index) => {
                          const historyEntry = history.find(
                            entry =>
                              String(entry.status).toLowerCase() ===
                              step.toLowerCase()
                          )

                          const completed =
                            index <= completedIndex

                          return (
                            <div
                              className={`tracking-step ${
                                completed ? 'completed' : ''
                              }`}
                              key={step}
                            >

                              <div className="tracking-marker">
                                {completed ? '✓' : index + 1}
                              </div>

                              <div className="tracking-step-content">
                                <h3>{step}</h3>

                                <p>
                                  {historyEntry?.description ||
                                    (completed
                                      ? 'This order stage is complete.'
                                      : 'Waiting for this stage.')}
                                </p>

                                {historyEntry?.date && (
                                  <small>
                                    {new Date(
                                      historyEntry.date
                                    ).toLocaleString()}
                                  </small>
                                )}

                              </div>

                            </div>
                          )
                        })}

                      </div>
                    )
                  })()}

                  <p className="tracking-demo-note">
                    Tracking updates appear when the order status
                    is updated.
                  </p>

                </div>
              </div>
            )}


            {/* ORDER DETAILS POPUP */}

            {detailsOrder && (
              <div className="order-popup-overlay">

                <div
                  className="order-popup"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Order details"
                >

                  <button
                    type="button"
                    className="order-popup-close"
                    onClick={() => setDetailsOrder(null)}
                    aria-label="Close order details"
                  >
                    ×
                  </button>

                  <h2>Order Details</h2>

                  <p className="order-popup-id">
                    Order #{detailsOrder.id}
                  </p>

                  <div className="order-detail-list">

                    <p>
                      <strong>Order date:</strong>{' '}
                      {detailsOrder.date
                        ? new Date(
                            detailsOrder.date
                          ).toLocaleString()
                        : 'Not available'}
                    </p>

                    <p>
                                            <strong>Status:</strong>{' '}
                      {detailsOrder.status || 'Order Placed'}
                    </p>

                    <p>
                      <strong>Payment:</strong>{' '}
                      {detailsOrder.paymentMethod || 'Not available'}
                    </p>

                    <p>
                      <strong>Payment status:</strong>{' '}
                      {detailsOrder.paymentStatus || 'Not available'}
                    </p>

                    <p>
                      <strong>Subtotal:</strong>{' '}
                      ₹{Number(
                        detailsOrder.subtotal || 0
                      ).toLocaleString('en-IN')}
                    </p>

                    <p>
                      <strong>Delivery:</strong>{' '}
                      ₹{Number(
                        detailsOrder.deliveryCharge || 0
                      ).toLocaleString('en-IN')}
                    </p>

                    <p>
                      <strong>Total:</strong>{' '}
                      ₹{Number(
                        detailsOrder.total || 0
                      ).toLocaleString('en-IN')}
                    </p>

                    <h3>Products</h3>

                    {detailsOrder.items?.map((item, index) => (
                      <p
                        key={`${detailsOrder.id}-detail-${index}`}
                      >
                        {item.name} × {item.quantity} — ₹
                        {(
                          Number(item.price || 0) *
                          Number(item.quantity || 0)
                        ).toLocaleString('en-IN')}
                      </p>
                    ))}

                    <h3>Delivery Address</h3>

                    <p>
                      {detailsOrder.address?.name ||
                        detailsOrder.address?.fullName || ''}
                    </p>

                    <p>
                      {detailsOrder.address?.address ||
                        detailsOrder.address?.street || ''}
                    </p>

                    <p>
                      {[
                        detailsOrder.address?.city,
                        detailsOrder.address?.state,
                        detailsOrder.address?.pincode
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </p>

                    <p>{detailsOrder.address?.phone || ''}</p>

                  </div>

                </div>
              </div>
            )}

          </section>
        )}


        {/* OTHER ACCOUNT SECTIONS */}

        {activeTab !== 'Address' &&
          activeTab !== 'Personal Details' &&
          activeTab !== 'Orders' && (

          <section className="account-panel">

            <div className="account-panel-header">
              <h2>{activeTab}</h2>
            </div>

            <div className="account-placeholder">

              {activeTab === 'Merchandise Returns' && (
                <>
                  <span>↩</span>
                  <h3>Merchandise Returns</h3>
                  <p>Your return requests will appear here.</p>
                </>
              )}

              {activeTab === 'Back in Stock Notification' && (
                <>
                  <span>♧</span>
                  <h3>Back in Stock Notifications</h3>
                  <p>
                    Products you follow for restock updates will appear here.
                  </p>
                </>
              )}

              {activeTab === 'Wishlists' && (
                <>
                  <span>♡</span>
                  <h3>Your Wishlists</h3>
                  <p>Your favourite products will appear here.</p>

                  <button onClick={() => navigate('/wishlist')}>
                    Open My Wishlist
                  </button>
                </>
              )}

              {activeTab === 'Loyalty Points' && (
                <>
                  <span>♜</span>
                  <h3>Loyalty Points</h3>
                  <p>Your shopping rewards will appear here.</p>
                  <strong>0 Points</strong>
                </>
              )}

              {activeTab === 'Change Password' && (
                <>
                  <span>▣</span>
                  <h3>Change Password</h3>
                  <p>
                    Password management will be available after backend
                    authentication is connected.
                  </p>
                </>
              )}

              {activeTab === 'My Reviews' && (
                <>
                  <span>☆</span>
                  <h3>My Reviews</h3>
                  <p>Your product reviews will appear here.</p>
                </>
              )}

            </div>
          </section>
        )}

      </main>
    </div>
  )
}


// CONTACT PAGE

function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    category: 'General Enquiry',
    message: ''
  })

  const [submitted, setSubmitted] = useState(false)

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    let messages = []

    try {
      messages = JSON.parse(
        localStorage.getItem('shopsphereContactMessages') || '[]'
      )
    } catch {
      messages = []
    }

    messages.push({
      ...formData,
      id: Date.now(),
      date: new Date().toISOString()
    })

    localStorage.setItem(
      'shopsphereContactMessages',
      JSON.stringify(messages)
    )

    setSubmitted(true)

    setFormData({
      name: '',
      email: '',
      subject: '',
      category: 'General Enquiry',
      message: ''
    })
  }

  const faqs = [
    {
      question: 'How can I track my order?',
      answer:
        'You can check your order status from the Orders section in your account.'
    },
    {
      question: 'How can I return a product?',
      answer:
        'Contact our support team with your order details for assistance with returns.'
    },
    {
      question: 'How can I update my delivery address?',
      answer:
        'Visit My Account and open the Address section to manage your saved addresses.'
    },
    {
      question: 'What should I do if I receive a damaged product?',
      answer:
        'Please contact customer support and provide your order details and a description of the issue.'
    }
  ]

  return (
    <div className="contact-page">

      <section className="contact-hero">
        <div className="contact-hero-content">
          <span>SHOPSPHERE CUSTOMER SUPPORT</span>
          <h1>We're Here to Help!</h1>
          <p>
            Have a question or need assistance?
            Our team is here to make your shopping experience better.
          </p>
          <a href="#contact-form" className="contact-hero-btn">
            Contact Us →
          </a>
        </div>

        <div className="contact-hero-decoration">✉</div>
      </section>

      <section className="contact-info-section">

        <div className="contact-info-card">
          <div className="contact-info-icon">✉</div>
          <h3>Email Support</h3>
          <p>Send us your questions through the contact form.</p>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">♧</div>
          <h3>Order Assistance</h3>
          <p>Get help with orders, deliveries and returns.</p>
        </div>

        <div className="contact-info-card">
          <div className="contact-info-icon">◷</div>
          <h3>Customer Care</h3>
          <p>Submit your enquiry anytime using our online form.</p>
        </div>

      </section>

      <section className="contact-main-section">

        <div className="contact-form-container" id="contact-form">

          <div className="contact-section-heading">
            <span>GET IN TOUCH</span>
            <h2>Send Us a Message</h2>
            <p>Fill out the form below and tell us how we can help.</p>
          </div>

          {submitted && (
            <div className="contact-success">
              ✓ Your message has been saved successfully!
            </div>
          )}

          <form className="contact-form" onSubmit={handleSubmit}>

            <div className="contact-input-row">

              <div className="contact-field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />
              </div>

            </div>

            <div className="contact-field">
              <label htmlFor="contact-category">Enquiry Type</label>

              <select
                id="contact-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option>General Enquiry</option>
                <option>Order Related</option>
                <option>Payment Related</option>
                <option>Delivery Related</option>
                <option>Return and Refund</option>
                <option>Product Related</option>
                <option>Other</option>
              </select>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter message subject"
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your Message</label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your message here..."
                rows={6}
                required
              />
            </div>

            <button type="submit" className="contact-submit-btn">
              Send Message →
            </button>

          </form>
        </div>


        <div className="contact-help-container">

          <div className="contact-help-card">
            <span className="contact-help-icon">♡</span>
            <h3>We're Happy to Help</h3>
            <p>
              Whether you have a question about a product,
              an order or a delivery, tell us what you need.
            </p>
          </div>

          <div className="contact-help-card">
            <span className="contact-help-icon">▣</span>
            <h3>Order Support</h3>
            <p>
              Keep your order information ready when
              contacting us about a purchase.
            </p>
          </div>

          <div className="contact-help-card">
            <span className="contact-help-icon">✦</span>
            <h3>Your Shopping Experience Matters</h3>
            <p>
              We're committed to making your ShopSphere
              experience simple and convenient.
            </p>
          </div>

        </div>

      </section>


      <section className="contact-faq-section">

        <div className="contact-section-heading">
          <span>HELP CENTER</span>
          <h2>Frequently Asked Questions</h2>
          <p>Find quick answers to common questions.</p>
        </div>

        <div className="contact-faq-list">
          {faqs.map((faq, index) => (
            <details className="contact-faq-item" key={index}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>

      </section>


      <section className="contact-bottom-banner">
        <h2>Thank You for Shopping with ShopSphere!</h2>
        <p>Your satisfaction is important to us.</p>
      </section>

    </div>
  )
}


// PROTECTED ROUTE

function ProtectedRoute() {
  const token = localStorage.getItem('shopsphereToken')
  const location = useLocation()

  return token
    ? <Outlet />
    : <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
}
// ADMIN-ONLY ROUTE

function AdminRoute() {
  const role = localStorage.getItem('shopsphereRole')

  return role === 'admin'
    ? <Outlet />
    : <Navigate to="/home" replace />
}
// PROTECTED APP LAYOUT

function AppLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  )
}


// MAIN APP

function App() {
  return (
    <WishlistProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>

            {/* FIRST PAGE */}
            <Route path="/" element={
              localStorage.getItem('shopsphereToken')
                ? <Navigate to="/home" replace />
                : <LoginPage />
            } />

            {/* AUTHENTICATION PAGES */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* PUBLIC SHOPPING PAGES */}
            <Route element={<AppLayout />}>

              <Route path="/home" element={<HomePage />} />
              <Route path="/electronics" element={<ElectronicsPage />} />
              <Route path="/fashion" element={<FashionPage />} />
              <Route path="/beauty" element={<BeautyPage />} />
              <Route path="/home-living" element={<HomeLivingPage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/groceries" element={<GroceriesPage />} />
              <Route path="/sports" element={<SportsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />

              {/* LOGIN REQUIRED */}
              <Route element={<ProtectedRoute />}>

                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/order-success" element={<OrderSuccessPage />} />

                {/* ADMIN ONLY */}
                <Route element={<AdminRoute />}>
                  <Route
                    path="/admin"
                    element={<AdminDashboardPage />}
                  />
                </Route>

              </Route>

            </Route>

            {/* UNKNOWN ROUTES */}
            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />

          </Routes>
        </BrowserRouter>
      </CartProvider>
    </WishlistProvider>
  )
}

export default App