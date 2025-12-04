import React, { useEffect, useState } from 'react'

const apiFetch = async (url, options = {}, token) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    }
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || 'Request failed')
  }

  return response.status === 204 ? null : response.json()
}

export default function App() {
  const [token, setToken] = useState('')
  const [user, setUser] = useState('')
  const [products, setProducts] = useState([])
  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [newProduct, setNewProduct] = useState({ name: '', quantity: 0, price: 0 })
  const [purchase, setPurchase] = useState({ productId: '', quantity: 1 })
  const [message, setMessage] = useState('')

  const loadProducts = () => {
    fetch('/api/products')
      .then((r) => r.json())
      .then(setProducts)
      .catch(() => setMessage('Failed to load products'))
  }

  useEffect(() => {
    loadProducts()
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()
    try {
      const result = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm)
      })
      setToken(result.token)
      setUser(result.displayName)
      setMessage('Logged in successfully')
    } catch (err) {
      setMessage(err.message)
    }
  }

  const handleAddProduct = async (e) => {
    e.preventDefault()
    try {
      await apiFetch(
        '/api/products',
        {
          method: 'POST',
          body: JSON.stringify({
            name: newProduct.name,
            quantity: Number(newProduct.quantity),
            price: Number(newProduct.price)
          })
        },
        token
      )
      setMessage('Product added')
      setNewProduct({ name: '', quantity: 0, price: 0 })
      loadProducts()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const handlePurchase = async (e) => {
    e.preventDefault()
    try {
      await apiFetch(
        '/api/purchases',
        {
          method: 'POST',
          body: JSON.stringify({
            productId: Number(purchase.productId),
            quantity: Number(purchase.quantity)
          })
        },
        token
      )
      setMessage('Purchase recorded and inventory updated')
      setPurchase({ ...purchase, quantity: 1 })
      loadProducts()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div className="app-shell">
      <h1>Myapp Shop</h1>
      {message && <div className="alert">{message}</div>}

      {!token ? (
        <form className="card" onSubmit={handleLogin}>
          <h2>Login</h2>
          <label>
            Username
            <input
              value={loginForm.username}
              onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              required
            />
          </label>
          <button type="submit">Sign in</button>
        </form>
      ) : (
        <div className="alert">Signed in as {user}</div>
      )}

      <div className="card-grid">
        <form className="card" onSubmit={handleAddProduct}>
          <h2>Add Product</h2>
          <label>
            Name
            <input
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              required
            />
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="0"
              value={newProduct.quantity}
              onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
              required
            />
          </label>
          <label>
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={!token} title={!token ? 'Login to manage products' : ''}>
            Save product
          </button>
        </form>

        <form className="card" onSubmit={handlePurchase}>
          <h2>Purchase</h2>
          <label>
            Product
            <select
              value={purchase.productId}
              onChange={(e) => setPurchase({ ...purchase, productId: e.target.value })}
              required
            >
              <option value="">Select a product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.quantity} available)
                </option>
              ))}
            </select>
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="1"
              value={purchase.quantity}
              onChange={(e) => setPurchase({ ...purchase, quantity: e.target.value })}
              required
            />
          </label>
          <button type="submit" disabled={!token} title={!token ? 'Login to purchase' : ''}>
            Complete purchase
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Current inventory</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Quantity</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.quantity}</td>
                <td>${p.price.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
