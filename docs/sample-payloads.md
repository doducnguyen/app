# Sample Request/Response Payloads

## 1) Merge only (no narration)
### Request
```json
{
  "videos": [
    { "id": "a", "signedUrl": "https://storage.../a.mp4", "order": 0 },
    { "id": "b", "signedUrl": "https://storage.../b.mp4", "order": 1 }
  ],
  "effectMode": "cut",
  "narrationMode": "none",
  "outputUploadSignedUrl": "https://storage.../final-upload-signed"
}
```

### Response
```json
{
  "jobId": "d87b6b2b-2369-4fc9-9875-29eecb5d28d5",
  "status": "queued"
}
```

## 2) Fade transitions + mixed narration
### Request
```json
{
  "videos": [
    { "id": "s1", "signedUrl": "https://storage.../s1.mp4", "order": 0 },
    { "id": "s2", "signedUrl": "https://storage.../s2.mp4", "order": 1 },
    { "id": "s3", "signedUrl": "https://storage.../s3.mp4", "order": 2 }
  ],
  "effectMode": "fade",
  "narrationMode": "mix",
  "narration": {
    "signedUrl": "https://storage.../voice.mp3"
  },
  "outputUploadSignedUrl": "https://storage.../render-upload-signed"
}
```

### Status polling response (completed)
```json
{
  "jobId": "d87b6b2b-2369-4fc9-9875-29eecb5d28d5",
  "status": "completed",
  "outputUrl": "https://your-project.supabase.co/storage/v1/object/public/renders/d87b6b2b-2369-4fc9-9875-29eecb5d28d5.mp4",
  "error": null,
  "createdAt": "2026-03-24T12:00:00.000Z",
  "updatedAt": "2026-03-24T12:03:42.000Z"
}
```
