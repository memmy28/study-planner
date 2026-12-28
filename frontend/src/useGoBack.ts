import { useNavigate } from 'react-router'

export function useGoBack() {
  const navigate = useNavigate()

  // React Router counts the visited pages in idx. At 0 there is no page of the app to go back to.
  return () =>
    window.history.state?.idx > 0 ? navigate(-1) : navigate('/module', { replace: true })
}
