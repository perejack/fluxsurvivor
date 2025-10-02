import type { Handler } from '@netlify/functions'

const PFLUX_STK_URL = process.env.PFLUX_STK_URL || 'https://api.pesaflux.co.ke/v1/initiatestk'
// Defaults hardcoded for testing as requested; override with env vars in production
const PFLUX_API_KEY = process.env.PFLUX_API_KEY || 'PSFYxLBoRV9'
const PFLUX_ACCOUNT_EMAIL = process.env.PFLUX_ACCOUNT_EMAIL || 'frankyfreaky103@gmail.com'

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return cors(200, {})
  }
  if (event.httpMethod !== 'POST') return cors(405, { error: 'Method Not Allowed' })
  try {
    if (!PFLUX_STK_URL || !PFLUX_API_KEY || !PFLUX_ACCOUNT_EMAIL) {
      return cors(500, { error: 'Missing server env: PFLUX_STK_URL, PFLUX_API_KEY, PFLUX_ACCOUNT_EMAIL' })
    }
    const body = JSON.parse(event.body || '{}') as { msisdn?: string; amount?: number; reference?: string }
    const { msisdn, amount, reference } = body

    if (!msisdn || !/^254\d{9}$/.test(msisdn)) return cors(400, { error: 'Invalid msisdn. Use 2547XXXXXXXX' })
    if (!amount || amount <= 0) return cors(400, { error: 'Invalid amount' })

    const payload = {
      api_key: PFLUX_API_KEY,
      email: PFLUX_ACCOUNT_EMAIL,
      amount: String(amount),
      msisdn,
      reference: reference || `REF_${Date.now()}`,
    }

    const resp = await fetch(PFLUX_STK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const data = await resp.json().catch(() => ({}))
    if (!resp.ok) {
      const msg = (data && (data.message || data.massage)) || 'Failed to initiate'
      return cors(resp.status, { error: msg, details: data })
    }

    return cors(200, data)
  } catch (err: any) {
    return cors(500, { error: err.message || 'Server error' })
  }
}

function cors(statusCode: number, body: any) {
  return {
    statusCode,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  }
}
