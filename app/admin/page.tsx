'use client'

import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, Phone, Mail, MapPin, Calendar, Package, LogOut } from 'lucide-react'

interface Booking {
  id: string
  created_at: string
  customer_name: string
  phone: string
  email: string
  service: string
  pickup_date: string
  pickup_time: string
  address: string
  zip_code: string
  notes: string
  status: string
}

const STATUS_COLOR: Record<string, { bg: string; color: string }> = {
  pending:   { bg: '#fef3c7', color: '#92400e' },
  confirmed: { bg: '#dbeafe', color: '#1e40af' },
  picked_up: { bg: '#e0e7ff', color: '#3730a3' },
  cleaning:  { bg: '#ede9fe', color: '#5b21b6' },
  ready:     { bg: '#d1fae5', color: '#065f46' },
  delivered: { bg: '#dcfce7', color: '#166534' },
  cancelled: { bg: '#fee2e2', color: '#991b1b' },
}

export default function AdminPage() {
  const [authed, setAuthed]     = useState(false)
  const [secret, setSecret]     = useState('')
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading]   = useState(false)
  const [filter, setFilter]     = useState('all')
  const [search, setSearch]     = useState('')

  const fetchBookings = useCallback(async (s: string) => {
    setLoading(true)
    try {
      const res = await fetch('/api/bookings', {
        headers: { 'x-admin-secret': s },
      })
      if (!res.ok) throw new Error('unauthorized')
      const data = await res.json()
      setBookings(data.bookings || [])
      setAuthed(true)
      localStorage.setItem('admin_secret', s)
    } catch {
      alert('Wrong password. Try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Auto-login if secret saved
  useEffect(() => {
    const saved = localStorage.getItem('admin_secret')
    if (saved) fetchBookings(saved)
  }, [fetchBookings])

  const filtered = bookings.filter(b => {
    const matchFilter = filter === 'all' || b.status === filter
    const matchSearch = !search ||
      b.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      b.phone.includes(search) ||
      b.email.toLowerCase().includes(search.toLowerCase()) ||
      b.zip_code?.includes(search)
    return matchFilter && matchSearch
  })

  const counts = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const updateStatus = async (id: string, status: string) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b))
    // You can add a PATCH API route to persist this change
  }

  if (!authed) {
    return (
      <div style={{ minHeight: '100vh', background: '#F5F7FA', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: '2.5rem', width: '100%', maxWidth: 380, boxShadow: '0 8px 32px rgba(30,42,74,0.12)' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg,#2F6FDB,#C2187A)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#fff', fontWeight: 800, fontSize: 22, fontFamily: 'Playfair Display, serif' }}>T</div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.4rem', color: '#1E2A4A', margin: '0 0 4px' }}>Admin Panel</h1>
            <p style={{ color: '#9ca3af', fontSize: 13, margin: 0 }}>Top Hat Cleaners</p>
          </div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#1E2A4A', marginBottom: 6 }}>Admin Password</label>
          <input
            type="password"
            value={secret}
            onChange={e => setSecret(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchBookings(secret)}
            placeholder="Enter your admin password"
            style={{ width: '100%', padding: '12px 14px', border: '1.5px solid rgba(30,42,74,0.18)', borderRadius: 9, fontSize: 14, color: '#1E2A4A', fontFamily: 'DM Sans, sans-serif', outline: 'none', boxSizing: 'border-box', marginBottom: 12 }}
          />
          <button
            onClick={() => fetchBookings(secret)}
            disabled={loading}
            style={{ width: '100%', background: '#2F6FDB', color: '#fff', border: 'none', padding: '13px', borderRadius: 9, fontWeight: 700, fontSize: 15, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F5F7FA', fontFamily: 'DM Sans, sans-serif' }}>

      {/* TOP BAR */}
      <div style={{ background: '#1E2A4A', padding: '14px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#2F6FDB,#C2187A)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 16, fontFamily: 'Playfair Display, serif' }}>T</div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>Top Hat Cleaners — Admin</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>{bookings.length} total bookings</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => fetchBookings(localStorage.getItem('admin_secret') || '')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => { setAuthed(false); localStorage.removeItem('admin_secret') }} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.08)', border: 'none', color: 'rgba(255,255,255,0.7)', padding: '8px 14px', borderRadius: 8, cursor: 'pointer', fontSize: 13 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 20px' }}>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: 12, marginBottom: 24 }}>
          {[
            { label: 'Total', val: bookings.length, color: '#2F6FDB' },
            { label: 'Pending', val: counts.pending || 0, color: '#d97706' },
            { label: 'Confirmed', val: counts.confirmed || 0, color: '#2563eb' },
            { label: 'Delivered', val: counts.delivered || 0, color: '#16a34a' },
            { label: 'Cancelled', val: counts.cancelled || 0, color: '#dc2626' },
          ].map((s, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: 12, padding: '1rem 1.2rem', border: '1px solid rgba(30,42,74,0.07)', textAlign: 'center' }}>
              <div style={{ fontWeight: 800, fontSize: '1.8rem', fontFamily: 'Playfair Display, serif', color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* SEARCH + FILTER */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="text"
            placeholder="Search by name, phone, email or ZIP..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: '10px 14px', border: '1.5px solid rgba(30,42,74,0.15)', borderRadius: 9, fontSize: 13, color: '#1E2A4A', fontFamily: 'DM Sans, sans-serif', outline: 'none', background: '#fff' }}
          />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {['all', 'pending', 'confirmed', 'picked_up', 'cleaning', 'ready', 'delivered', 'cancelled'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{ padding: '8px 14px', borderRadius: 50, fontSize: 12, fontWeight: 600, cursor: 'pointer', border: 'none', background: filter === f ? '#2F6FDB' : '#fff', color: filter === f ? '#fff' : '#1E2A4A', transition: 'all 0.15s' }}
              >
                {f === 'all' ? 'All' : f.replace('_', ' ')}
                {f !== 'all' && counts[f] ? ` (${counts[f]})` : ''}
              </button>
            ))}
          </div>
        </div>

        {/* BOOKINGS LIST */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>Loading bookings...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', background: '#fff', borderRadius: 14, color: '#6b7280', border: '1px solid rgba(30,42,74,0.07)' }}>
            {search ? 'No bookings match your search.' : 'No bookings yet.'}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(b => {
              const sc = STATUS_COLOR[b.status] || STATUS_COLOR.pending
              return (
                <div key={b.id} style={{ background: '#fff', borderRadius: 12, padding: '1.2rem 1.4rem', border: '1px solid rgba(30,42,74,0.07)', boxShadow: '0 1px 6px rgba(30,42,74,0.05)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>

                    {/* Left */}
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
                        <span style={{ fontWeight: 700, fontSize: 15, color: '#1E2A4A' }}>{b.customer_name}</span>
                        <span style={{ padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600, background: sc.bg, color: sc.color }}>
                          {b.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 16px' }}>
                        <a href={`tel:${b.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#2F6FDB', textDecoration: 'none' }}>
                          <Phone size={12} />{b.phone}
                        </a>
                        <a href={`mailto:${b.email}`} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6b7280', textDecoration: 'none' }}>
                          <Mail size={12} />{b.email}
                        </a>
                        {b.zip_code && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#6b7280' }}>
                            <MapPin size={12} />ZIP: {b.zip_code}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle */}
                    <div style={{ minWidth: 180 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#1E2A4A', fontWeight: 500, marginBottom: 5 }}>
                        <Package size={13} style={{ color: '#2F6FDB' }} />
                        {b.service}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#6b7280', marginBottom: 4 }}>
                        <Calendar size={12} />
                        {b.pickup_date} · {b.pickup_time}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, fontSize: 12, color: '#6b7280' }}>
                        <MapPin size={12} style={{ marginTop: 2, minWidth: 12 }} />
                        {b.address}
                      </div>
                      {b.notes && (
                        <div style={{ marginTop: 6, fontSize: 12, color: '#9ca3af', fontStyle: 'italic' }}>
                          Note: {b.notes}
                        </div>
                      )}
                    </div>

                    {/* Right — status updater + date */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                      <div style={{ fontSize: 11, color: '#9ca3af' }}>
                        {new Date(b.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <select
                        value={b.status}
                        onChange={e => updateStatus(b.id, e.target.value)}
                        style={{ padding: '6px 10px', borderRadius: 7, border: '1.5px solid rgba(30,42,74,0.15)', fontSize: 12, color: '#1E2A4A', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer', outline: 'none', background: '#fff' }}
                      >
                        {['pending','confirmed','picked_up','cleaning','ready','delivered','cancelled'].map(s => (
                          <option key={s} value={s}>{s.replace('_', ' ')}</option>
                        ))}
                      </select>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <a href={`tel:${b.phone}`} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#2F6FDB', color: '#fff', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none' }}>
                          <Phone size={11} /> Call
                        </a>
                        <a href={`mailto:${b.email}`} style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px', background: '#F5F7FA', color: '#1E2A4A', borderRadius: 7, fontSize: 12, fontWeight: 600, textDecoration: 'none', border: '1px solid rgba(30,42,74,0.1)' }}>
                          <Mail size={11} /> Email
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
