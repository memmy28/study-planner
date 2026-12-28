import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/useAuth.ts'
import Layout from './components/Layout.tsx'
import LoginPage from './pages/LoginPage.tsx'
import ModuleFormPage from './pages/ModuleFormPage.tsx'
import ModulePage from './pages/ModulePage.tsx'
import ModulesPage from './pages/ModulesPage.tsx'
import MyStudiesPage from './pages/MyStudiesPage.tsx'
import OverviewPage from './pages/OverviewPage.tsx'
import SemesterFormPage from './pages/SemesterFormPage.tsx'
import SettingsPage from './pages/SettingsPage.tsx'
import StudyCourseFormPage from './pages/StudyCourseFormPage.tsx'
import TodoPage from './pages/TodoPage.tsx'

export default function App() {
  const { user } = useAuth()

  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route element={<Layout />}>
        {user.studyCourse ? (
          <>
            <Route index element={<OverviewPage />} />
            <Route path="module" element={<ModulesPage />} />
            <Route path="todo" element={<TodoPage key={user.studyCourse.id} />} />
            <Route path="studium" element={<MyStudiesPage />} />
            <Route path="studium/:courseId/semester/neu" element={<SemesterFormPage />} />
            <Route path="semester/:semesterId/modul/neu" element={<ModuleFormPage />} />
            <Route path="modul/:moduleId" element={<ModulePage />} />
            <Route path="modul/:moduleId/bearbeiten" element={<ModuleFormPage />} />
            <Route path="semester/:semesterId" element={<SemesterFormPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <>
            <Route path="studiengang" element={<StudyCourseFormPage />} />
            <Route path="*" element={<Navigate to="/studiengang" replace />} />
          </>
        )}
        <Route path="einstellungen" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}
