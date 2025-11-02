import { Routes, Route, Navigate } from 'react-router-dom'

// Pages
import Home from './pages/Home'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import SubjectManagement from './pages/admin/SubjectManagement'
import NoteManagement from './pages/admin/NoteManagement'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      
      {/* Admin Routes */}
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/subjects" element={<SubjectManagement />} />
      <Route path="/admin/notes" element={<NoteManagement />} />
      
      {/* 404 Route */}
      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}

export default App 