import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Login failed')
        return
      }

      // Save JWT token
      localStorage.setItem('token', data.token)

      setMessage('Login successful! Redirecting...')

      setTimeout(() => {
        navigate('/dashboard')
      }, 1000)

    } catch (error) {
      setMessage('Unable to connect to server. Please try again.')
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>💜 MediCare+</h1>
        <h2>Welcome Back!</h2>
        <p>Login to manage your medicine reminders.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        {message && <p>{message}</p>}

        <p className="register-text">
          Don't have an account? <Link to="/register">Register</Link>
        </p>

        <Link to="/" className="back-home">← Back to Home</Link>
      </div>
    </div>
  )
}

export default Login