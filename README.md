# Tiny Anchor

**One anchored minute at a time.**

Tiny Anchor turns habits you already have into launchpads for habits you want —
one anchored, 60-second action at a time, with the celebration built in.

No streaks to break and no alarms to snooze. Pick a moment that already
happens every day (washing the breakfast dishes, closing the laptop, putting
the phone down), attach one tiny action to it, and celebrate before the moment
passes. Miss a day? Nothing resets. The map stays kind, and you simply start
again at the next anchor.

A Daily Life Enhancement entry for **AWS Amplify Your Ideas**.

## How it works

1. **Anchor it.** Attach the habit to something you already do.
2. **Shrink it.** Sixty seconds, plus a minimum version for hard days.
3. **Celebrate immediately.** The celebration is part of the flow, so you
   never forget the step that makes it stick.
4. **Never reset.** Blank days are just blank — not failures.

Features: preset and custom anchors, five action categories with editable
60-second and minimum versions, a calm countdown ring (with a 10-second demo
mode), confetti celebration with a 3-second body move, an optional three-line
reflection, and a gentle 14-day heatmap with start statistics. No sign-up
needed; demo data is included and everything persists locally.

## Run locally

Requirements: Node.js 18.18+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production build:

```bash
npm run build
npm run start
```

## Tech

- Next.js (App Router) + React + TypeScript
- Local-first data layer (`lib/store.ts`): state persists in `localStorage`
  behind a small store interface, so the demo works with zero sign-up
- No external fonts, CDNs, trackers, or paid services; system font stacks only

## Deploying to AWS Amplify (Gen 3)

> Status: not deployed yet. The steps below are the checklist to run once an
> AWS account is available. Nothing in this repo pretends a backend is live.

Amplify Gen 3 hosts Next.js apps with built-in email sign-in and a managed
Postgres database, on a free Basic plan ($0, no overage charges). Deployment
is driven from the AWS CLI (`aws amplifygen3 ...` commands).

Checklist:

- [ ] Create an AWS account and a Builder Center profile (builder.aws.com)
- [ ] Install the AWS CLI and sign in (`aws configure` / SSO) — credentials
      stay on the developer machine, never in this repo
- [ ] Install the Amplify skill in the AWS Agent Toolkit and keep the proof:
      `aws agent-toolkit add-skill --skill-name aws-amplify`
      (save a screenshot / terminal log of the install and of the skill being
      used during the build — the competition asks for this proof)
- [ ] Create the Amplify Gen 3 app and connect this repository
      (`aws amplifygen3` create/connect commands per current AWS docs)
- [ ] Deploy, then verify the public URL loads and the full flow works
      signed-out (judges must reach a working app)
- [ ] Keep the app live through the judging period

## Account sync plan (roadmap, not yet built)

Optional sign-in so anchors, records, and reflections follow the user across
devices, using Amplify Gen 3's built-in email authentication and managed
Postgres. The UI already talks to a `TinyAnchorStore` interface
(`load` / `save` / `reset` in `lib/store.ts`); the sync version implements
that interface against Amplify and merges local records on first sign-in.
Signed-out use stays fully functional — sync is an enhancement, never a gate.

## Competition submission checklist

- [ ] Live public URL on AWS Amplify (free tier), reachable during judging
- [ ] Public GitHub repository with this code, README, and MIT license
- [ ] Proof the Amplify skill was installed in the AWS Agent Toolkit and used
- [ ] Demo video under 3 minutes showing the full flow
- [ ] Article of 500+ words on AWS Builder Center (problem, aha moment,
      what was learned, running cost)
- [ ] Category tag `#daily-life-enhancement` on the Builder Center project
- [ ] Final review and submit before 2027-01-15 23:59 PT

## Cost

Designed to run at $0: static-friendly Next.js app, local-first data, and
Amplify Gen 3's free Basic plan for hosting when deployed.

## License

MIT. See [LICENSE](./LICENSE).
