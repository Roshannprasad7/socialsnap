
FROM node:22-bookworm-slim

# Install FFmpeg and system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    ffmpeg python3 curl ca-certificates && \
    rm -rf /var/lib/apt/lists/*

# Install Deno JavaScript runtime
COPY --from=denoland/deno:bin /deno /usr/local/bin/deno

# Install official yt-dlp binary
RUN curl -L \
    https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
    -o /usr/local/bin/yt-dlp && \
    chmod a+rx /usr/local/bin/yt-dlp

WORKDIR /app

COPY package*.json ./
RUN npm ci

ARG NEXT_PUBLIC_SITE_URL=https://socialsnap.online
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}

COPY . .
RUN npm run build

ENV YTDLP_JS_RUNTIME=deno
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

EXPOSE 3000

CMD ["npx", "next", "start", "-H", "0.0.0.0", "-p", "3000"]
