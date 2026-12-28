import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// Use this in any component: const { user, logout } = useAuth()
export const useAuth = () => useContext(AuthContext)
