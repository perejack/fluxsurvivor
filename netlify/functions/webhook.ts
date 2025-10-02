import type { Handler } from '@netlify/functions'

// Optional: set a secret to validate webhook requests, if PesaFlux supports it
const WEBHOOK_SECRET = process.env.PFLUX_WEBHOOK_SECRET

export const handler: Handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') return cors(200, {})
  if (event.httpMethod !== 'POST') return cors(405, { error: 'Method Not Allowed' })

  try {
    // If you configure a secret, validate here (implementation depends on provider support)
    if (WEBHOOK_SECRET) {
      const provided = event.headers['x-webhook-secret'] || event.headers['X-Webhook-Secret']
      if (provided !== WEBHOOK_SECRET) return cors(401, { error: 'Unauthorized' })
    }

    const payload = JSON.parse(event.body || '{}')

    console.log('PesaFlux Webhook:', payload)

    // Example: decide success/failure by ResponseCode
    const responseCode = payload?.ResponseCode

    // TODO: persist to DB if needed. For now just acknowledge.
    return cors(200, { status: 'received', ok: true, responseCode })
  } catch (err: any) {
    return cors(500, { error: err.message || 'Webhook handling error' })
  }
}

function cors(statusCode: number, body: any) {
  return {
    statusCode,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  }
}
