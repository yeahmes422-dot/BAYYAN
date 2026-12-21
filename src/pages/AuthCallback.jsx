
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
        // getSession waits for Supabase initialization and OAuth callback handling.
        const { data, error } = await supabase.auth.getSession()

        if (error) throw error

        if (!data.session) {
          throw new Error(
            'No active session was found. Please try signing in again.'
          )
        }

        if (active) {
          navigate('/profile', { replace: true })
        }
      } catch (err) {
        console.error('Auth callback error:', err)

        if (active) {
          setMessage(err.message || 'Could not finish authentication.')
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
