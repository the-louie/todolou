import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import Dashboard from '@/pages/Dashboard'
import HealthCheck from '@/pages/HealthCheck'
import './App.css'

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/health" element={<HealthCheck />} />
        </Routes>
      </AppLayout>
    </Router>
  )
}

export default App
