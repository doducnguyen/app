# API Contract

Base URL example: `https://render-worker.your-domain.com`

## `GET /health`
Health check for uptime monitoring.

### Response `200`
```json
{
  "status": "ok",
  "service": "render-worker"
}
```

## `POST /v1/jobs`
Create a new render job.

### Request body
```json
{
  "videos": [
    { "id": "clip-001", "signedUrl": "https://...", "order": 0 },
    { "id": "clip-002", "signedUrl": "https://...", "order": 1 }
  ],
  "effectMode": "fade",
  "narrationMode": "mix",
  "narration": {
    "signedUrl": "https://..."
  },
  "outputUploadSignedUrl": "https://..."
}
```

### Validation rules
- `videos` required, non-empty
- `order` must be unique non-negative integers
- `effectMode` in `none|cut|fade`
- `narrationMode` in `none|replace|mix`
- `narration.signedUrl` required when narration mode is `replace` or `mix`
- `outputUploadSignedUrl` required

### Accepted response `202`
```json
{
  "jobId": "9657eb8c-c0ca-4b3d-b0eb-6846204f8cbe",
  "status": "queued"
}
```

### Validation error `400`
```json
{
  "error": "Validation failed",
  "issues": [
    {
      "field": "narration.signedUrl",
      "message": "narration signedUrl is required when narrationMode is replace or mix."
    }
  ]
}
```

## `GET /v1/jobs/:jobId`
Fetch current job status.

### Response `200`
```json
{
  "jobId": "9657eb8c-c0ca-4b3d-b0eb-6846204f8cbe",
  "status": "processing",
  "outputUrl": null,
  "error": null,
  "createdAt": "2026-03-24T12:00:00.000Z",
  "updatedAt": "2026-03-24T12:00:15.000Z"
}
```

### Not found `404`
```json
{
  "error": "Job not found"
}
```

## Job status state machine
- `queued` -> `processing` -> `completed`
- `queued` -> `processing` -> `failed`
