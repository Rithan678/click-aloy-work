import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './LoginPage'
import AdminDashboard from './AdminDashboard'
import StaffDashboard from './StaffDashboard'
import StudentDashboard from './StudentDashboard'
import StudentRegister from './StudentRegister'
import StaffRegister from './StaffRegister'
import CompleteProfile from './CompleteProfile'
import EventGallery from './EventGallery';

const ProtectedRoute = ({ children, role }) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  if (!user) {
    return <Navigate to="/" />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role={1}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/staff"
            element={
              <ProtectedRoute role={2}>
                <StaffDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute role={3}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route path="/register-student" element={<StudentRegister />} />
          <Route path="/register-staff" element={<StaffRegister />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />
          <Route path="/event/:id" element={<EventGallery />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
