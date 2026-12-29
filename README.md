# Oryne community

The site at **community.oryne.org**: topics and replies for people building on Oryne. Everyone can read. To post or
reply you need an Oryne account: the same Google, GitHub or email-code sign-in as the dashboard.

It is a small Vite + React app. There is no backend here: the community lives in the Oryne API
([`services/api/src/community.ts`](https://github.com/m2moryne/Oryne/blob/master/services/api/src/community.ts)),
which also handles sign-in. Accounts and posts are the **testnet** API's (the same accounts as Test mode).

## Run it

```sh
npm install
npm run dev          # http://localhost:5173, talks to the API at http://localhost:8787
```

Point it elsewhere with `VITE_ORYNE_API_URL`. For sign-in to come back to your local site, start the API with
`COMMUNITY_URL=http://localhost:5173`. The API only sends a session back to the address in `COMMUNITY_URL`.

## How sign-in works

1. "Continue with Google/GitHub" goes to `<api>/v1/auth/oauth/<provider>/start?next=<this page>`.
2. After Google or GitHub, the API redirects to this site with the session in the URL fragment (`#session=…`).
3. The app reads it once, removes it from the address bar and keeps it in `localStorage`.
4. Email sign-in calls `/v1/auth/email/start` and `/v1/auth/email/verify` directly.

The session only proves who someone is. It gives the community no access to anyone's wallet.

## Deploy (Vercel)

1. Import this repository in Vercel. The framework is detected as Vite; nothing else to set.
2. Add the domain `community.oryne.org` to the project and create the DNS record Vercel shows (a `CNAME` to `cname.vercel-dns.com`).
3. On the API server set `COMMUNITY_URL=https://community.oryne.org` (it is the default) and
   `COMMUNITY_MODERATORS` to the sign-in emails of the people who moderate, comma separated. Moderators see
   Remove, Pin and Close buttons, can post in Announcements, and are shown as "Oryne team".

## Moderating

Reports go to the API (`GET /v1/community/reports`, moderators only). Removing a post hides it for everyone but
moderators; nothing is erased.
