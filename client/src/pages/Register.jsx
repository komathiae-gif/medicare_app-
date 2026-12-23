import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Register.css'

const API_URL = 'https://medicareapp-one.vercel.app'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const navigate = useNavigate()

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Registration failed')
        return
      }

      setMessage('Registration successful! Redirecting to Login...')

      setTimeout(() => {
        navigate('/login')
      }, 1500)

    } catch (error) {
      setMessage('Unable to connect to server. Please try again.')
    }
  }

  return (
    <div className="register-page">
      <div className="register-card">
        <h1>💙 MediCare+</h1>
        <h2>Create Account</h2>
        <p>Join MediCare+ and organize your reminders.</p>

        <form onSubmit={handleRegister}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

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
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Register</button>
        </form>

        {message && <p>{message}</p>}

        <p className="login-text">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="back-home">← Back to Home</Link>
      </div>
    </div>
  )
}

export default Register