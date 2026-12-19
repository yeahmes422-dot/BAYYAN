
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [message, setMessage] = useState('Finishing your sign-in...')

  useEffect(() => {
    let active = true

    const finishAuth = async () => {
      try {
        const { error } = await supabase.auth.refreshSession()

        if (error) throw error

        if (active) {
          navigate('/profile', { replace: true })
        }
      } catch (err) {
        if (active) {
          setMessage(
            err.message || 'Could not finish authentication.'
          )
        }
      }
    }

    finishAuth()

    return () => {
      active = false
    }
  }, [navigate])

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'inherit',
        padding: 24,
        textAlign: 'center',
      }}
    >
      <h2>{message}</h2>
    </main>
  )
}
