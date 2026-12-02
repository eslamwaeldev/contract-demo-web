# contract-demo-web

A deliberately tiny Next.js app used to demo the **API contract check** (Stage 1, advisory).
Setup and the live demo script live in the backend repo's `DEMO.md`.

- `src/lib/api/client.ts`: the typed client, the only way the app calls the backend
- `src/lib/api/schema.d.ts`: generated from `contract/openapi.json` (`npm run gen:api`)
- `src/app/page.tsx`: reads `user.name` and `user.email`
- `src/app/orders/page.tsx`: reads `order.id` and `order.total_cents` (not `status`)

Scripts: `gen:api`, `typecheck`, `sync:contract` (pulls backend `dev`'s contract).

## When a contract issue arrives

Issues labelled `api-contract` are opened by the backend's contract check:

- `backend:open`: FYI. Act once it becomes `backend:merged`.
- `api-impact:breaks-frontend`: top priority after merge. The issue lists the failing files and lines.
- `api-impact:breaking` / `additive`: sync when convenient.
- Wrong impact? Add `api-contract:false-alarm`.
- Fix: `npm run sync:contract`, fix types, open a PR that closes the issue.
