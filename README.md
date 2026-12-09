# Man O' War Nigeria — LAUTECH Unit Portal

The official digital portal for public information, applicant access, member services and authorised Unit administration.

## Project

- **Repository:** `Dreypella/manowar-lautech-preview`
- **Production preview:** https://dreypella.github.io/manowar-lautech-preview/
- **Frontend:** Vite + vanilla JavaScript
- **Authentication and data:** Supabase
- **Deployment:** GitHub Pages through GitHub Actions

## Local development

Requirements: Node.js 20 or later and npm.

```bash
npm install
npm run dev
```

## Quality checks

Run these before merging changes:

```bash
npm run check
npm test
npm run build
```

The GitHub Pages workflow runs the same syntax checks, automated tests and production build before deployment.

Automated coverage currently includes:
- Recruitment batch suffix generation and permanent membership-number formatting/parsing
- Recruitment eligibility boundaries for 100, 200 and 300 level, with 400 level and above blocked
- Official letter drafting identity and safeguards against invented facts or false approval claims
- Meeting attendance and quorum reporting, including missing and invalid figures (reported figures are not constitutional certification)

## Security boundaries

- Officer workspaces require an active profile role and the matching department.
- Restricted office modules remain department-scoped.
- Recruitment acceptance, membership issuance, regime approval and officer appointment decisions depend on protected Supabase functions and database policies.
- Frontend visibility is not a substitute for backend authorisation. Do not broaden officer access until the corresponding Supabase RPC permissions and row-level security policies are reviewed and updated.
- AI letter assistance produces drafts only. A draft is not an issued or approved Unit document.

## Backend configuration required before end-to-end testing

The live Supabase project must be checked for the current definitions and grants of the recruitment listing/review/approval RPCs, officer appointment RPCs, relevant RLS policies and private storage policies. The frontend repository does not contain the database migration history, so backend changes must be based on the actual live schema and function definitions rather than guessed migrations.

Required public build variables:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Never commit service-role keys, passwords, private tokens or applicant records.
