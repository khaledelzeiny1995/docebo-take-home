# Frontend — React

Vite + React + TypeScript "My progress" page. See the repo-root [`README.md`](../README.md) for running the full demo and what to try.

**Requires Node.js 20+.** Start the backend first (`cd ../backend && npm run dev`), then:

```bash
npm install
npm run dev       # http://localhost:5173
```

## Code

- `src/App.tsx`: page, learner switcher, loading / error / empty / list states
- `src/api.ts`: fetches progress; `ApiError.retryable` decides when "Try again" is shown
- `src/analytics.ts`: console analytics stub (`course_progress_viewed`)
- `src/format.ts`: relative time and time-left labels

## Proxy

`vite.config.ts` forwards `/api` and `/health` to `http://localhost:3001`, so the app uses relative `/api/...` URLs.
