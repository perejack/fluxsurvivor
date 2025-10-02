import React, { useState } from 'react'

type ApiResponse = {
  success?: string
  massage?: string
  transaction_request_id?: string
  error?: string
}

export default function App() {
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState('')
  const [reference, setReference] = useState(() => `REF_${Date.now()}`)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ApiResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      // Basic client-side validation
      if (!/^254\d{9}$/.test(phone)) {
        throw new Error('Phone must be in format 2547XXXXXXXX')
      }
      const amt = Number(amount)
      if (!Number.isFinite(amt) || amt <= 0) throw new Error('Amount must be a positive number')

      const res = await fetch('/api/initiate-stk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ msisdn: phone, amount: amt, reference })
      })
      const data: ApiResponse = await res.json()
      if (!res.ok) throw new Error((data as any)?.message || data?.error || 'Failed to initiate payment')
      setResult(data)
    } catch (err: any) {
      setError(err.message || 'Unexpected error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 520, margin: '40px auto', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <h1>PesaFlux STK Push</h1>
      <p>Enter phone and amount. On Pay, an STK prompt will appear on the phone to enter M-Pesa PIN.</p>

      <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
        <label>
          <div>Phone (format 2547XXXXXXXX)</div>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="2547XXXXXXXX" required style={{ width: '100%', padding: 10 }} />
        </label>
        <label>
          <div>Amount (KES)</div>
          <input value={amount} onChange={e => setAmount(e.target.value)} type="number" min={1} step={1} placeholder="100" required style={{ width: '100%', padding: 10 }} />
        </label>
        <label>
          <div>Reference</div>
          <input value={reference} onChange={e => setReference(e.target.value)} placeholder="ORDER_12345" style={{ width: '100%', padding: 10 }} />
        </label>
        <button type="submit" disabled={loading} style={{ padding: '12px 16px', background: '#2e7d32', color: 'white', border: 0, cursor: 'pointer' }}>
          {loading ? 'Initiating...' : 'Pay'}
        </button>
      </form>

      {error && (
        <div style={{ marginTop: 16, color: '#c62828' }}>Error: {error}</div>
      )}

      {result && (
        <div style={{ marginTop: 16, background: '#f6f8fa', padding: 12, borderRadius: 6 }}>
          <div><strong>Response:</strong></div>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(result, null, 2)}</pre>
          {result.transaction_request_id && (
            <small>Use this ID to check status later.</small>
          )}
        </div>
      )}

      <section style={{ marginTop: 32 }}>
        <h3>How it works</h3>
        <ol>
          <li>Click Pay to initiate STK via Netlify Function.</li>
          <li>You receive an M-Pesa prompt; enter your PIN to complete.</li>
          <li>PesaFlux posts a webhook to our backend when done.</li>
        </ol>
      </section>
    </div>
  )
}
