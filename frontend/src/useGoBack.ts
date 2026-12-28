import { useLocation, useNavigate } from 'react-router'

export function useGoBack() {
  const navigate = useNavigate()
  const location = useLocation()

  // The key is "default" when the page was opened directly, so there is nothing to go back to.
  return () =>
    location.key === 'default' ? navigate('/module', { replace: true }) : navigate(-1)
}
