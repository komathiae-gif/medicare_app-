import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Dashboard.css'

const API_URL = 'https://medicareapp-one.vercel.app'

function Dashboard() {
  const [medicines, setMedicines] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const [activities, setActivities] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medicineActivities')) || []
    } catch {
      return []
    }
  })

  const navigate = useNavigate()

  // SAVE RECENT ACTIVITY
  const addActivity = (action, medicine) => {
    const newActivity = {
      id: Date.now(),
      action,
      medicineName: medicine.medicineName,
      date: new Date().toLocaleString()
    }

    const updatedActivities = [
      newActivity,
      ...activities
    ].slice(0, 10)

    setActivities(updatedActivities)

    localStorage.setItem(
      'medicineActivities',
      JSON.stringify(updatedActivities)
    )
  }

  // GET TODAY
  const getToday = () => {
    const today = new Date()
    const year = today.getFullYear()
    const month = String(today.getMonth() + 1).padStart(2, '0')
    const day = String(today.getDate()).padStart(2, '0')

    return `${year}-${month}-${day}`
  }

  const today = getToday()

  // FETCH MEDICINES
  const fetchMedicines = async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      navigate('/login')
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/api/medicines`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem('token')
          navigate('/login')
          return
        }

        setMessage(data.message || 'Unable to load medicines.')
        return
      }

      setMedicines(data)
      setMessage('')

    } catch (error) {
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMedicines()
  }, [])

  // MARK AS TAKEN
  const markAsTaken = async (id) => {
    const token = localStorage.getItem('token')
    const medicine = medicines.find(item => item._id === id)

    try {
      const response = await fetch(
        `${API_URL}/api/medicines/${id}/taken`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to update medicine.')
        return
      }

      if (medicine) {
        addActivity('Taken', medicine)
      }

      fetchMedicines()

    } catch (error) {
      setMessage('Unable to connect to server.')
    }
  }

  // EDIT MEDICINE
  const editMedicine = async (medicine) => {
    const medicineName = window.prompt(
      'Enter medicine name:',
      medicine.medicineName
    )

    if (medicineName === null || !medicineName.trim()) return

    const dosage = window.prompt('Enter dosage:', medicine.dosage)
    if (dosage === null || !dosage.trim()) return

    const date = window.prompt('Enter date (YYYY-MM-DD):', medicine.date)
    if (date === null || !date.trim()) return

    const time = window.prompt('Enter time (HH:MM):', medicine.time)
    if (time === null || !time.trim()) return

    const notes = window.prompt('Enter notes:', medicine.notes || '')
    if (notes === null) return

    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        `${API_URL}/api/medicines/${medicine._id}`,
        {
          method: 'PUT',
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
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to edit medicine.')
        return
      }

      addActivity('Updated', {
        ...medicine,
        medicineName
      })

      setMessage('Medicine updated successfully!')
      fetchMedicines()

    } catch (error) {
      setMessage('Unable to connect to server.')
    }
  }

  // DELETE MEDICINE
  const deleteMedicine = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this medicine?'
    )

    if (!confirmDelete) return

    const medicine = medicines.find(item => item._id === id)
    const token = localStorage.getItem('token')

    try {
      const response = await fetch(
        `${API_URL}/api/medicines/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Unable to delete medicine.')
        return
      }

      if (medicine) {
        addActivity('Deleted', medicine)
      }

      setMessage('Medicine deleted successfully!')
      fetchMedicines()

    } catch (error) {
      setMessage('Unable to connect to server.')
    }
  }

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  // REMINDER LABEL
  const getReminderLabel = (medicine) => {
    if (medicine.status === 'Taken') {
      return 'Taken'
    }

    const now = new Date()
    const currentTime =
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    if (medicine.time < currentTime) {
      return 'Missed'
    }

    if (medicine.time === currentTime) {
      return 'Due Now'
    }

    return 'Upcoming'
  }

  // TODAY MEDICINES
  const todayMedicines = medicines
    .filter(medicine => medicine.date === today)
    .sort((a, b) => a.time.localeCompare(b.time))

  // MEDICINE PROGRESS
  const totalCount = medicines.length

  const takenCount = medicines.filter(
    medicine => medicine.status === 'Taken'
  ).length

  const pendingCount = totalCount - takenCount

  const progressPercentage = totalCount > 0
    ? Math.round((takenCount / totalCount) * 100)
    : 0

  // WEEKLY CALENDAR
  const getWeekDays = () => {
    const todayDate = new Date()
    const currentDay = todayDate.getDay()

    const monday = new Date(todayDate)

    monday.setDate(
      todayDate.getDate() - (currentDay === 0 ? 6 : currentDay - 1)
    )

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday)

      date.setDate(monday.getDate() + index)

      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const dayNumber = String(date.getDate()).padStart(2, '0')

      const dateString = `${year}-${month}-${dayNumber}`

      return {
        name: date.toLocaleDateString('en-US', {
          weekday: 'short'
        }),
        date: dateString,
        count: medicines.filter(
          medicine => medicine.date === dateString
        ).length
      }
    })
  }

  const weekDays = getWeekDays()

  return (
    <div className="dashboard">

      {/* SIDEBAR */}

      <aside className="sidebar">
        <h2>💙 MediCare+</h2>

        <nav>
          <Link to="/dashboard">🏠 Dashboard</Link>
          <Link to="/add-medicine">➕ Add Medicine</Link>
          <Link to="/profile">👤 My Profile</Link>
          <button onClick={handleLogout}>🚪 Logout</button>
        </nav>
      </aside>

      {/* MAIN CONTENT */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">
          <div>
            <h1>Welcome Back! 👋</h1>
            <p>Manage your daily medicine reminders.</p>
          </div>

          <span className="profile-icon">👤</span>
        </header>

        {/* STATISTICS */}

        <section className="stats-container">

          <div className="stat-card">
            <span>💊</span>
            <h3>Total Medicines</h3>
            <h2>{totalCount}</h2>
          </div>

          <div className="stat-card">
            <span>⏰</span>
            <h3>Today's Reminders</h3>
            <h2>{todayMedicines.length}</h2>
          </div>

          <div className="stat-card">
            <span>✅</span>
            <h3>Taken Medicines</h3>
            <h2>{takenCount}</h2>
          </div>

        </section>

        {/* MEDICINE PROGRESS */}

        <section className="progress-section">

          <h2>📊 Medicine Progress</h2>

          <div className="progress-cards">

            <div className="progress-card">
              <span>Total Medicines</span>
              <h3>{totalCount}</h3>
            </div>

            <div className="progress-card">
              <span>Taken Medicines</span>
              <h3>{takenCount}</h3>
            </div>

            <div className="progress-card">
              <span>Pending Medicines</span>
              <h3>{pendingCount}</h3>
            </div>

          </div>

          <div className="progress-bar-card">

            <div className="progress-heading">
              <h3>Completion Progress</h3>
              <strong>{progressPercentage}%</strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${progressPercentage}%`
                }}
              ></div>
            </div>

            <p>
              {takenCount} out of {totalCount} medicines marked as Taken.
            </p>

          </div>

        </section>

        {/* WEEKLY CALENDAR */}

        <section className="weekly-calendar">

          <h2>📅 Weekly Medicine Calendar</h2>

          <p className="calendar-description">
            Your scheduled medicines for this week.
          </p>

          <div className="calendar-container">

            {weekDays.map(day => (

              <div
                className={`calendar-day ${
                  day.date === today ? 'active-day' : ''
                }`}
                key={day.date}
              >

                <h3>{day.name}</h3>

                <span className="calendar-date">
                  {day.date.split('-')[2]}
                </span>

                <strong>{day.count}</strong>

                <p>Medicines</p>

                {day.date === today && (
                  <small>Today</small>
                )}

              </div>

            ))}

          </div>

        </section>

        {/* RECENT MEDICINE ACTIVITY */}

        <section className="activity-section">

          <h2>🕒 Recent Medicine Activity</h2>

          {activities.length === 0 ? (

            <div className="activity-empty">
              <span>📋</span>
              <p>No recent activity yet.</p>
              <small>Your medicine activities will appear here.</small>
            </div>

          ) : (

            <div className="activity-list">

              {activities.map(activity => (

                <div className="activity-item" key={activity.id}>

                  <div className="activity-icon">
                    {activity.action === 'Taken' && '✅'}
                    {activity.action === 'Updated' && '✏️'}
                    {activity.action === 'Deleted' && '🗑️'}
                  </div>

                  <div className="activity-details">

                    <h3>
                      Medicine {activity.action}
                    </h3>

                    <p>{activity.medicineName}</p>

                    <small>{activity.date}</small>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

        {/* TODAY'S MEDICINE SCHEDULE */}

        <section className="reminder-section">

          <h2>Today's Medicine Schedule</h2>

          {message && <p>{message}</p>}

          {loading ? (

            <p>Loading medicines...</p>

          ) : todayMedicines.length === 0 ? (

            <div className="empty-message">

              <span>💊</span>

              <h3>No Medicines Scheduled Today</h3>

              <p>
                Add a medicine to organize your reminder schedule.
              </p>

              <Link to="/add-medicine" className="add-btn">
                + Add Medicine
              </Link>

            </div>

          ) : (

            <div className="medicine-list">

              {todayMedicines.map(medicine => (

                <div
                  className="medicine-card"
                  key={medicine._id}
                >

                  <div>

                    <h3>💊 {medicine.medicineName}</h3>

                    <p>Dosage: {medicine.dosage}</p>
                    <p>Time: {medicine.time}</p>
                    <p>Date: {medicine.date}</p>

                    {medicine.notes && (
                      <p>Notes: {medicine.notes}</p>
                    )}

                    <strong>
                      Reminder: {getReminderLabel(medicine)}
                    </strong>

                  </div>

                  <div className="medicine-actions">

                    {medicine.status === 'Pending' && (
                      <button
                        onClick={() => markAsTaken(medicine._id)}
                      >
                        Mark as Taken
                      </button>
                    )}

                    <button onClick={() => editMedicine(medicine)}>
                      ✏️ Edit
                    </button>

                    <button onClick={() => deleteMedicine(medicine._id)}>
                      🗑️ Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>

      </main>

    </div>
  )
}

export default Dashboard