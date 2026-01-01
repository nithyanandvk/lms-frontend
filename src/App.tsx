import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Homepage from './components/Homepage'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Exams from './pages/Exams'
import TakeExam from './pages/TakeExam'
import CodingPlatform from './pages/CodingPlatform'
import './App.css'

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-wrapper">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Homepage />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/exams" element={<Exams />} />
              <Route path="/exam/:id" element={<TakeExam />} />
              <Route path="/codingplatform" element={<CodingPlatform />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
