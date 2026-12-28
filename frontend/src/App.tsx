import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/useAuth.ts'
import Layout from './components/Layout.tsx'
import LoginPage from './pages/LoginPage.tsx'
import ModulesPage from './pages/ModulesPage.tsx'
import OverviewPage from './pages/OverviewPage.tsx'
import SettingsPage from './pages/SettingsPage.tsx'
import TodoPage from './pages/TodoPage.tsx'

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
