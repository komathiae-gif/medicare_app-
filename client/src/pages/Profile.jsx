import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Profile.css'

const API_URL = 'https://medicareapp-one.vercel.app'

function Profile() {
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await fetch(
          `${API_URL}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          localStorage.removeItem('token')
          navigate('/login')
          return
        }

        setUser(data)

      } catch (error) {
        setMessage('Unable to connect to server.')
      }
    }

    fetchProfile()
  }, [navigate])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setMessage('')

    if (newPassword.length < 8) {
      setMessage('New password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const token = localStorage.getItem('token')

      const response = await fetch(
        `${API_URL}/api/auth/change-password`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Password change failed.')
        return
      }

      setMessage('Password changed successfully!')
      setCurrentPassword('')
      setNewPassword('')

    } catch (error) {
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="profile-page">

      <div className="profile-container">

        {/* Header */}

        <div className="profile-header">
          <h1>MediCare+</h1>
          <p>Manage your personal account</p>
        </div>

        {/* Profile Information */}

        <div className="profile-info-card">

          <div className="profile-avatar">
            👤
          </div>

          <h2>My Profile</h2>
          <p className="profile-subtitle">
            Your personal information
          </p>

          {!user ? (
            <p>Loading profile...</p>
          ) : (

            <div className="profile-details">

              <div className="profile-detail-item">
                <span>Name</span>
                <strong>{user.name}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>

              <div className="profile-detail-item">
                <span>Account Status</span>
                <strong className="account-active">
                  Active
                </strong>
              </div>

            </div>
          )}

        </div>

        {/* Change Password */}

        <div className="password-card">

          <h2>Change Password</h2>

          <p className="password-description">
            Update your account password securely.
          </p>

          <form
            onSubmit={handleChangePassword}
            className="password-form"
          >

            <label>Current Password</label>

            <input
              type="password"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />

            <label>New Password</label>

            <input
              type="password"
              placeholder="Minimum 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength="8"
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </button>

          </form>

          {message && (
            <p className="profile-message">{message}</p>
          )}

        </div>

        {/* Navigation Buttons */}

        <div className="profile-navigation">

          <Link to="/dashboard" className="profile-btn">
            ← Back to Dashboard
          </Link>

          <button
            onClick={handleLogout}
            className="profile-logout"
          >
            Logout
          </button>

        </div>

      </div>

    </div>
  )
}

export default Profile