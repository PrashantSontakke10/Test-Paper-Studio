# Test Paper Studio

React and Vite build the web UI in frontend/src. Node and Express serve frontend/dist and the JSON API from the same origin. The backend keeps feature code in features/auth, session checks in middleware and MongoDB configuration in config/db.js.

## Build and run

Use Node.js 24 or newer. From the project root in PowerShell run

    Set-Location frontend
    npm.cmd ci
    npm.cmd run build
    Set-Location ../backend
    npm.cmd ci
    npm.cmd test
    npm.cmd start

Open http://localhost:3000/login. Use the exact APP_URL because the server checks form origins. npm start reads backend/.env and uses the configured database. For continuous React rebuilds run npm.cmd run dev in frontend in another terminal and refresh the page after changes.

For isolated local development use npm.cmd run dev in backend instead of npm start. This ignores the .env file, runs MongoDB 7.0.24 on loopback and keeps data in backend/.cache/local-db. Use test data only. Tests start an independent temporary MongoDB instance and capture reset emails in memory. The first run downloads MongoDB.



## Configuration

On a fresh checkout copy backend/.env.example to backend/.env and run npm.cmd start after editing the settings. Use a dedicated database in MONGODB_URI, for example an Atlas connection string with a database name. Keep secrets out of source control. Set APP_URL to the exact browser origin without a trailing slash. PORT is the internal listening port. Set SUPPORT_EMAIL to your support inbox. The development fallback uses the generator's WhatsApp support link.

Configure SMTP_URL (including provider credentials) and MAIL_FROM for password recovery. Without both, the forgot form reports that delivery is unavailable. Use an encrypted SMTP connection. Do not log reset URLs. Set NODE_ENV=production and serve through HTTPS in production. Production requires SUPPORT_EMAIL and an HTTPS origin. Preserve Origin headers through the proxy. Rate limits are per process and source IP, so review proxy trust and shared rate limiting before scaling.

## Scope

One institute record per email. Sessions last eight hours or 30 days with Remember me. Resetting the password invalidates prior sessions. The dashboard opens the existing Firebase-hosted generator in another tab. Its Firebase authentication, approval rules, question banks and data remain separate. Logging out of the dashboard does not sign out of Firebase. No Firebase account migration or single sign-on is included.