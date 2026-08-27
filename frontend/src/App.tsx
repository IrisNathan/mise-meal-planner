import { useEffect, useState } from 'react'

type HealthStatus = 'loading' | 'ok' | 'error'

function App() {
  const [status, setStatus] = useState<HealthStatus>('loading')

  useEffect(() => {
    fetch('/health')
      .then((res) => {
        if (!res.ok) throw new Error('Non-2xx response')
        return res.json()
      })
      .then((data: { status: string }) => {
        setStatus(data.status === 'ok' ? 'ok' : 'error')
      })
      .catch(() => setStatus('error'))
  }, [])

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem' }}>
      <h1>Mise</h1>
      <p>
        Backend:{' '}
        {status === 'loading' && 'checking...'}
        {status === 'ok' && '✓ connected'}
        {status === 'error' && '✗ unreachable'}
      </p>
    </main>
  )
}

export default App
