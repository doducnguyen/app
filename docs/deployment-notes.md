# Deployment Notes (Lovable + Supabase Orchestration)

## Recommended responsibility split

### Lovable app + Supabase
- Auth/session and user ownership
- Metadata persistence in Postgres (tables for assets + render jobs)
- Storage for source uploads and output videos
- Signed URL generation for worker I/O
- Polling or webhooks for job status syncing

### Render worker (this repo)
- CPU-intensive FFmpeg processing only
- Download signed inputs
- Render final output
- Upload via signed output URL

## Minimal data model suggestion (Supabase)
`render_jobs`:
- `id` (uuid, pk)
- `user_id` (uuid)
- `status` (`queued|processing|completed|failed`)
- `request_payload` (jsonb)
- `output_url` (text nullable)
- `error_message` (text nullable)
- timestamps

## Job flow
1. Client uploads clips (+ optional narration) to Supabase Storage.
2. App server writes `render_jobs` row as `queued`.
3. App server calls `POST /v1/jobs` with ordered clips and signed URLs.
4. Worker transitions through `queued -> processing -> completed|failed`.
5. App server polls `GET /v1/jobs/:jobId` and upserts status into Supabase.
6. Client UI reads status from Supabase and displays progress.

## Production hardening checklist
- Put worker behind authenticated gateway or service token.
- Add global timeout per job.
- Add concurrency limits (process pool).
- Move in-memory store to persistent DB or Redis.
- Emit structured logs and metrics (duration, ffmpeg exit codes).
- Use dedicated compute instance/container (not edge/serverless runtime).
