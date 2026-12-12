# SocialSnap — Stark Project

A globally accessible, responsive Next.js (App Router) + Tailwind CSS media, Shorts, image, and cloud file downloader with Light/Dark mode, platform-native themes, AES-256-GCM encrypted download tokens, and an AI-style YouTube Shorts Generator.

## Supported Platforms & Pages

- **YouTube** (`/youtube-downloader`) — up to 8K/4K MP4, MP3 audio, plus Smart Shorts Cutter (9:16 Blur Fit, 9:16 Crop, 16:9, and burned-in captions)
- **TikTok** (`/tiktok-downloader`) — HD MP4 & MP3 audio
- **Instagram** (`/instagram-downloader`) — Reels & video posts
- **Twitter / X** (`/twitter-video-downloader`) — HD MP4 & GIFs
- **Reddit** (`/reddit-downloader`) — `v.redd.it` video + audio merged MP4
- **Pinterest** (`/pinterest-downloader`) — original-resolution images, animated GIFs & video Pins across all global Pinterest country domains
- **Threads** (`/threads-downloader`) — public Threads videos & images
- **Dailymotion** (`/dailymotion-downloader`) — HD MP4 & MP3 audio
- **Mega.nz** (`/mega-downloader`) — public file metadata & AES-128-CTR decrypted streaming

## Worldwide Deployment (Making the Site Accessible Globally)

Because **SocialSnap** uses `yt-dlp` and `ffmpeg` server-side, deploy it on any container/VPS host (Docker, Railway, Render, Fly.io, DigitalOcean, or AWS/GCP VM) rather than static-only hosts:

1. **Docker Compose (Recommended — includes Node 22 + `yt-dlp` + `ffmpeg`)**:
   ```bash
   cp .env.example .env
   # Set APP_ENCRYPTION_KEY in .env (min 16 chars, 32+ recommended)
   docker compose up -d --build
   ```
   A ready-to-use Caddy HTTPS config (`deploy/Caddyfile`) and zero-downtime rebuild script (`deploy/update.sh`) are included for Oracle Cloud / VPS deployments on `socialsnap.online`.
2. **Behind HTTPS / Cloudflare / Reverse Proxy**:
   - Point your domain DNS (with Cloudflare proxy enabled for global edge caching & DDoS protection across all countries) to port `3000`.
   - Healthcheck endpoint: `GET /api/health`
   - Server binds to `0.0.0.0:3000` (`npm run start`) so external traffic works immediately.

## Local Development

1. Copy `.env.example` to `.env.local` and set `APP_ENCRYPTION_KEY`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run locally:
   ```bash
   npm run dev
   ```
4. Production build:
   ```bash
   npm run build
   npm start
   ```


### YouTube extraction notes

The Docker image installs Deno and configures yt-dlp to use it for YouTube's JavaScript player challenges. Keep yt-dlp updated when rebuilding the image. YouTube may still require account verification for requests from datacenter IPs; JavaScript support does not bypass account, CAPTCHA, or other access checks. For content you are authorized to access, an operator may mount a Netscape-format cookies file as a server secret and set `YOUTUBE_COOKIES_FILE` to its in-container path. Never commit cookies or expose them through client-side environment variables.
