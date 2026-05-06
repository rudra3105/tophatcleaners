# Top Hat Cleaners — Next.js Website

## ▶️ Run Locally (3 commands)

```bash
npm install
# Fill in .env.local with your Supabase + Sanity keys
npm run dev
```
Open http://localhost:3000

## 🚀 Deploy to Vercel

```bash
npm install -g vercel
vercel
```
Then add all .env.local variables in Vercel → Settings → Environment Variables → Redeploy.

## 🗄️ Supabase Setup (one time only)

1. Go to supabase.com → create project
2. SQL Editor → New query → paste entire `supabase-setup.sql` → Run
3. Copy URL + anon key + service role key into .env.local

## 📝 Sanity CMS Setup (one time only)

```bash
npm install -g sanity
npx sanity login
npx sanity init
npx sanity deploy
```
Copy project ID + token into .env.local

## 🔑 .env.local — fill these in

| Variable | Where to get it |
|---|---|
| NEXT_PUBLIC_SUPABASE_URL | supabase.com → Settings → API |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | supabase.com → Settings → API |
| SUPABASE_SERVICE_ROLE_KEY | supabase.com → Settings → API |
| NEXT_PUBLIC_SANITY_PROJECT_ID | sanity.io/manage |
| SANITY_API_TOKEN | sanity.io/manage → API → Tokens |
| ADMIN_SECRET | Make up your own strong password |

## 📱 Pages

| Page | URL |
|---|---|
| Homepage | / |
| Pickup & Delivery | /pickup-delivery |
| Pricing | /prices |
| Dry Cleaning | /dry-cleaning |
| Laundry Service | /laundry-service |
| Saree & Wedding | /saree-cleaning-dfw |
| Locations | /locations |
| City Pages | /locations/frisco etc |
| Reviews | /reviews |
| About | /about |
| Contact | /contact |
| Book | /book |
| Admin | /admin |
