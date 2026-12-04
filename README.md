# MC Webstore (Next.js + Postgres + RCON) for Vercel

Flow: player picks item -> pays via local wallet -> submits txn ID -> you approve in /admin -> RCON runs the item's commands -> order = DELIVERED.

## 1. Server
In `server.properties`:
```
enable-rcon=true
rcon.port=25575
rcon.password=LONG-RANDOM-PASSWORD
```
Open TCP 25575 on the host firewall. Vercel IPs are dynamic, so you can't IP-allowlist: use a long random RCON password.
(Better: run the store's RCON through a small proxy/VPN later.)

## 2. Database
Create a free Postgres on Neon (neon.tech) or Vercel Storage. Copy the connection string.

## 3. Local test
```
npm install
cp .env.example .env     # fill in values
npx prisma db push
npm run seed             # optional sample products
npm run dev
```
Store: http://localhost:3000   Admin: http://localhost:3000/admin

## 4. Deploy on Vercel
1. Push this folder to a GitHub repo.
2. Vercel -> Add New Project -> import repo.
3. Add every variable from `.env.example` in Settings -> Environment Variables.
4. Deploy. The build runs `prisma db push` to create the tables.
5. Add your domain in Settings -> Domains.

## Security notes
- Set a long ADMIN_PASSWORD and SESSION_SECRET.
- Player names are regex-validated before being placed in commands (prevents command injection).
- Duplicate (method, txnId) pairs are rejected.
- Always check the payment in your wallet app before approving.

## Security checklist
- Secrets live ONLY in Vercel env vars. `.env` is git-ignored. Never commit it. If a secret ever leaks, rotate it immediately.
- Only `NEXT_PUBLIC_*` values reach the browser. DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET and RCON_* are server-only.
- Admin: constant-time password check, 4-hour signed sessions, login rate limit, CSRF origin checks, HttpOnly + SameSite=Strict + Secure cookie.
- Orders: rate-limited per visitor, strict validation, duplicate transaction IDs blocked, delivery is atomic (no double delivery).
- Headers: HSTS, CSP, frame blocking, nosniff, no-store on admin/API.
- Turn on 2FA for GitHub, Vercel, your database and your domain registrar.
- Enable GitHub secret scanning on the repo.
