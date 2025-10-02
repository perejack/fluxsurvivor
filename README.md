# PesaFlux STK Push Web App (React + Netlify Functions)

A minimal web app to initiate M-Pesa STK Push using the PesaFlux API. Frontend is React (Vite). Backend is Netlify Functions that call the PesaFlux endpoints and receive webhooks.

## Features
- **Initiate STK Push** from the form in `src/App.tsx` via `POST /api/initiate-stk`.
- **Webhook endpoint** to receive transaction results: `POST /.netlify/functions/webhook` (exposed as `/api/webhook` after deploy if you set that in dashboard).
- **Status check** function `POST /api/status` (optional) using `transaction_request_id`.

## Project Structure
- `src/App.tsx`: simple form to submit phone, amount, reference.
- `netlify/functions/initiate-stk.ts`: calls PesaFlux STK endpoint.
- `netlify/functions/status.ts`: calls PesaFlux transaction status endpoint.
- `netlify/functions/webhook.ts`: receives webhook events from PesaFlux.
- `netlify.toml`: functions/build and redirects mapping `/api/*` to functions.

## Environment Variables
Set these in Netlify Site settings → Build & deploy → Environment:

- `PFLUX_API_KEY` = Your PesaFlux API key (from dashboard). Shown in your screenshot like `PSFYxLBoRV9` (use the full/actual key as displayed in dashboard).
- `PFLUX_ACCOUNT_EMAIL` = The email linked to the API key (your PesaFlux account email).
- `PFLUX_STK_URL` = STK initiation endpoint URL.
- `PFLUX_STATUS_URL` = Transaction status endpoint URL.
- `PFLUX_WEBHOOK_SECRET` (optional) = If you want to require a header `X-Webhook-Secret` for webhook validation.

> The documentation shows request payloads but not explicit endpoint paths in the snippet. If your dashboard/docs list concrete URLs, paste them into `PFLUX_STK_URL` and `PFLUX_STATUS_URL`. Example guesses (confirm in docs):
> - `https://api.pesaflux.co.ke/mpesa/stkpush`
> - `https://api.pesaflux.co.ke/mpesa/transaction-status`

Create a local `.env` for Netlify dev if desired:

```
PFLUX_API_KEY=...
PFLUX_ACCOUNT_EMAIL=...
PFLUX_STK_URL=...
PFLUX_STATUS_URL=...
PFLUX_WEBHOOK_SECRET=optional-secret
```

## Local Development
1. Install deps
   ```bash
   npm install
   ```
2. Run Netlify dev (proxies functions and Vite):
   ```bash
   npm run netlify:dev
   ```
   - Frontend at http://localhost:8888
   - Functions proxied at http://localhost:8888/.netlify/functions/*
   - Through `netlify.toml` you can call them via `/api/*` from the frontend.

## Deploy to Netlify
1. Push to GitHub.
2. Create a new Netlify site from the repo.
3. Set environment variables listed above.
4. Deploy. Your production URLs will be:
   - Initiate: `https://<your-site>/.netlify/functions/initiate-stk` (or `/api/initiate-stk`)
   - Status: `https://<your-site>/.netlify/functions/status` (or `/api/status`)
   - Webhook: `https://<your-site>/.netlify/functions/webhook`

## Configure Webhook in PesaFlux Dashboard
- Set your webhook URL in PesaFlux to your production webhook endpoint:
  - `https://<your-site>/.netlify/functions/webhook`
- If you set `PFLUX_WEBHOOK_SECRET`, also configure the dashboard (if supported) to send header `X-Webhook-Secret: <your secret>`. If not supported, you can remove/ignore secret validation.

## Usage
- Open the site, enter phone in `2547XXXXXXXX` format and the amount, then click Pay.
- You should receive the M-Pesa prompt, enter PIN.
- Once completed, PesaFlux will POST to your webhook endpoint with payload similar to the docs.
- Optionally use `/api/status` with the returned `transaction_request_id` to poll status.

## Notes
- The functions use Node fetch available in Netlify Node runtimes.
- Keep API keys safe. Do not embed secrets in the frontend.
- Add your own persistence (database) in the webhook function if you need to store transactions.

## Troubleshooting
- 400 from initiate: verify `msisdn` format and positive amount.
- 401/403 from PesaFlux: verify `PFLUX_API_KEY` and `PFLUX_ACCOUNT_EMAIL`.
- 404 from PesaFlux: confirm correct endpoint URLs in the env vars.
- Webhook not firing: confirm the exact webhook URL is entered in PesaFlux dashboard and your site is publicly reachable.
