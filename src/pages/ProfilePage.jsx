
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './ProfilePage.css'

const LANGUAGES = ['english', 'french', 'spanish', 'german', 'italian']

const ESCAPE_STORAGE_KEY = 'bayyan_escape_room_v1'

function readStoredNumber(keys) {
  for (const key of keys) {
    const raw = localStorage.getItem(key)

    if (raw === null) continue

    try {
      const parsed = JSON.parse(raw)

      if (typeof parsed === 'number') {
        return Math.max(0, parsed)
      }

      if (Array.isArray(parsed)) {
        return parsed.length
      }

      if (parsed && typeof parsed === 'object') {
        return Math.max(
          0,
          Number(
            parsed.completedLessons ??
            parsed.completed_lessons ??
            parsed.xp ??
            parsed.totalXP ??
            parsed.total_xp ??
            0
          ) || 0
        )
      }
    } catch {
      const number = Number(raw)

      if (Number.isFinite(number)) {
        return Math.max(0, number)
      }
    }
  }

  return 0
}

function getCourseXP(language) {
  return readStoredNumber([
    `bayyan-${language}-xp`,
    `bayyan-${language}-total-xp`,
  ])
}

function getCourseLessons(language) {
  return readStoredNumber([
    `bayyan-${language}-completed-lessons`,
    `bayyan-${language}-completed_lessons`,
  ])
}

function getEscapeXP() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(ESCAPE_STORAGE_KEY) || '{}'
    )

    return Object.values(saved).reduce(
      (total, item) => total + Math.max(0, Number(item?.xp) || 0),
      0
    )
  } catch {
    return 0
  }
}

function getAllStats() {
  const courseXP = LANGUAGES.reduce(
    (total, language) => total + getCourseXP(language),
    0
  )

  const lessons = LANGUAGES.reduce(
    (total, language) => total + getCourseLessons(language),
    0
  )

  return {
    xp: courseXP + getEscapeXP(),
    lessons,
  }
}

