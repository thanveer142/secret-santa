# Secret Santa — React + Supabase (Team 12)

This is an upgraded React/Vite version of the existing Team 12 Secret Santa website. It preserves the participant roster and Supabase backend model instead of creating a new project.

**Existing Supabase project ref:** `caibbnziokqgmlvicgoc`

Roster: Thanveer, Arnab, Jeevan, Retish, Bhargav, Sowmya, Sailooshi, Lata, Meenaj, Kavya Kore, Susmitha, Zaid.

## What it does
- Responsive festive UI, reveal animation, private result.
- Participant name + personal access code.
- Calls existing `draw_secret_santa(p_name, p_code)` RPC.
- Server stores the one assignment set; repeated draws return the participant's saved recipient.
- Existing SQL constraints prevent self-matches and duplicate recipients.
- Organizer-only reset calls existing `admin-reset` Edge Function.

## Important: keep existing access codes
Do **not** rerun the old seed SQL. The existing database should retain participant access-code hashes. Use `supabase/upgrade-existing.sql` to repair/upgrade the existing schema and replace the RPC. It preserves existing non-null participant access-code hashes. Before running it, replace all `CHANGE-...` placeholders with strong private codes; those codes are used only for new participants or legacy rows whose hash is missing. Existing hashes will not be overwritten.

## Local run
1. Install Node.js 20+.
2. Copy `.env.example` to `.env`.
3. Get the Supabase Project URL and anon/public key from Project Settings → API. The URL is prefilled with the known project reference. Paste the anon key in `.env`.
4. Run:
   ```bash
   npm install
   npm run dev
   ```

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import it in Vercel.
3. Framework: Vite. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. Deploy.

Netlify or Cloudflare Pages work too; use `npm run build`, output `dist`, and add the same environment variables.

## Supabase backend
The current project's schema and deployed `admin-reset` Edge Function are reused. If necessary:
```bash
supabase link --project-ref caibbnziokqgmlvicgoc
supabase secrets set ADMIN_RESET_KEY="YOUR_LONG_PRIVATE_RESET_KEY"
supabase functions deploy admin-reset
```
Only set the organizer reset key on Supabase; do not add the service-role key to frontend env or source.

## Security notes
- Frontend only uses the Supabase anon/public key.
- Access codes are verified by the SQL RPC using stored hashes.
- Assignment table has RLS and no direct client table access (per existing schema).
- The organizer reset key is checked server-side in the Edge Function.
- This app intentionally does not display the full assignment list to participants.
