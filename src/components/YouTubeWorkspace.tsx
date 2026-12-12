"use client";

import { useState } from "react";
import { DownloaderWidget } from "@/components/DownloaderWidget";
import { YouTubeShortsGenerator } from "@/components/YouTubeShortsGenerator";
import { PlatformConfig } from "@/lib/platforms";

interface YouTubeWorkspaceProps {
  platform: PlatformConfig;
}

export function YouTubeWorkspace({ platform }: YouTubeWorkspaceProps) {
  const [lastYouTubeUrl, setLastYouTubeUrl] = useState("");

  return (
    <div className="space-y-10">
      <div className="mx-auto max-w-3xl">
        <DownloaderWidget
          platform={platform}
          onUrlExtracted={(url) => setLastYouTubeUrl(url)}
        />
      </div>

      <YouTubeShortsGenerator syncedUrl={lastYouTubeUrl} />
    </div>
  );
}