export default function ProfilePage() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [xp, setXp] = useState(0)
  const [lessons, setLessons] = useState(0)
  const [streak, setStreak] = useState(0)
  const [longestStreak, setLongestStreak] = useState(0)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const refreshStats = useCallback(() => {
    const stats = getAllStats()

    setXp(stats.xp)
    setLessons(stats.lessons)
  }, [])

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        // Read the locally persisted Supabase session.
        const { data: authData, error: authError } =
          await supabase.auth.getSession()

        if (authError) throw authError

        const currentUser = authData.session?.user

        if (!currentUser) {
          if (active) {
            navigate('/auth', { replace: true })
          }
          return
        }

        const { data: profile, error: profileError } =
          await supabase
            .from('student_profiles')
            .select(
              'display_name, avatar_url, daily_streak, longest_streak'
            )
            .eq('user_id', currentUser.id)
            .maybeSingle()

        if (profileError) throw profileError

        const initialName =
          profile?.display_name ||
          currentUser.user_metadata?.username ||
          currentUser.user_metadata?.full_name ||
          currentUser.email?.split('@')[0] ||
          'BAYYAN Student'

        if (!active) return

        setUser(currentUser)
        setUsername(initialName)

        setAvatarUrl(
          profile?.avatar_url ||
          currentUser.user_metadata?.avatar_url ||
          ''
        )

        setStreak(Number(profile?.daily_streak) || 0)
        setLongestStreak(Number(profile?.longest_streak) || 0)

        refreshStats()
      } catch (err) {
        console.error('Profile loading error:', err)

        if (active) {
          setError(err.message || 'Could not load your profile.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadProfile()

    const handleFocus = () => refreshStats()
    const handleStorage = () => refreshStats()

    window.addEventListener('focus', handleFocus)
    window.addEventListener('storage', handleStorage)

    return () => {
      active = false

      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('storage', handleStorage)
    }
  }, [navigate, refreshStats])

  const saveProfile = async (e) => {
    e.preventDefault()

    if (!username.trim()) {
      setError('Please enter a username.')
      return
    }

    if (!user) {
      setError('No active user session. Please sign in again.')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const cleanName = username.trim()
      const cleanAvatar = avatarUrl.trim() || null

      const { error: updateAuthError } =
        await supabase.auth.updateUser({
          data: {
            username: cleanName,
            avatar_url: cleanAvatar,
          },
        })

      if (updateAuthError) throw updateAuthError

      const { error: saveError } = await supabase
        .from('student_profiles')
        .upsert(
          {
            user_id: user.id,
            display_name: cleanName,
            avatar_url: cleanAvatar,
          },
          {
            onConflict: 'user_id',
          }
        )

      if (saveError) throw saveError

      setSuccess('Your profile has been saved successfully! 🎉')
    } catch (err) {
      console.error('Profile saving error:', err)
      setError(err.message || 'Could not save your profile.')
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    const confirmed = window.confirm('Are you sure you want to sign out?')

    if (!confirmed) return

    const { error: signOutError } = await supabase.auth.signOut()

    if (signOutError) {
      setError(signOutError.message)
      return
    }

    navigate('/auth', { replace: true })
  }

  const isGuest = user?.is_anonymous
  const provider = user?.app_metadata?.provider

  const initials = username
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'B'

  if (loading) {
    return (
      <main className="profile-loading">
        <div className="profile-loader" />
        <p>Preparing your BAYYAN profile...</p>
      </main>
    )
  }

  return (
    <main className="profile-page">
      <header className="profile-topbar">
        <button
          className="profile-brand"
          onClick={() => navigate('/')}
        >
          <span className="profile-brand-logo">B</span>
          BAYYAN
        </button>

        <button
          className="profile-signout"
          onClick={handleSignOut}
        >
          <span>↗</span> Sign out
        </button>
      </header>

      <div className="profile-container">
        <section className="profile-welcome">
          <div>
            <span className="profile-eyebrow">YOUR PERSONAL SPACE</span>
            <h1>Let's build your profile ✨</h1>
            <p>
              Make BAYYAN yours. Your language journey starts here.
            </p>
          </div>

          <div className="profile-welcome-art">🌍</div>
        </section>

        <section className="profile-main-card">
          <div className="profile-card-heading">
            <div>
              <h2>My Profile</h2>
              <p>Manage your personal information.</p>
            </div>

            <span className="profile-edit-icon">✎</span>
          </div>

          <div className="profile-avatar-section">
            <div className="profile-avatar">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Profile avatar"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              ) : null}

              <span>{initials}</span>
            </div>

            <div>
              <h3>{username || 'BAYYAN Student'}</h3>

              <p>
                {isGuest
                  ? 'Guest learner'
                  : provider === 'google'
                    ? 'Google account'
                    : 'BAYYAN learner'}
              </p>
            </div>
          </div>

          <form onSubmit={saveProfile} className="profile-form">
            <div className="profile-field">
              <label htmlFor="profile-username">Username</label>

              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your username"
                maxLength={30}
                required
              />

              <small>This name will appear on your profile.</small>
            </div>

            <div className="profile-field">
              <label htmlFor="profile-email">Email address</label>

              <input
                id="profile-email"
                type="email"
                value={user?.email || ''}
                placeholder={isGuest ? 'Guest account' : 'No email'}
                readOnly
              />

              {isGuest && (
                <small>
                  You are using a guest account. Connect Google to keep
                  your account accessible across devices.
                </small>
              )}
            </div>

            <div className="profile-field">
              <label htmlFor="profile-avatar">
                Avatar image URL (optional)
              </label>

              <input
                id="profile-avatar"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.png"
              />
            </div>

            {error && (
              <div className="profile-message profile-error">
                {error}
              </div>
            )}

            {success && (
              <div className="profile-message profile-success">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save profile ✓'}
            </button>
          </form>
        </section>

        <section className="profile-stats">
          <div className="profile-stat-card">
            <span>⭐</span>
            <div>
              <strong>{xp.toLocaleString()} XP</strong>
              <small>Total experience</small>
            </div>
          </div>

          <div className="profile-stat-card">
            <span>🔥</span>
            <div>
              <strong>{streak} days</strong>
              <small>Learning streak</small>

              {longestStreak > 0 && (
                <small>Best: {longestStreak} days</small>
              )}
            </div>
          </div>

          <div className="profile-stat-card">
            <span>📚</span>
            <div>
              <strong>{lessons} lessons</strong>
              <small>Completed lessons</small>
            </div>
          </div>
        </section>

        <section className="profile-next-card">
          <div className="profile-next-icon">🚀</div>

          <div>
            <h2>Ready to start learning?</h2>
            <p>
              Choose your language and build your learning journey.
            </p>
          </div>

          <button onClick={() => navigate('/')}>
            Choose a language →
          </button>
        </section>

        <p className="profile-bottom">
          Made for curious minds. Made with BAYYAN 💚
        </p>
      </div>
    </main>
  )
}
