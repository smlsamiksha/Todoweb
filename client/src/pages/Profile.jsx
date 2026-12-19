import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../components/Toast'
import { changePassword, updateProfile } from '../services/userService'

const EMAIL_RE = /^\S+@\S+\.\S+$/

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { showToast } = useToast()

  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' })
  const [profileErrors, setProfileErrors] = useState({})
  const [profileError, setProfileError] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)

  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [passwordError, setPasswordError] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)

  function handleProfileChange(event) {
    const { name, value } = event.target
    setProfile((prev) => ({ ...prev, [name]: value }))
    setProfileErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handlePasswordChange(event) {
    const { name, value } = event.target
    setPasswords((prev) => ({ ...prev, [name]: value }))
    setPasswordErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleProfileSubmit(event) {
    event.preventDefault()
    setProfileError('')
    const errors = {}
    if (!profile.name.trim()) errors.name = 'Full name is required.'
    else if (profile.name.trim().length < 2) errors.name = 'Name must be at least 2 characters.'
    else if (profile.name.trim().length > 60) errors.name = 'Name must be 60 characters or fewer.'
    if (!profile.email.trim()) errors.email = 'Email is required.'
    else if (!EMAIL_RE.test(profile.email.trim())) errors.email = 'Enter a valid email address.'
    setProfileErrors(errors)
    if (Object.keys(errors).length > 0) return

    setProfileBusy(true)
    try {
      const data = await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim().toLowerCase(),
      })
      updateUser(data)
      setProfile({ name: data.name, email: data.email })
      showToast('Profile updated.')
    } catch (error) {
      setProfileError(error.message)
    } finally {
      setProfileBusy(false)
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    setPasswordError('')
    const errors = {}
    if (!passwords.currentPassword) errors.currentPassword = 'Current password is required.'
    if (!passwords.newPassword) errors.newPassword = 'New password is required.'
    else if (passwords.newPassword.length < 6) errors.newPassword = 'New password must be at least 6 characters.'
    else if (passwords.newPassword.length > 72) errors.newPassword = 'New password must be 72 characters or fewer.'
    if (!passwords.confirmPassword) errors.confirmPassword = 'Please confirm the new password.'
    else if (passwords.confirmPassword !== passwords.newPassword) errors.confirmPassword = 'Passwords do not match.'
    else if (passwords.newPassword === passwords.currentPassword) errors.newPassword = 'New password must differ from the current password.'
    setPasswordErrors(errors)
    if (Object.keys(errors).length > 0) return

    setPasswordBusy(true)
    try {
      await changePassword(passwords)
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      showToast('Password changed.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordBusy(false)
    }
  }

  return (
    <div className="page profile-page">
      <section className="profile-card">
        <div className="profile-header">
          <span className="avatar avatar-lg">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
          <div>
            <h2>{user?.name}</h2>
            <p>{user?.email}</p>
          </div>
        </div>

        <h3 className="card-title">Profile information</h3>
        <p className="card-hint">Update your name and email address.</p>

        <form onSubmit={handleProfileSubmit} noValidate>
          {profileError && <div className="alert alert-error">{profileError}</div>}

          <div className="field">
            <label htmlFor="profile-name">Full name</label>
            <input
              id="profile-name"
              name="name"
              type="text"
              value={profile.name}
              onChange={handleProfileChange}
            />
            {profileErrors.name && <span className="field-error">{profileErrors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="profile-email">Email</label>
            <input
              id="profile-email"
              name="email"
              type="email"
              value={profile.email}
              onChange={handleProfileChange}
            />
            {profileErrors.email && <span className="field-error">{profileErrors.email}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={profileBusy}>
            {profileBusy ? 'Saving…' : 'Save Changes'}
          </button>
        </form>
      </section>

      <section className="profile-card">
        <h3 className="card-title">Change password</h3>
        <p className="card-hint">Enter your current password to set a new one.</p>

        <form onSubmit={handlePasswordSubmit} noValidate>
          {passwordError && <div className="alert alert-error">{passwordError}</div>}

          <div className="field">
            <label htmlFor="current-password">Current password</label>
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
            />
            {passwordErrors.currentPassword && (
              <span className="field-error">{passwordErrors.currentPassword}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              placeholder="At least 6 characters"
            />
            {passwordErrors.newPassword && (
              <span className="field-error">{passwordErrors.newPassword}</span>
            )}
          </div>

          <div className="field">
            <label htmlFor="confirm-new-password">Confirm new password</label>
            <input
              id="confirm-new-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
            />
            {passwordErrors.confirmPassword && (
              <span className="field-error">{passwordErrors.confirmPassword}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primary" disabled={passwordBusy}>
            {passwordBusy ? 'Updating…' : 'Change Password'}
          </button>
        </form>
      </section>
      <p className="attribution">Developed by Samiksha</p>
    </div>
  )
}
