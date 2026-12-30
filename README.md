# CloudWise

CloudWise is a service-model and cost advisor for the fictional ABES Cloud rate card. It lets a user describe a workload, compare IaaS, PaaS, SaaS and on-premises estimates, and see how elastic instance counts follow a 24-hour traffic curve.

> Educational simulator: every price is fictional and no cloud service is actually provisioned or billed.

## Live deployment

- Frontend: https://cloudwise-advisor-pi.vercel.app
- Health check: https://cloudwise-advisor-pi.vercel.app/api/health
- Public source: https://github.com/pratibharauniyar/cloudwise-advisor

The current production deploy was published to the Vercel Hobby project from source files. The GitHub repository is public; automatic deploys on every push require connecting the GitHub login in Vercel.

## Features

- Workload form with 24-hour requests-per-second profile, storage, egress, OS-control and campus-residency requirements.
- Rule-based service-model and deployment-model recommendation with visible reasons.
- Monthly cost comparison for on-demand IaaS, reserved IaaS, PaaS, SaaS and on-premises.
- 24-hour elasticity simulation using 70% target utilization, one minimum instance, and a one-hour scale-up delay.
- Cost breakdown export, saved Supabase scenarios with shareable URLs, and side-by-side saved scenario cards.
- `POST /api/estimate` JSON API and `GET /api/health` deployment health check.
- Responsive UI with the supplied Grid Light Leak helper adaptation in `components/ui/grid-leak.tsx`.

## Stack and component setup

Next.js App Router, React, TypeScript, Tailwind CSS 4, Recharts, Zod, Supabase JS, and lucide-react. The component and styling directories are `components/ui` and `app/globals.css`; this follows the shadcn/ui convention so copied UI components have a predictable location and can be reused. This project is compatible with shadcn CLI. To initialize shadcn components, run `npx shadcn@latest init` and keep `components.json` mapped to `components/ui` and `app/globals.css`.

The supplied 21st.dev snippet contains frame/color helper functions plus a Remotion composition example, but not the `Component` and schema imports referenced by that example. CloudWise keeps the supplied helpers in `components/ui/grid-leak.tsx` and uses a lightweight CSS grid and glow backdrop for the web dashboard; it does not add Remotion or depend on unavailable video-only source. The original reference describes a Remotion background: [Grid Light Leak on 21st.dev](https://21st.dev/@21st/components/grid-leak).

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. `/api/health` should return JSON with `status: "ok"`.

## Saved scenarios (Supabase free plan)

1. Create a Supabase project on its free plan. Never add a payment card or select a paid plan for this assessment.
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
3. Copy the Project URL and public anon key from Project Settings → API into `.env.local` (see `.env.example`). Do not use a service-role key in this app.
4. Restart the dev server. “Save scenario” writes the workload and estimate to Supabase and copies a `/scenario/{uuid}` share link.

If Supabase is not configured, estimation and charts still work; saving shows a setup message. The anonymous insert policy is open to anyone with the public app URL, as expected for this demo. For production, add authentication, abuse limits and stricter row-level security before exposing it to untrusted traffic.

## API

`POST /api/estimate` accepts a JSON object with these fields:

```json
{
  "name": "Campus ERP",
  "rps": [45, 45, 45, 45, 45, 45, 45, 45, 360, 360, 520, 520, 520, 520, 520, 360, 360, 360, 160, 160, 160, 160, 45, 45],
  "storageGb": 250,
  "transferGb": 120,
  "osControl": false,
  "staysOnCampus": false,
  "dataOnCampus": false
}
```

The response includes `recommendation`, `costs`, `scaling` and `metrics`. The `rps` array must contain exactly 24 non-negative values.

`GET /api/health` returns `{ "status": "ok", "app": "CloudWise", "problem": 2, "timestamp": "..." }`.

## ABES Cloud rate card used

| Option | Price | Capacity |
| --- | ---: | ---: |
| IaaS small (2 vCPU, 4 GB) | ₹4 / hour | 100 req/s |
| IaaS medium (4 vCPU, 8 GB) | ₹8 / hour | 200 req/s |
| IaaS large (8 vCPU, 16 GB) | ₹16 / hour | 400 req/s |
| Reserved IaaS | 40% off; billed all 720 monthly hours | Same as selected on-demand size |
| PaaS instance | ₹6 / hour | 150 req/s |
| SaaS subscription | ₹150 / user / month | Unlimited |
| On-premises (large VM equivalent) | ₹2,40,000 upfront over 36 months + ₹3,000 monthly upkeep | 400 req/s |
| Storage | ₹2 / GB-month | — |
| Data transfer out | ₹5 / GB | — |

System parameters: 70% target utilization, minimum one instance each hour, one-hour scale-up delay. Cloud compute lines are calculated from simulated instance-hours. On-premises shows amortized hardware plus monthly upkeep. SaaS is modeled as one subscription because the problem does not supply a user count.

## Deploy to Vercel (free plan)

1. Push this repository to a public GitHub repository.
2. Import the repository in Vercel and deploy with the free Hobby plan.
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as Vercel project environment variables if you want saved share links. Redeploy after adding them.
4. Verify `https://YOUR-DOMAIN/api/health` returns JSON. Keep the deployed site available through evaluation and do not redeploy after the hackathon deadline.
5. Never enter a payment card or upgrade to a paid or pay-as-you-go plan. A paid plan earns no extra marks.

## Submission checklist

- [ ] Live frontend URL and working `/api/health` URL.
- [ ] Public GitHub repository with commits made during the hackathon window.
- [x] [Architecture diagram (PDF)](docs/architecture.pdf) and editable [SVG source](docs/architecture.svg); 2–3 minute demo video.
- [ ] README includes setup, API, cloud services per layer, zero-cost proof, and scaling to 800 concurrent users.
- [ ] Declare AI tools used and confirm individual authorship in the submission form.

### Architecture and 800-user discussion

See the [CloudWise architecture diagram](docs/architecture.pdf) for the browser, Vercel application and API routes, and Supabase database flow. The editable source is [`docs/architecture.svg`](docs/architecture.svg).

The browser UI is served as a Next.js app from Vercel. The estimate and health routes run as stateless Next.js functions. Supabase Postgres stores saved scenarios; each request carries its own input, so the API does not depend on process memory. At 800 simultaneous users, serverless functions can handle independent estimation requests, while database connection limits, cold starts, and free-tier quotas are likely bottlenecks. Use bounded request validation, database pooling, caching for shared scenario reads, and load testing before real use. This is an assessment demo, not a production capacity guarantee.

## Integrity and AI declaration

Use this repository as your individual project only if you can explain every part and make a small live change during the viva. Follow your instructor's rules for AI-assisted work and disclose the tools you used. Do not claim that this starter or generated code was authored without assistance.
