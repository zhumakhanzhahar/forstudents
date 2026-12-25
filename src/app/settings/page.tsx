// @ts-nocheck
'use client'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useLang } from '@/lib/LanguageContext'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import AppNav from '@/components/AppNav'

export default function SettingsPage() {
  const { t, theme, isDark, toggleDark } = useLang()
  const s = t.settings
  const c = theme
  const router = useRouter()
  const supabase = createClient()
  const avatarInputRef = useRef(null)

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameSaved, setNameSaved] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [avatarUploading, setAvatarUploading] = useState(false)
  const [avatarMsg, setAvatarMsg] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPass, setChangingPass] = useState(false)
  const [passMsg, setPassMsg] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [changingEmail, setChangingEmail] = useState(false)
  const [emailMsg, setEmailMsg] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [loginHistory, setLoginHistory] = useState([])
  const [activeSection, setActiveSection] = useState('profile')

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth'); return }
      setUser(user)
      const { data: prof } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (prof) {
        setName(prof.full_name || user.user_metadata?.full_name || '')
        setAvatarUrl(prof.avatar_url || '')
      }
      const entry = { date: new Date().toISOString(), ua: navigator.userAgent.slice(0, 80) }
      try {
        const stored = localStorage.getItem('login-history')
        const arr = stored ? JSON.parse(stored) : []
        const updated = [entry, ...arr.filter((e) => e.date !== entry.date)].slice(0, 5)
        localStorage.setItem('login-history', JSON.stringify(updated))
        setLoginHistory(updated)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const uploadAvatar = async (file) => {
    if (!file || !user) return
    setAvatarUploading(true)
    setAvatarMsg('')
    const ext = file.name.split('.').pop()
    const path = `${user.id}/${Date.now()}.${ext}`
    const { error: uploadErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true })
    if (uploadErr) { setAvatarMsg(s.security.errPrefix + uploadErr.message); setAvatarUploading(false); return }
    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
    await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id)
    setAvatarUrl(publicUrl)
    setAvatarMsg(s.avatar.success)
    setTimeout(() => setAvatarMsg(''), 2500)
    setAvatarUploading(false)
  }

  const saveName = async () => {
    if (!name.trim()) return
    setSavingName(true)
    await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id)
    await supabase.auth.updateUser({ data: { full_name: name.trim() } })
    setSavingName(false)
    setNameSaved(true)
    setTimeout(() => setNameSaved(false), 2000)
  }

  const changePassword = async () => {
    setPassMsg('')
    if (newPassword.length < 6) { setPassMsg(t.auth.errShortPass); return }
    if (newPassword !== confirmPassword) { setPassMsg(s.security.passMismatch); return }
    setChangingPass(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) setPassMsg(s.security.errPrefix + error.message)
    else { setPassMsg(s.security.passChanged); setNewPassword(''); setConfirmPassword('') }
    setChangingPass(false)
  }

  const changeEmail = async () => {
    setEmailMsg('')
    if (!newEmail.includes('@')) { setEmailMsg(t.auth.errFillAll); return }
    setChangingEmail(true)
    const { error } = await supabase.auth.updateUser({ email: newEmail })
    if (error) setEmailMsg(s.security.errPrefix + error.message)
    else setEmailMsg(s.emailChange.hint + ' ✓')
    setChangingEmail(false)
  }

  const signOutAll = async () => {
    await supabase.auth.signOut({ scope: 'global' })
    router.push('/auth')
  }

  const exportData = async () => {
    setExporting(true)
    const res = await fetch('/api/account/export')
    if (res.ok) {
      const data = await res.json()
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a'); a.href = url; a.download = 'my-forstudents-data.json'
      a.click(); URL.revokeObjectURL(url)
    }
    setExporting(false)
  }

  const deleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return
    setDeleting(true)
    const res = await fetch('/api/account/delete', { method: 'DELETE' })
    if (res.ok) { await supabase.auth.signOut(); router.push('/') }
    setDeleting(false)
  }

  if (loading) return (
    <main style={{ background: c.bg, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ color: c.textMuted, fontSize: 14 }}>...</span>
    </main>
  )

  const inputStyle = {
    width: '100%', padding: '12px 14px', borderRadius: 10, border: `1.5px solid ${c.border}`,
    background: c.inputBg, color: c.text, fontSize: 14, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box',
    transition: 'border-color 0.15s',
  }
  const labelStyle = { display: 'block', fontSize: 12, fontWeight: 700, color: c.textMuted, marginBottom: 7, letterSpacing: '0.04em', textTransform: 'uppercase' as const }
  const cardStyle = { background: c.card, border: `1px solid ${c.border}`, borderRadius: 16, padding: '24px 28px', marginBottom: 16, boxShadow: `0 1px 4px ${c.shadow}` }
  const cardCls = 'settings-card'
  const btnPrimary = { padding: '11px 22px', borderRadius: 10, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', color: '#fff', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, boxShadow: '0 3px 10px rgba(99,102,241,0.25)' }

  return (
    <main style={{ fontFamily: "'Segoe UI', Arial, sans-serif", background: c.bg, color: c.text, minHeight: '100vh' }}>
      <style>{`
        @media (max-width: 600px) {
          .settings-tabs { width: 100% !important; }
          .settings-tabs button { flex: 1 !important; font-size: 12px !important; padding: 7px 8px !important; }
          .settings-card { padding: 16px !important; }
          .settings-name-row { flex-direction: column !important; }
          .settings-name-row input, .settings-name-row button { width: 100% !important; }
          .settings-delete-row { flex-direction: column !important; }
          .settings-delete-row input { width: 100% !important; }
          .settings-avatar-row { flex-direction: column !important; align-items: flex-start !important; }
        }
      `}</style>
      <AppNav />

      <div style={{ maxWidth: 700, margin: '0 auto', padding: '2.5rem 1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{ width: 44, height: 44, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ color: '#fff', fontSize: 20 }}>⚙️</span>
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 900, color: c.text, margin: 0 }}>{s.title}</h1>
            <p style={{ fontSize: 14, color: c.textMuted, margin: 0 }}>{user?.email}</p>
          </div>
        </div>

        <div className="settings-tabs" style={{ display: 'flex', gap: 4, marginBottom: 24, background: c.toggleBg, borderRadius: 10, padding: 4, width: 'fit-content' }}>
          {(['profile', 'security', 'data']).map(tab => (
            <button key={tab} onClick={() => setActiveSection(tab)} style={{
              padding: '7px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              background: activeSection === tab ? c.card : 'transparent',
              color: activeSection === tab ? c.primary : c.textMuted,
              boxShadow: activeSection === tab ? `0 1px 4px ${c.shadow}` : 'none',
            }}>{s.tabs[tab]}</button>
          ))}
        </div>

        {activeSection === 'profile' && (
          <div>
            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 18px' }}>{s.avatar.title}</h2>
              <div className="settings-avatar-row" style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: c.toggleBg, border: `2px solid ${c.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {avatarUrl
                    ? <img src={avatarUrl} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <span style={{ fontSize: 32, color: c.textLight }}>👤</span>
                  }
                </div>
                <div>
                  <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }}
                    onChange={e => { const f = e.target.files?.[0]; if (f) uploadAvatar(f) }} />
                  <button onClick={() => avatarInputRef.current?.click()} disabled={avatarUploading}
                    style={{ ...btnPrimary, marginBottom: 6 }}>
                    {avatarUploading ? s.avatar.uploading : s.avatar.upload}
                  </button>
                  {avatarMsg && <p style={{ fontSize: 13, color: avatarMsg.startsWith('✓') ? c.success : c.danger, margin: 0 }}>{avatarMsg}</p>}
                  <p style={{ fontSize: 12, color: c.textLight, margin: '4px 0 0' }}>{s.avatar.hint}</p>
                </div>
              </div>
            </div>

            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 18px' }}>{s.name.title}</h2>
              <div style={{ marginBottom: 16 }}>
                <label style={labelStyle}>{s.name.label}</label>
                <div className="settings-name-row" style={{ display: 'flex', gap: 10 }}>
                  <input value={name} onChange={e => setName(e.target.value)} placeholder={s.name.placeholder} style={{ ...inputStyle, flex: 1 }} />
                  <button onClick={saveName} disabled={savingName} style={{ ...btnPrimary, whiteSpace: 'nowrap' }}>
                    {savingName ? s.name.saving : nameSaved ? s.name.saved : s.name.save}
                  </button>
                </div>
              </div>
              <div>
                <label style={labelStyle}>{s.name.emailLabel}</label>
                <input value={user?.email || ''} disabled style={{ ...inputStyle, opacity: 0.5, cursor: 'default' }} />
              </div>
            </div>

            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 18px' }}>{s.emailChange.title}</h2>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{s.emailChange.label}</label>
                <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder={s.emailChange.placeholder} style={inputStyle} />
              </div>
              {emailMsg && <div style={{ fontSize: 13, color: emailMsg.includes('✓') ? c.success : c.danger, marginBottom: 12 }}>{emailMsg}</div>}
              <button onClick={changeEmail} disabled={changingEmail} style={btnPrimary}>
                {changingEmail ? s.emailChange.sending : s.emailChange.btn}
              </button>
              <p style={{ fontSize: 12, color: c.textLight, marginTop: 8 }}>{s.emailChange.hint}</p>
            </div>
          </div>
        )}

        {activeSection === 'security' && (
          <div>
            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 18px' }}>{s.security.passTitle}</h2>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{s.security.newPass}</label>
                <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder={s.security.newPassPlaceholder} style={inputStyle} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={labelStyle}>{s.security.confirmPass}</label>
                <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder={s.security.confirmPlaceholder} style={inputStyle} />
              </div>
              {passMsg && <div style={{ fontSize: 13, color: passMsg.includes('✓') ? c.success : c.danger, marginBottom: 12 }}>{passMsg}</div>}
              <button onClick={changePassword} disabled={changingPass} style={btnPrimary}>
                {changingPass ? '...' : s.security.changeBtn}
              </button>
            </div>

            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 8px' }}>{s.security.historyTitle}</h2>
              <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{s.security.historyHint}</p>
              {loginHistory.length === 0 ? (
                <p style={{ fontSize: 13, color: c.textLight }}>{s.security.historyEmpty}</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {loginHistory.map((entry, i) => (
                    <div key={i} style={{ padding: '10px 12px', background: c.toggleBg, borderRadius: 8 }}>
                      <div style={{ fontSize: 12, color: c.text, fontWeight: 600 }}>{new Date(entry.date).toLocaleString()}</div>
                      <div style={{ fontSize: 11, color: c.textLight, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.ua}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 8px' }}>{s.security.signOutTitle}</h2>
              <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{s.security.signOutHint}</p>
              <button onClick={signOutAll} style={{ padding: '11px 20px', borderRadius: 9, background: c.dangerLight, color: c.danger, border: `1px solid ${c.danger}`, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14 }}>
                {s.security.signOutBtn}
              </button>
            </div>
          </div>
        )}

        {activeSection === 'data' && (
          <div>
            <div className={cardCls} style={cardStyle}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.text, margin: '0 0 8px' }}>{s.data.exportTitle}</h2>
              <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{s.data.exportHint}</p>
              <button onClick={exportData} disabled={exporting} style={{ padding: '11px 20px', borderRadius: 9, background: c.card, color: c.text, border: `1px solid ${c.border}`, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14 }}>
                {exporting ? s.data.exporting : s.data.exportBtn}
              </button>
            </div>

            <div className={cardCls} style={{ ...cardStyle, border: `1px solid ${c.danger}` }}>
              <h2 style={{ fontSize: 15, fontWeight: 800, color: c.danger, margin: '0 0 8px' }}>{s.data.deleteTitle}</h2>
              <p style={{ fontSize: 13, color: c.textMuted, margin: '0 0 16px' }}>{s.data.deleteHint}</p>
              {!showDeleteConfirm ? (
                <button onClick={() => setShowDeleteConfirm(true)} style={{ padding: '11px 20px', borderRadius: 9, background: c.dangerLight, color: c.danger, border: `1px solid ${c.danger}`, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 14 }}>
                  {s.data.deleteBtn}
                </button>
              ) : (
                <div>
                  <p style={{ fontSize: 13, color: c.text, marginBottom: 10 }}>{s.data.deleteConfirmLabel}</p>
                  <div className="settings-delete-row" style={{ display: 'flex', gap: 10 }}>
                    <input value={deleteConfirmText} onChange={e => setDeleteConfirmText(e.target.value)} placeholder="DELETE" style={{ ...inputStyle, flex: 1 }} />
                    <button onClick={deleteAccount} disabled={deleting || deleteConfirmText !== 'DELETE'} style={{ padding: '11px 20px', borderRadius: 9, background: deleteConfirmText === 'DELETE' ? c.danger : c.dangerLight, color: '#fff', border: 'none', cursor: deleteConfirmText === 'DELETE' ? 'pointer' : 'not-allowed', fontFamily: 'inherit', fontWeight: 700, fontSize: 14, opacity: deleteConfirmText !== 'DELETE' ? 0.5 : 1 }}>
                      {deleting ? '...' : s.data.deleteConfirmBtn}
                    </button>
                    <button onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText('') }} style={{ padding: '11px 14px', borderRadius: 9, background: c.card, color: c.textMuted, border: `1px solid ${c.border}`, cursor: 'pointer', fontFamily: 'inherit' }}>
                      {s.data.cancelBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
