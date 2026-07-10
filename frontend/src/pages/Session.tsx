/**
 * C2 Phantom | 2026
 * Session — Terminal-style interface for a single beacon
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useWebSocket } from '@/hooks/useWebSocket'

const ALL_COMMANDS = [
  'shell', 'sysinfo', 'sleep',
]

// const ALL_COMMANDS = [
//   'shell', 'sysinfo', 'proclist', 'upload', 'download',
//   'screenshot', 'persist', 'sleep',
// ]


interface OutputLine {
  type: 'cmd' | 'result' | 'error' | 'info'
  text: string
}

export default function Session() {
  const { beaconId } = useParams<{ beaconId: string }>()
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<OutputLine[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (outputRef.current) outputRef.current.scrollTop = outputRef.current.scrollHeight
  }, [output])

  useEffect(() => { inputRef.current?.focus() }, [])

  // Load previous results on mount
  useEffect(() => {
    fetch(`/api/beacons/${beaconId}/results`)
      .then((r) => r.json())
      .then((tasks: Array<{ command: string; args: string | null; output: string | null; error: string | null }>) => {
        const lines: OutputLine[] = []
        for (const t of tasks.reverse()) {
          lines.push({ type: 'cmd', text: `${t.command}${t.args ? ' ' + t.args : ''}` })
          if (t.output) lines.push({ type: 'result', text: t.output })
          if (t.error) lines.push({ type: 'error', text: t.error })
        }
        setOutput(lines)
      })
      .catch(() => {})
  }, [beaconId])

  const handleMessage = useCallback((data: unknown) => {
    const msg = data as { event: string; task_id?: string; output?: string; error?: string; beacon_id?: string }

    if (msg.event === 'task_result' && msg.beacon_id === beaconId) {
      if (msg.output) setOutput((prev) => [...prev, { type: 'result', text: msg.output! }])
      if (msg.error) setOutput((prev) => [...prev, { type: 'error', text: msg.error! }])
    }
  }, [beaconId])

  const { connected } = useWebSocket(handleMessage)

  const submitCommand = async (cmd: string) => {
    if (!cmd.trim()) return

    const parts = cmd.trim().split(/\s+/)
    const command = parts[0]
    const args = parts.slice(1).join(' ') || undefined

    if (!ALL_COMMANDS.includes(command)) {
      setOutput((prev) => [
        ...prev,
        { type: 'cmd', text: cmd },
        { type: 'error', text: `Unknown command: ${command}. Available: ${ALL_COMMANDS.join(', ')}` },
      ])
      return
    }

    setOutput((prev) => [...prev, { type: 'cmd', text: cmd }])
    setHistory((prev) => [cmd, ...prev])
    setHistoryIdx(-1)
    setInput('')

    // Submit via REST
    await fetch(`/api/beacons/${beaconId}/task`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command, args }),
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      submitCommand(input)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (history.length > 0) {
        const newIdx = Math.min(historyIdx + 1, history.length - 1)
        setHistoryIdx(newIdx)
        setInput(history[newIdx])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIdx > 0) {
        const newIdx = historyIdx - 1
        setHistoryIdx(newIdx)
        setInput(history[newIdx])
      } else {
        setHistoryIdx(-1)
        setInput('')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const matches = ALL_COMMANDS.filter((c) => c.startsWith(input.toLowerCase()))
      if (matches.length === 1) {
        setInput(matches[0] + ' ')
      } else if (matches.length > 1) {
        setOutput((prev) => [...prev, { type: 'info', text: `Completions: ${matches.join(', ')}` }])
      }
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Session</h1>
          <p className="subtitle">
            <span className={`status-dot ${connected ? 'online' : 'offline'}`} style={{ marginRight: '0.4rem' }} />
            {beaconId?.substring(0, 8)}...
          </p>
        </div>
        <nav className="nav-links">
          <Link to="/">← Dashboard</Link>
        </nav>
      </div>

      {/* Terminal */}
      <div className="terminal">
        <div className="terminal-header">
          <div className="dots">
            <span /><span /><span />
          </div>
          {/*<span>phantom@{beaconId?.substring(0, 8)} — 8 commands available</span>*/}
          <span>phantom@{beaconId?.substring(0, 8)} — 3 commands available</span>
        </div>

        <div className="terminal-output" ref={outputRef}>
          {output.map((line, i) => (
            <div key={i} className={`${line.type}-line`}>
              {line.text}
            </div>
          ))}
        </div>

        <div className="terminal-input">
          <span className="prompt">phantom&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command... (Tab for autocomplete)"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </div>

      {/* Command reference */}
      <div className="card mt-2" style={{ padding: '1rem' }}>
        <p className="card-title" style={{ marginBottom: '0.5rem' }}>Available Commands</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.3rem', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}>
          {ALL_COMMANDS.map((cmd) => (
            <span key={cmd} style={{ color: 'var(--accent)', cursor: 'pointer' }} onClick={() => setInput(cmd + ' ')}>
              {cmd}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
