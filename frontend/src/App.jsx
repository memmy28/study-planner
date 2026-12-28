import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/useAuth.js'
import Layout from './components/Layout.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ModulesPage from './pages/ModulesPage.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import TodoPage from './pages/TodoPage.jsx'

export default function App() {
  const { user } = useAuth()

  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<OverviewPage />} />
        <Route path="module" element={<ModulesPage />} />
        <Route path="todo" element={<TodoPage />} />
        <Route path="einstellungen" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
