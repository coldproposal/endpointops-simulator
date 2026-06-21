# EndpointOps Simulator

A training game that teaches enterprise IT **endpoint engineering** — Microsoft Intune, Entra ID (Azure AD), AWS/Cloud, and Desktop/DEX — through realistic support tickets. Read simulated Intune/Entra/Nexthink dashboards and logs, diagnose the root cause, choose a remediation, and get scored and taught.

All data is simulated — there is **no** real Azure/Intune/AWS connection.

## Run it

```bash
npm install      # if you haven't already
npm run dev
```

Open http://localhost:3000

Production build: `npm run build && npm start`

## Gameplay loop

1. **Ticket Queue** — pick a ticket (priority, SLA, difficulty, category filter).
2. **Diagnose** — read the dashboards + logs, choose the root cause.
3. **Remediate** — choose the correct fix. Each choice gives instant graded feedback (correct / partial / wrong).
4. **Results** — score (accuracy + speed-vs-SLA bonus), XP, level-ups, badges, a teaching write-up, and real Microsoft Learn / AWS doc links.
5. Progress (XP, level, job-readiness %, per-skill XP, badges) persists in your browser via `localStorage`.

## Scenario catalog (15 shipped)

- **Intune** — Win32 detection-rule failure, compliance not applying, app-protection block on BYOD, Autopilot OOBE hang, BitLocker key escrow.
- **Entra ID** — Conditional Access SharePoint block, MFA registration loop, over-broad guest access, group-based licensing.
- **AWS / Cloud** — EC2 security-group lockout, public S3 bucket, missing Lambda IAM permission.
- **Desktop / DEX** — BSOD after a driver update ring, Teams high-CPU at scale, VPN split-tunnel routing.

## Add your own scenarios

Use the **Scenario Editor** tab (in-app): edit the JSON template, get live validation, Save (stored in `localStorage`), and Export/Import. Saved scenarios appear immediately in the queue.

To ship scenarios permanently, add objects to [`data/scenarios.json`](data/scenarios.json) following the `Scenario` shape in [`lib/types.ts`](lib/types.ts). Each needs a unique `id`, a `category`, `dashboards`, `logs`, and `steps` (each step needs ≥2 choices with exactly one `correct`).

## Tech

Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · client-side state with `localStorage`. The whole game is a single client route; scenarios are plain JSON so the catalog is trivially extendable.

## Project layout

```
app/page.tsx               Game shell + queue / play / result views
components/widgets.tsx      Dashboards, log panels, tags, verdict pills
components/ProgressSidebar  Level, XP, job-readiness, skills, badges
components/ScenarioEditor   JSON-based scenario authoring + import/export
lib/types.ts               Domain types
lib/game.ts                Scoring, XP/levels, badges, job-readiness, persistence
lib/scenarios.ts           Merge built-in + custom scenarios
data/scenarios.json        The 15-scenario catalog
```
