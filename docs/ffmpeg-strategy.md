# FFmpeg Strategy Notes (v1)

## 1. Normalize first
Each source video is normalized before merge to reduce concat edge cases:
- video codec: `libx264`
- pixel format: `yuv420p`
- frame rate: `30`
- audio codec: `aac`
- audio sample rate: `48k`
- resolution target: `1280x720` with pad/letterbox

## 2. Merge strategy by effect mode
- `none` and `cut`: concat filter graph over normalized clips
- `fade`: chain `xfade` for video and `acrossfade` for audio between segments

## 3. Narration strategy
- `replace`: map video from merged file + narration as sole audio track
- `mix`: `amix` original + narration (`duration=shortest`)

## 4. Why deterministic presets
- predictable output profile for playback compatibility
- stable CPU/memory expectations
- fewer runtime surprises across user-generated media

## 5. Future-safe extension points
- per-job quality presets (720p/1080p)
- queue backend (Redis/SQS) + persistent status store
- retries, dead-letter handling, and worker autoscaling
