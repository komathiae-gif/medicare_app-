import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './AddMedicine.css'

const API_URL = 'https://medicareapp-one.vercel.app'

function AddMedicine() {
  const [medicineName, setMedicineName] = useState('')
  const [dosage, setDosage] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [notes, setNotes] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    const token = localStorage.getItem('token')

    if (!token) {
      setMessage('Please login first.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/medicines`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          medicineName,
          dosage,
          date,
          time,
          notes
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to save medicine.')
        return
      }

      setMessage('Medicine added successfully!')

      setMedicineName('')
      setDosage('')
      setDate('')
      setTime('')
      setNotes('')

      setTimeout(() => {
        navigate('/dashboard')
      }, 1200)

    } catch (error) {
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="add-medicine-page">

      <div className="medicine-form-card">

        <Link to="/dashboard" className="back-dashboard">
          ← Back to Dashboard
        </Link>

        <div className="form-heading">
          <h1>MediCare+</h1>
          <h2>Add New Medicine</h2>
          <p>Enter your medicine details below.</p>
        </div>

        <form onSubmit={handleSubmit}>

          <label>Medicine Name</label>
          <input
            type="text"
            placeholder="Enter medicine name"
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            required
          />

          <label>Dosage</label>
          <input
            type="text"
            placeholder="Example: 1 tablet"
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            required
          />

          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <label>Time</label>
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
          />

          <label>Notes (Optional)</label>
          <textarea
            placeholder="Enter additional notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Medicine'}
          </button>

        </form>

        {message && (
          <p className="form-message">{message}</p>
        )}

      </div>

    </div>
  )
}

export default AddMedicine