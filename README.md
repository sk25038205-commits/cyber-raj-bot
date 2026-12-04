# CYBER RAJ WHATSAPP BOT

Render-ready starter project using **Meta WhatsApp Cloud API** and Node.js.

## Important about QR / Pairing Code
This project intentionally uses the official WhatsApp Business Cloud API. Cloud API connects a WhatsApp Business phone number through Meta Business/Developer setup and access credentials; it does **not** provide QR or pairing-code login for linking a personal WhatsApp account. Unofficial personal-session automation can cause account restrictions and expose session credentials. Do not share QR codes, pairing codes, access tokens, or API keys.

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Fill in the Meta WhatsApp Cloud API values and a strong admin password.
4. Run `npm install` then `npm start`.
5. Open `http://localhost:3000`.

## Deploy on Render
1. Create a GitHub repository and upload these project files (do not upload `.env`).
2. In Render, create **New + → Web Service** and connect the repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. In Render → Environment, add:
   - `ADMIN_PASSWORD`: a strong unique password
   - `WHATSAPP_TOKEN`: Meta access token
   - `PHONE_NUMBER_ID`: Meta WhatsApp Phone Number ID
   - `VERIFY_TOKEN`: a long random string you choose
   - `GRAPH_API_VERSION`: supported Graph API version (default in this project is v23.0)
5. Deploy. Your webhook callback URL is `https://YOUR-SERVICE.onrender.com/webhook`.
6. In Meta Developer dashboard, configure that callback URL and use the same `VERIFY_TOKEN`. Subscribe the WhatsApp webhook to the `messages` field.

## Current features
- Responsive black/green dashboard
- Health endpoint at `/health`
- Meta webhook verification at `GET /webhook`
- Incoming text message handling at `POST /webhook`
- Basic Bengali/English auto-reply
- Password-protected recent-event status panel

## Not included yet
- QR/pairing login for personal WhatsApp
- Database-backed event history
- Multi-user admin roles
- AI replies (requires a separate AI provider key and server-side integration)
- Production webhook signature verification and rate limiting

For production use, add webhook signature verification, persistent storage, access controls, and monitoring before opening admin access publicly.
