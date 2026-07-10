import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'sonner'
import Dashboard from './pages/Dashboard'
import Session from './pages/Session'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/session/:beaconId" element={<Session />} />
      </Routes>
      <Toaster
        position="top-right"
        duration={2500}
        theme="dark"
        toastOptions={{
          style: {
            background: 'hsl(220, 20%, 10%)',
            border: '1px solid hsl(220, 20%, 18%)',
            color: 'hsl(0, 0%, 95%)',
            fontFamily: 'Inter, sans-serif',
          },
        }}
      />
    </BrowserRouter>
  )
}
