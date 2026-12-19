import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Topbar({ title, onMenuClick }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function handleLogout() {
    if (busy) return
    setBusy(true)
    try {
      await logout()
      navigate('/login')
    } finally {
      setBusy(false)
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-btn menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          ☰
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-right">
        <span className="topbar-user">{user?.name}</span>
        <span className="avatar" title={user?.email}>
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleLogout}
          disabled={busy}
        >
          {busy ? 'Logging out…' : 'Logout'}
        </button>
      </div>
    </header>
  )
}
