import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AddMedicine from './pages/AddMedicine'
import Profile from './pages/Profile'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2>💜 MediCare+</h2>
        <div>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link to="/login" className="login-btn">Login</Link>
        </div>
      </nav>

      <section className="hero-section" id="home">
        <div className="hero-content">
          <span className="tag">YOUR HEALTH, OUR PRIORITY</span>
          <h1>Never Miss Your <span>Medicine Again!</span></h1>
          <p>
            Manage your medicines easily with MediCare+.
            Set reminders, organize your schedule and stay on track.
          </p>
          <Link to="/login" className="start-btn">Get Started →</Link>
        </div>

        <div className="hero-card">
          <div className="medicine-icon">💊</div>
          <h2>Daily Health Reminder</h2>
          <p>Your medicine schedule at one place.</p>

          <div className="medicine-item">
            <span>💜 Morning Medicine</span>
            <strong>8:00 AM</strong>
          </div>
          <div className="medicine-item">
            <span>💜 Afternoon Medicine</span>
            <strong>1:00 PM</strong>
          </div>
          <div className="medicine-item">
            <span>💜 Night Medicine</span>
            <strong>9:00 PM</strong>
          </div>
        </div>
      </section>

      <section className="features" id="features">
        <h2>Why Choose MediCare+?</h2>
        <p>Simple tools to organize your medicine schedule.</p>

        <div className="feature-container">
          <div className="feature-card">
            <span>⏰</span>
            <h3>Smart Reminders</h3>
            <p>View upcoming and due medicine reminders.</p>
          </div>
          <div className="feature-card">
            <span>📋</span>
            <h3>Easy Management</h3>
            <p>Add, edit and manage your medicine details.</p>
          </div>
          <div className="feature-card">
            <span>🔒</span>
            <h3>Private Account</h3>
            <p>Keep your medicine schedule in your account.</p>
          </div>
        </div>
      </section>

      <footer id="about">
        <h2>💜 MediCare+</h2>
        <p>Smart Medicine Reminder Application</p>
        <p>Educational project only. Not a medical product.</p>
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-medicine" element={<AddMedicine />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App