# ClipTagAI API Contracts

## Overview

ClipTagAI Backend v1.0.0 - Production-ready AI Video Creation Platform API

**Base URL:** `/api` or `/api/v1`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### Auth Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | Login with email/password |
| GET | `/auth/me` | Get current user info |
| GET | `/auth/credits` | Get user credits |
| POST | `/auth/refresh` | Refresh access token |
| POST | `/auth/change-password` | Change password |

### Register Request
```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "name": "User Name"
}
```

### Login Request
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

### Auth Response
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "User Name",
    "plan": "free|starter|pro|premium",
    "credits": { ... },
    "is_active": true,
    "created_at": "2025-01-01T00:00:00"
  },
  "token": {
    "access_token": "jwt_token",
    "token_type": "bearer",
    "expires_in": 604800
  }
}
```

---

## Projects

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/projects` | Create project |
| GET | `/projects` | List projects (paginated) |
| GET | `/projects/{id}` | Get project details |
| PATCH | `/projects/{id}` | Update project |
| DELETE | `/projects/{id}` | Delete project |
| GET | `/projects/{id}/stats` | Get project stats |

### Project Types
- `auto_clip` - Auto clipping from long video
- `split_screen` - Split screen video
- `text_story` - Text story video
- `faceless` - Faceless video with AI
- `voiceover` - AI voiceover
- `transcription` - Video transcription
- `ai_images` - AI image generation
- `video_ranking` - Video ranking analysis
- `edit_video` - Video editing

### Project Status
- `draft` - Not started
- `processing` - In progress
- `completed` - Successfully completed
- `failed` - Failed

---

## Tools

### Auto Clip
**POST** `/tools/auto-clip`
```json
{
  "video_url": "https://youtube.com/watch?v=...",
  "video_id": null,
  "target_duration": 30,
  "num_clips": 5,
  "ai_enhancement": true,
  "add_captions": true
}
```
**Uses:** 1 video credit

### Split Screen
**POST** `/tools/split-screen`
```json
{
  "layout": "top_bottom|left_right|picture_in_picture",
  "top_video_url": "https://...",
  "bottom_video_url": "https://..."
}
```
**Uses:** 1 video credit

### Text Story
**POST** `/tools/text-story`
```json
{
  "script": "Your story text...",
  "voice_id": "emma|james|sofia|david|lily|marcus",
  "background_video": "minecraft|subway|satisfying|nature",
  "music_track": "epic|chill|upbeat"
}
```
**Uses:** 1 video credit + voiceover minutes

### Faceless Video
**POST** `/tools/faceless`
```json
{
  "script": "Your script...",
  "style": "cinematic|cartoon|documentary|horror",
  "voice_id": "emma"
}
```
**Uses:** 1 video credit

### AI Voiceover
**POST** `/tools/voiceover`
```json
{
  "text": "Text to convert to speech",
  "voice_id": "emma",
  "speed": 1.0
}
```
**Uses:** voiceover minutes (estimated from text length)

### Transcription
**POST** `/tools/transcription`
```json
{
  "video_url": "https://...",
  "language": "en",
  "include_timestamps": true
}
```
**Uses:** 1 video credit

### AI Images
**POST** `/tools/ai-images`
```json
{
  "prompt": "Description of image...",
  "style": "photorealistic|cartoon|anime|cinematic|digital_art|3d_render",
  "num_images": 4
}
```
**Uses:** AI image credits (count)

### Export
**POST** `/tools/export`
```json
{
  "project_id": "uuid",
  "format": "mp4|mov|webm",
  "quality": "720p|1080p|4k",
  "platform": "youtube|tiktok|instagram|facebook"
}
```
**Uses:** export minutes

---

## Jobs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/jobs` | List jobs |
| GET | `/jobs/{id}` | Get job details |
| GET | `/jobs/{id}/status` | Get job status (lightweight) |
| POST | `/jobs/{id}/cancel` | Cancel job |

### Job Types
- `auto_clip`, `split_screen`, `text_story`, `faceless`
- `voiceover`, `transcription`, `ai_image`, `export`

### Job Status
- `queued` - Waiting to start
- `running` - In progress
- `completed` - Successfully done
- `failed` - Failed with error
- `cancelled` - Cancelled by user

### Job Response (with output)
```json
{
  "id": "uuid",
  "project_id": "uuid",
  "job_type": "auto_clip",
  "status": "completed",
  "progress": 100,
  "output_data": {
    "clips": [...],
    "total_clips": 5
  },
  "logs": [...],
  "created_at": "...",
  "completed_at": "..."
}
```

---

## Videos

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/videos/upload` | Upload video file |
| POST | `/videos/from-url` | Create from URL |
| GET | `/videos` | List videos |
| GET | `/videos/{id}` | Get video details |
| DELETE | `/videos/{id}` | Delete video |

---

## Credits & Plans

### Plan Limits
| Plan | Videos/Month | Export Minutes | Voiceover Minutes | AI Images |
|------|-------------|----------------|-------------------|-----------|
| Free | 3 | 10 | 5 | 10 |
| Starter | 50 | 40 | 30 | 100 |
| Pro | 150 | 120 | 120 | 300 |
| Premium | 250 | 180 | 180 | 500 |

### Credit Deduction
- Most tools use 1 video credit
- Voiceover uses voiceover_minutes (based on text length)
- AI Images uses ai_images_remaining (count)
- Export uses export_minutes

---

## Mocked Data

Currently, all tool outputs are **mocked**. The following will be replaced with real AI processing:

1. **Auto Clip**: Mocked clip URLs and scores
2. **Split Screen**: Mocked video output URL
3. **Text Story**: Mocked video and captions
4. **Faceless**: Mocked video output
5. **Voiceover**: Mocked audio URL
6. **Transcription**: Sample transcription text
7. **AI Images**: Placeholder image URLs
8. **Export**: Mocked download URL

---

## Error Responses

### 401 Unauthorized
```json
{"detail": "Not authenticated"}
{"detail": "Invalid or expired token"}
```

### 402 Payment Required
```json
{"detail": "No video credits remaining. Please upgrade your plan."}
```

### 404 Not Found
```json
{"detail": "Project not found"}
```

### 422 Validation Error
```json
{
  "detail": [{
    "loc": ["body", "email"],
    "msg": "value is not a valid email address",
    "type": "value_error.email"
  }]
}
```

---

## Frontend Integration Notes

1. Store JWT token in localStorage/secure cookie
2. Add token to all API requests
3. Poll `/jobs/{id}/status` for job progress
4. Handle 402 errors by showing upgrade modal
5. Credits update after each tool use
