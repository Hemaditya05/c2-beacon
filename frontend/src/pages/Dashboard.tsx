/**
 * C2 Phantom | 2026
 * Dashboard — Beacon list with live status
 */

import { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useWebSocket } from '@/hooks/useWebSocket'

interface Beacon {
  id: string
  hostname: string
  os: string
  username: string
  pid: number
  internal_ip: string
  arch: string
  first_seen: string
  last_seen: string
  active: boolean
}

export default function Dashboard() {
  const [beacons, setBeacons] = useState<Beacon[]>([])
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const handleMessage = useCallback((data: unknown) => {
    const msg = data as { event: string; [key: string]: unknown }

    if (msg.event === 'beacon_list') {
      setBeacons((msg.beacons as Beacon[]).map((b) => ({ ...b, active: true })))
    }

    if (msg.event === 'beacon_registered') {
      const b = msg.beacon as Beacon
      setBeacons((prev) => {
        const exists = prev.find((x) => x.id === b.id)
        if (exists) return prev.map((x) => (x.id === b.id ? { ...x, ...b, active: true } : x))
        return [{ ...b, active: true }, ...prev]
      })
      toast.success(`Beacon connected: ${b.hostname}`)
    }

    if (msg.event === 'beacon_disconnected') {
      const id = msg.beacon_id as string
      setBeacons((prev) => prev.map((b) => (b.id === id ? { ...b, active: false } : b)))
      toast.error('Beacon disconnected')
    }
  }, [])

  const { connected } = useWebSocket(handleMessage)

  const filtered = beacons.filter((b) => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      b.hostname.toLowerCase().includes(q) ||
      b.os.toLowerCase().includes(q) ||
      b.internal_ip.includes(q) ||
      b.username.toLowerCase().includes(q)
    )
  })

  const activeCount = beacons.filter((b) => b.active).length

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>C2 Phantom</h1>
          <p className="subtitle">
            {activeCount} active / {beacons.length} total beacons
            {' · '}
            <span style={{ color: connected ? 'var(--status-online)' : 'var(--status-offline)' }}>
              {connected ? '● connected' : '○ disconnected'}
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-2">
        <input
          type="text"
          placeholder="Search beacons by hostname, IP, or OS..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            flex: 1,
            padding: '0.6rem 1rem',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius)',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.85rem',
            outline: 'none',
          }}
        />
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>No beacons found</p>
          <p style={{ fontSize: '0.85rem' }}>
            Start a beacon with: <code style={{ color: 'var(--accent)' }}>python app/main.py</code>
          </p>
        </div>
      ) : (
        <div className="beacon-grid">
          {filtered.map((beacon) => (
            <div
              key={beacon.id}
              className="card beacon-card"
              onClick={() => navigate(`/session/${beacon.id}`)}
            >
              <div className="card-header">
                <div className="flex items-center gap-1">
                  <span className={`status-dot ${beacon.active ? 'online' : 'offline'}`} />
                  <span className="card-title">{beacon.hostname}</span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {beacon.os}
                </span>
              </div>

              <p className="beacon-id">{beacon.id}</p>

              <div className="beacon-meta">
                <div>User: <span>{beacon.username}</span></div>
                <div>IP: <span>{beacon.internal_ip}</span></div>
                <div>Arch: <span>{beacon.arch}</span></div>
                <div>PID: <span>{beacon.pid}</span></div>
              </div>

              <p className="mt-1" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Last seen: {new Date(beacon.last_seen).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
