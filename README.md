# Media Processing Backend (Lovable + Supabase)

Production-minded TypeScript monorepo for rendering user-generated videos with FFmpeg.

## What this repository provides

- Ordered video merging from user-provided signed URLs
- Input normalization before merge
- Effect presets: `none`, `cut`, `fade`
- Optional narration modes: `none`, `replace`, `mix`
- Render worker API with structured job states (`queued`, `processing`, `completed`, `failed`)
- Health endpoint + create-job + get-job-status endpoints
- Unit tests for validation and FFmpeg command generation

## Monorepo layout

- `packages/media-core`: Pure logic for request validation, normalization planning, and FFmpeg command generation
- `apps/render-worker`: HTTP worker that downloads files, executes FFmpeg, uploads result, tracks job status
- `docs/`: API contract, strategy notes, and deployment/integration docs
- `tests/`: Unit tests

## Quick start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env:
   ```bash
   cp .env.example .env
   ```
3. Start worker:
   ```bash
   npm run dev
   ```
4. Run tests:
   ```bash
   npm test
   ```

## FFmpeg requirement

The render worker expects FFmpeg to be installed and available in `PATH` (or set `FFMPEG_PATH`).

## Integration notes (Lovable + Supabase)

1. Lovable frontend uploads raw videos and optional narration to Supabase Storage.
2. Backend/orchestrator generates signed download URLs for each input and a signed upload URL for the final render output.
3. Orchestrator calls `POST /v1/jobs` on this render worker.
4. Worker performs media processing and uploads final `.mp4` using the output signed URL.
5. Orchestrator polls `GET /v1/jobs/:jobId` and writes state changes into Supabase table (e.g., `render_jobs`).

More details: `docs/deployment-notes.md`.
