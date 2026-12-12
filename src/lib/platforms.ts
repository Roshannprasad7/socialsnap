import { PlatformId } from "./types";

export interface PlatformFaq {
  question: string;
  answer: string;
}

export interface PlatformStep {
  title: string;
  description: string;
}

export interface PlatformTheme {
  pageBackdrop: string;
  heroGlow: string;
  heroGradientText: string;
  heroTitleAccent: string;
  badge: string;
  primaryButton: string;
  inputFocus: string;
  surfaceTint: string;
  iconBg: string;
  iconText: string;
  stepBadge: string;
  savePill: string;
  cardHover: string;
  infoBanner: string;
  infoIcon: string;
  navActive: string;
}

export interface PlatformConfig {
  id: PlatformId;
  slug: string;
  name: string;
  shortName: string;
  category: "Social Video" | "Cloud Storage";
  tagline: string;
  placeholderUrl: string;
  badgeColor: string;
  accentGradient: string;
  theme: PlatformTheme;
  hostnames: string[];
  supportedFormats: string[];
  seo: {
    title: string;
    description: string;
    keywords: string[];
    h1: string;
    subtitle: string;
  };
  features: {
    title: string;
    description: string;
  }[];
  howToSteps: PlatformStep[];
  faqs: PlatformFaq[];
  technicalNote?: string;
}

export const SITE_CONFIG = {
  name: "SocialSnap",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://socialsnap.online",
  description:
    "Fast, free online social media downloader for YouTube (up to 8K & Shorts), TikTok, Instagram, Twitter/X, Reddit, Pinterest (images & GIFs), Threads, Dailymotion, and Mega.",
  tagline: "All-in-One Social Media Downloader",
};

export const HOME_THEME: PlatformTheme = {
  pageBackdrop:
    "bg-gradient-to-b from-emerald-50/70 via-stone-50 to-stone-50 dark:from-emerald-950/20 dark:via-neutral-950 dark:to-neutral-950",
  heroGlow:
    "from-emerald-400/25 via-teal-400/15 to-transparent dark:from-emerald-500/20 dark:via-teal-500/10",
  heroGradientText:
    "from-emerald-600 via-teal-600 to-amber-500 dark:from-emerald-400 dark:via-teal-300 dark:to-amber-300",
  heroTitleAccent: "text-emerald-600 dark:text-emerald-400",
  badge:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300",
  primaryButton:
    "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/20 hover:from-emerald-500 hover:to-teal-500",
  inputFocus:
    "focus-within:border-emerald-500 focus-within:ring-4 focus-within:ring-emerald-500/10 dark:focus-within:border-emerald-400/70",
  surfaceTint:
    "border-emerald-200/70 bg-emerald-50/40 dark:border-emerald-900/40 dark:bg-emerald-950/15",
  iconBg:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-200",
  iconText: "text-emerald-600 dark:text-emerald-300",
  stepBadge:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-200",
  savePill:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/25 dark:text-emerald-100",
  cardHover:
    "hover:border-emerald-400 dark:hover:border-emerald-500/60",
  infoBanner:
    "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  infoIcon: "text-emerald-600 dark:text-emerald-400",
  navActive:
    "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-200",
};

export const PLATFORMS: PlatformConfig[] = [
  {
    id: "youtube",
    slug: "youtube-downloader",
    name: "YouTube",
    shortName: "YouTube",
    category: "Social Video",
    tagline: "Save YouTube videos, Shorts, and MP3 audio in up to 8K & 4K quality",
    placeholderUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    badgeColor:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
    accentGradient: "from-red-500/20 via-rose-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-red-50/80 via-stone-50 to-stone-50 dark:from-red-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-red-500/25 via-rose-500/15 to-transparent dark:from-red-600/25 dark:via-rose-600/10",
      heroGradientText:
        "from-red-600 via-rose-600 to-orange-500 dark:from-red-400 dark:via-rose-400 dark:to-orange-300",
      heroTitleAccent: "text-red-600 dark:text-red-400",
      badge:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-300",
      primaryButton:
        "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-600/25 hover:from-red-500 hover:to-rose-500",
      inputFocus:
        "focus-within:border-red-500 focus-within:ring-4 focus-within:ring-red-500/10 dark:focus-within:border-red-500/80",
      surfaceTint:
        "border-red-200/70 bg-red-50/40 dark:border-red-900/40 dark:bg-red-950/15",
      iconBg:
        "bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-200",
      iconText: "text-red-600 dark:text-red-300",
      stepBadge:
        "bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-200",
      savePill:
        "bg-red-100 text-red-800 dark:bg-red-500/25 dark:text-red-100",
      cardHover: "hover:border-red-400 dark:hover:border-red-500/60",
      infoBanner:
        "border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200",
      infoIcon: "text-red-600 dark:text-red-400",
      navActive:
        "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200",
    },
    hostnames: ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"],
    supportedFormats: ["MP4 8K / 4K", "MP4 1080p / 720p", "YouTube Shorts", "MP3 Audio"],
    seo: {
      title: "YouTube Video Downloader - Download 8K, 4K HD MP4 & MP3 Online",
      description:
        "Free online YouTube video downloader. Save YouTube videos and Shorts in up to 8K (4320p) or automatically fall back to 4K (2160p), 1080p, and MP3 audio.",
      keywords: [
        "youtube video downloader",
        "youtube 8k downloader",
        "youtube 4k downloader",
        "download youtube shorts",
        "youtube to mp4",
        "youtube to mp3",
      ],
      h1: "YouTube Video & Shorts Downloader",
      subtitle:
        "Paste any YouTube watch or Shorts URL to download up to 8K (4320p) when available, or up to 4K (2160p) / 1080p MP4 and MP3 audio.",
    },
    features: [
      {
        title: "Up to 8K with Smart 4K Fallback",
        description:
          "Fetches 8K (4320p) streams whenever uploaded in 8K, and automatically offers 4K (2160p), 2K, and 1080p when 8K is not available.",
      },
      {
        title: "YouTube Shorts Ready",
        description:
          "Works seamlessly with vertical youtube.com/shorts/ links as well as standard and youtu.be URLs.",
      },
      {
        title: "Instant Audio Extraction",
        description:
          "Grab lectures, podcasts, or music tracks as clean M4A or MP3 audio in one click.",
      },
      {
        title: "No Extensions Needed",
        description:
          "Runs server-side so you never have to install sketchy browser plugins or desktop bloatware.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the YouTube Link",
        description:
          "Open YouTube, tap Share on the video or Short you want, and copy the URL.",
      },
      {
        title: "Paste & Fetch Formats",
        description:
          "Paste the URL into the box above and click Fetch Media to load available resolutions.",
      },
      {
        title: "Download MP4 or Audio",
        description:
          "Choose 8K, 4K, 1080p, 720p, or audio-only and save the file straight to your device.",
      },
    ],
    faqs: [
      {
        question: "Does SnapVault support 8K YouTube downloads?",
        answer:
          "Yes. If the source video was uploaded to YouTube in 8K (4320p), SocialSnap detects it and offers MP4 8K (4320p). If 8K is not available for that video, it automatically offers up to 4K (2160p) or the highest available resolution.",
      },
      {
        question: "Can I download YouTube Shorts with this tool?",
        answer:
          "Yes. Paste any youtube.com/shorts/ link and SocialSnap extracts the full vertical MP4 video without watermarks.",
      },
      {
        question: "Why do 1080p, 4K, and 8K YouTube videos take a few extra seconds?",
        answer:
          "YouTube stores 1080p, 4K, and 8K video separately from audio. Our server merges the high-res video stream with clean audio on the fly using FFmpeg so your MP4 plays with sound on every device.",
      },
      {
        question: "Does it work on iPhone, Android, and Windows?",
        answer:
          "Yes. Everything runs in the browser and delivers standard MP4 and MP3 files compatible with all mobile and desktop devices.",
      },
    ],
  },
  {
    id: "twitter",
    slug: "twitter-video-downloader",
    name: "Twitter / X",
    shortName: "Twitter / X",
    category: "Social Video",
    tagline: "Download X (Twitter) videos and GIFs in highest available MP4 quality",
    placeholderUrl: "https://x.com/username/status/1234567890",
    badgeColor:
      "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
    accentGradient: "from-sky-400/20 via-cyan-400/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-sky-50/70 via-stone-50 to-stone-50 dark:from-sky-950/20 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-sky-400/25 via-cyan-400/15 to-transparent dark:from-sky-500/20 dark:via-cyan-500/10",
      heroGradientText:
        "from-stone-900 via-sky-600 to-cyan-500 dark:from-white dark:via-sky-300 dark:to-cyan-300",
      heroTitleAccent: "text-sky-600 dark:text-sky-400",
      badge:
        "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
      primaryButton:
        "bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-lg shadow-sky-600/25 hover:from-sky-500 hover:to-cyan-500 dark:from-sky-600 dark:to-cyan-600 dark:text-white dark:hover:from-sky-500 dark:hover:to-cyan-500",
      inputFocus:
        "focus-within:border-sky-500 focus-within:ring-4 focus-within:ring-sky-500/10 dark:focus-within:border-sky-400/80",
      surfaceTint:
        "border-sky-200/70 bg-sky-50/40 dark:border-sky-900/40 dark:bg-sky-950/15",
      iconBg:
        "bg-sky-100 text-sky-700 dark:bg-sky-500/25 dark:text-sky-200",
      iconText: "text-sky-600 dark:text-sky-300",
      stepBadge:
        "bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-200",
      savePill:
        "bg-sky-100 text-sky-800 dark:bg-sky-500/25 dark:text-sky-100",
      cardHover: "hover:border-sky-400 dark:hover:border-sky-500/60",
      infoBanner:
        "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-200",
      infoIcon: "text-sky-600 dark:text-sky-400",
      navActive:
        "bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-200",
    },
    hostnames: [
      "twitter.com",
      "x.com",
      "mobile.twitter.com",
      "fxtwitter.com",
      "vxtwitter.com",
      "fixupx.com",
      "t.co",
    ],
    supportedFormats: ["MP4 1080p", "MP4 720p", "MP4 480p", "X GIFs (MP4)"],
    seo: {
      title: "Twitter / X Video Downloader - Save X Videos & GIFs Online",
      description:
        "Download Twitter (X) videos and GIFs in HD MP4 format for free. Works with both x.com and twitter.com post links on mobile and desktop.",
      keywords: [
        "twitter video downloader",
        "x video downloader",
        "download twitter gif",
        "save x video mp4",
      ],
      h1: "Twitter (X) Video & GIF Downloader",
      subtitle:
        "Paste any x.com or twitter.com post link to extract all MP4 video and GIF resolutions.",
    },
    features: [
      {
        title: "Supports x.com & twitter.com",
        description:
          "Automatically recognizes both legacy twitter.com links and modern x.com status URLs.",
      },
      {
        title: "All Resolution Variants",
        description:
          "Pick between full HD 1080p for editing or lightweight 480p for quick mobile sharing.",
      },
      {
        title: "Twitter GIF Support",
        description:
          "Saves looping X GIF posts as universally playable MP4 files.",
      },
      {
        title: "Clean Metadata Preview",
        description:
          "Preview the post author, thumbnail, and duration before downloading.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the X / Twitter Post URL",
        description:
          "Click the Share icon on any public tweet containing a video or GIF and choose Copy Link.",
      },
      {
        title: "Analyze the Post",
        description:
          "Paste the link into the input bar above and press Fetch Media.",
      },
      {
        title: "Pick Your Resolution",
        description:
          "Click Download on your preferred MP4 quality to save it locally.",
      },
    ],
    faqs: [
      {
        question: "Can I download videos from private X accounts?",
        answer:
          "No. Only publicly accessible tweets and posts can be fetched by automated extractors.",
      },
      {
        question: "Why are Twitter GIFs downloaded as MP4?",
        answer:
          "Twitter converts uploaded GIFs into looping MP4 video streams on their servers for better compression and quality.",
      },
      {
        question: "Do x.com links work the same as twitter.com?",
        answer:
          "Yes, both domains are supported seamlessly.",
      },
    ],
  },
  {
    id: "instagram",
    slug: "instagram-downloader",
    name: "Instagram",
    shortName: "Instagram",
    category: "Social Video",
    tagline: "Save Instagram Reels, video posts, and IGTV in original HD quality",
    placeholderUrl: "https://www.instagram.com/reel/C0ExampleReel/",
    badgeColor:
      "border-pink-200 bg-gradient-to-r from-fuchsia-50 via-pink-50 to-amber-50 text-pink-700 dark:border-pink-500/30 dark:from-fuchsia-500/15 dark:via-pink-500/15 dark:to-amber-500/15 dark:text-pink-300",
    accentGradient: "from-fuchsia-500/20 via-pink-500/15 to-amber-500/10",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-pink-50/80 via-stone-50 to-stone-50 dark:from-fuchsia-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-fuchsia-500/25 via-pink-500/20 to-amber-400/15 dark:from-fuchsia-500/25 dark:via-pink-500/15 dark:to-amber-500/10",
      heroGradientText:
        "from-purple-600 via-pink-600 to-amber-500 dark:from-fuchsia-400 dark:via-pink-400 dark:to-amber-300",
      heroTitleAccent: "text-pink-600 dark:text-pink-400",
      badge:
        "border-pink-200 bg-gradient-to-r from-fuchsia-50 via-pink-50 to-amber-50 text-pink-700 dark:border-pink-500/30 dark:from-fuchsia-500/15 dark:via-pink-500/15 dark:to-amber-500/15 dark:text-pink-300",
      primaryButton:
        "bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white shadow-lg shadow-pink-600/25 hover:from-purple-500 hover:via-pink-500 hover:to-amber-400",
      inputFocus:
        "focus-within:border-pink-500 focus-within:ring-4 focus-within:ring-pink-500/10 dark:focus-within:border-pink-400/80",
      surfaceTint:
        "border-pink-200/70 bg-gradient-to-br from-fuchsia-50/40 via-pink-50/40 to-amber-50/40 dark:border-pink-900/40 dark:from-fuchsia-950/15 dark:via-pink-950/15 dark:to-amber-950/10",
      iconBg:
        "bg-pink-100 text-pink-700 dark:bg-pink-500/25 dark:text-pink-200",
      iconText: "text-pink-600 dark:text-pink-300",
      stepBadge:
        "bg-gradient-to-br from-fuchsia-100 to-amber-100 text-pink-800 dark:from-fuchsia-500/25 dark:to-amber-500/25 dark:text-pink-200",
      savePill:
        "bg-pink-100 text-pink-800 dark:bg-pink-500/25 dark:text-pink-100",
      cardHover: "hover:border-pink-400 dark:hover:border-pink-500/60",
      infoBanner:
        "border-pink-200 bg-pink-50 text-pink-900 dark:border-pink-500/30 dark:bg-pink-500/10 dark:text-pink-200",
      infoIcon: "text-pink-600 dark:text-pink-400",
      navActive:
        "bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-200",
    },
    hostnames: ["instagram.com", "instagr.am"],
    supportedFormats: ["Reels MP4", "Video Posts", "Audio Track", "Original HD"],
    seo: {
      title: "Instagram Reels & Video Downloader - Save IG Videos HD",
      description:
        "Download Instagram Reels and public video posts in HD MP4 without watermarks. Fast, free, and works directly in your mobile or desktop browser.",
      keywords: [
        "instagram downloader",
        "instagram reels downloader",
        "download ig video",
        "save instagram reel mp4",
      ],
      h1: "Instagram Reels & Video Downloader",
      subtitle:
        "Save public Instagram Reels and video posts in crisp original MP4 quality without watermarks.",
    },
    features: [
      {
        title: "Watermark-Free Reels",
        description:
          "Fetches the clean source MP4 directly without overlaid handles or screen-recording artifacts.",
      },
      {
        title: "Posts & Reels Supported",
        description:
          "Works with /reel/, /p/, and /tv/ public Instagram URLs.",
      },
      {
        title: "Fast Direct Streaming",
        description:
          "Streams directly to your Downloads folder with proper MP4 filenames.",
      },
      {
        title: "No Instagram Login Required",
        description:
          "Never asks for your Instagram password or account credentials for public Reels.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Reel or Post Link",
        description:
          "Tap the three-dot menu or Share button on an Instagram Reel and select Copy Link.",
      },
      {
        title: "Paste Into SocialSnap",
        description:
          "Paste the URL above and click Fetch Media to retrieve the video stream.",
      },
      {
        title: "Save to Camera Roll / PC",
        description:
          "Tap Download MP4 to save the Reel straight to your device.",
      },
    ],
    faqs: [
      {
        question: "Can I download Reels without logging into Instagram?",
        answer:
          "Yes, for public accounts. Note that Instagram occasionally rate-limits server IPs; configuring cookies on your server improves reliability for heavy traffic.",
      },
      {
        question: "Are downloaded Reels free of watermarks?",
        answer:
          "Yes, SocialSnap fetches the raw video stream served by Instagram.",
      },
      {
        question: "Does this work for private Instagram profiles?",
        answer:
          "No, private profiles and restricted content cannot be accessed.",
      },
    ],
  },
  {
    id: "mega",
    slug: "mega-downloader",
    name: "Mega",
    shortName: "Mega.nz",
    category: "Cloud Storage",
    tagline: "Inspect Mega.nz public file links, decrypt filenames, and download files",
    placeholderUrl: "https://mega.nz/file/ExampleId#ExampleDecryptionKey",
    badgeColor:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    accentGradient: "from-rose-600/20 via-orange-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-rose-50/80 via-stone-50 to-stone-50 dark:from-rose-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-rose-500/25 via-orange-500/15 to-transparent dark:from-rose-600/20 dark:via-orange-500/10",
      heroGradientText:
        "from-rose-700 via-red-600 to-orange-500 dark:from-rose-400 dark:via-red-400 dark:to-orange-300",
      heroTitleAccent: "text-rose-600 dark:text-rose-400",
      badge:
        "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
      primaryButton:
        "bg-gradient-to-r from-rose-700 via-red-600 to-orange-600 text-white shadow-lg shadow-rose-600/25 hover:from-rose-600 hover:via-red-500 hover:to-orange-500",
      inputFocus:
        "focus-within:border-rose-500 focus-within:ring-4 focus-within:ring-rose-500/10 dark:focus-within:border-rose-400/80",
      surfaceTint:
        "border-rose-200/70 bg-rose-50/40 dark:border-rose-900/40 dark:bg-rose-950/15",
      iconBg:
        "bg-rose-100 text-rose-700 dark:bg-rose-500/25 dark:text-rose-200",
      iconText: "text-rose-600 dark:text-rose-300",
      stepBadge:
        "bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-200",
      savePill:
        "bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100",
      cardHover: "hover:border-rose-400 dark:hover:border-rose-500/60",
      infoBanner:
        "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200",
      infoIcon: "text-rose-600 dark:text-rose-400",
      navActive:
        "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-200",
    },
    hostnames: ["mega.nz", "mega.co.nz"],
    supportedFormats: ["Public Files", "Encrypted Metadata Decryption", "Direct Stream"],
    seo: {
      title: "Mega.nz Downloader - Inspect & Download Mega File Links",
      description:
        "Inspect public Mega.nz file links, view decrypted file names and sizes, and fetch Mega downloads cleanly from your browser.",
      keywords: [
        "mega downloader",
        "mega.nz file downloader",
        "download mega link online",
      ],
      h1: "Mega.nz File Inspector & Downloader",
      subtitle:
        "Paste a full Mega.nz file URL (including the #key fragment) to verify the filename, size, and download stream.",
    },
    features: [
      {
        title: "Client-Safe Key Handling",
        description:
          "Reads the #key URL fragment in-app to decrypt Mega file attributes (name & size) via Mega's public JSON API.",
      },
      {
        title: "File Size Verification",
        description:
          "Displays exact file size and original filename before downloading.",
      },
      {
        title: "Pluggable Mega Worker Support",
        description:
          "Supports optional MEGA_EXTRACTOR_URL for high-throughput server decryption pipelines.",
      },
      {
        title: "Clean Browser Experience",
        description:
          "Supports both modern mega.nz/file/ URLs and legacy mega.co.nz/#! links.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Full Mega URL",
        description:
          "Make sure to include the full URL along with the #decryptionKey after the hash symbol.",
      },
      {
        title: "Inspect File Attributes",
        description:
          "Paste the link above to query Mega's API and reveal the file name and exact size.",
      },
      {
        title: "Download Your File",
        description:
          "Start the download directly or route through your configured Mega worker.",
      },
    ],
    faqs: [
      {
        question: "Why must I include the # part of a Mega.nz link?",
        answer:
          "Mega uses end-to-end encryption. The string after # is the decryption key required to read the file name and decrypt the file bytes.",
      },
      {
        question: "Are Mega folders supported?",
        answer:
          "Single public file links (mega.nz/file/...) are inspected natively via Mega's public API. Folder decryption and large quota-managed downloads can be connected via MEGA_EXTRACTOR_URL.",
      },
    ],
    technicalNote:
      "Note: Mega encrypts file contents with AES-CTR using the #key fragment. Single-file metadata & streaming are built in; large/folder downloads can optionally be routed via MEGA_EXTRACTOR_URL.",
  },
  {
    id: "tiktok",
    slug: "tiktok-downloader",
    name: "TikTok",
    shortName: "TikTok",
    category: "Social Video",
    tagline: "Download TikTok videos without watermarks and extract TikTok MP3 audio",
    placeholderUrl: "https://www.tiktok.com/@username/video/1234567890",
    badgeColor:
      "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/20 dark:text-teal-200",
    accentGradient: "from-cyan-500/20 via-teal-500/10 to-rose-500/15",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-cyan-50/80 via-stone-50 to-stone-50 dark:from-cyan-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-cyan-500/25 via-teal-400/15 to-rose-500/15 dark:from-cyan-500/25 dark:via-rose-500/15",
      heroGradientText:
        "from-cyan-600 via-teal-500 to-rose-500 dark:from-cyan-300 dark:via-teal-300 dark:to-rose-400",
      heroTitleAccent: "text-cyan-600 dark:text-cyan-300",
      badge:
        "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/20 dark:text-teal-200",
      primaryButton:
        "bg-gradient-to-r from-cyan-600 via-teal-600 to-rose-600 text-white shadow-lg shadow-cyan-600/25 hover:from-cyan-500 hover:via-teal-500 hover:to-rose-500",
      inputFocus:
        "focus-within:border-cyan-500 focus-within:ring-4 focus-within:ring-cyan-500/10 dark:focus-within:border-cyan-400/80",
      surfaceTint:
        "border-cyan-200/70 bg-cyan-50/40 dark:border-cyan-900/40 dark:bg-cyan-950/15",
      iconBg:
        "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/25 dark:text-cyan-200",
      iconText: "text-cyan-700 dark:text-cyan-300",
      stepBadge:
        "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/25 dark:text-cyan-200",
      savePill:
        "bg-cyan-100 text-cyan-800 dark:bg-cyan-500/25 dark:text-cyan-100",
      cardHover: "hover:border-cyan-400 dark:hover:border-cyan-400/70",
      infoBanner:
        "border-cyan-200 bg-cyan-50 text-cyan-900 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-100",
      infoIcon: "text-cyan-600 dark:text-cyan-300",
      navActive:
        "bg-cyan-100 text-cyan-900 dark:bg-cyan-500/25 dark:text-cyan-100",
    },
    hostnames: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com", "m.tiktok.com"],
    supportedFormats: ["No-Watermark MP4", "HD Video", "TikTok Audio MP3"],
    seo: {
      title: "TikTok Video Downloader - Save TikTok MP4 Without Watermark",
      description:
        "Download TikTok videos in HD MP4 without watermarks and extract TikTok MP3 sounds. Works with tiktok.com, vm.tiktok.com, and vt.tiktok.com links.",
      keywords: [
        "tiktok downloader",
        "download tiktok video without watermark",
        "tiktok to mp4",
        "tiktok mp3 downloader",
      ],
      h1: "TikTok Video & Audio Downloader",
      subtitle:
        "Paste any TikTok video or short link to download clean HD MP4 video or MP3 audio.",
    },
    features: [
      {
        title: "Clean HD MP4 Streams",
        description:
          "Fetches the highest-bitrate TikTok video source available without screen-recording loss.",
      },
      {
        title: "Shortlinks Supported",
        description:
          "Works with full tiktok.com/@user/video/... URLs as well as vm.tiktok.com and vt.tiktok.com.",
      },
      {
        title: "MP3 Sound Extraction",
        description:
          "Save trending TikTok audio tracks and voiceovers directly as MP3.",
      },
      {
        title: "Works on Mobile & Desktop",
        description:
          "Responsive browser interface for iOS Safari, Android Chrome, Windows, and macOS.",
      },
    ],
    howToSteps: [
      {
        title: "Copy TikTok Video Link",
        description:
          "Open TikTok, tap Share on the video, and choose Copy Link.",
      },
      {
        title: "Paste & Fetch",
        description:
          "Paste the link above and click Fetch Media to inspect available formats.",
      },
      {
        title: "Save MP4 or MP3",
        description:
          "Click Save on your preferred video resolution or MP3 audio track.",
      },
    ],
    faqs: [
      {
        question: "Do vm.tiktok.com and vt.tiktok.com share links work?",
        answer:
          "Yes. Both mobile short links and full desktop TikTok URLs are supported.",
      },
      {
        question: "Can I extract just the audio from a TikTok?",
        answer:
          "Yes, choose Audio Only (MP3) after fetching the video.",
      },
    ],
  },
  {
    id: "reddit",
    slug: "reddit-downloader",
    name: "Reddit",
    shortName: "Reddit",
    category: "Social Video",
    tagline: "Download Reddit videos with audio merged (v.redd.it) in HD MP4",
    placeholderUrl: "https://www.reddit.com/r/videos/comments/example/title/",
    badgeColor:
      "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-200",
    accentGradient: "from-orange-500/20 via-red-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-orange-50/80 via-stone-50 to-stone-50 dark:from-orange-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-orange-500/25 via-red-500/15 to-transparent dark:from-orange-500/25 dark:via-red-500/10",
      heroGradientText:
        "from-orange-600 via-red-600 to-amber-500 dark:from-orange-400 dark:via-red-400 dark:to-amber-300",
      heroTitleAccent: "text-orange-600 dark:text-orange-400",
      badge:
        "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-200",
      primaryButton:
        "bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg shadow-orange-600/25 hover:from-orange-500 hover:to-red-500",
      inputFocus:
        "focus-within:border-orange-500 focus-within:ring-4 focus-within:ring-orange-500/10 dark:focus-within:border-orange-400/80",
      surfaceTint:
        "border-orange-200/70 bg-orange-50/40 dark:border-orange-900/40 dark:bg-orange-950/15",
      iconBg:
        "bg-orange-100 text-orange-800 dark:bg-orange-500/25 dark:text-orange-200",
      iconText: "text-orange-600 dark:text-orange-300",
      stepBadge:
        "bg-orange-100 text-orange-800 dark:bg-orange-500/25 dark:text-orange-200",
      savePill:
        "bg-orange-100 text-orange-800 dark:bg-orange-500/25 dark:text-orange-100",
      cardHover: "hover:border-orange-400 dark:hover:border-orange-400/70",
      infoBanner:
        "border-orange-200 bg-orange-50 text-orange-900 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-100",
      infoIcon: "text-orange-600 dark:text-orange-300",
      navActive:
        "bg-orange-100 text-orange-900 dark:bg-orange-500/25 dark:text-orange-100",
    },
    hostnames: ["reddit.com", "old.reddit.com", "redd.it", "v.redd.it"],
    supportedFormats: ["MP4 with Audio", "1080p / 720p", "GIF / MP4", "MP3 Audio"],
    seo: {
      title: "Reddit Video Downloader - Download Reddit Videos With Sound (MP4)",
      description:
        "Download Reddit videos with audio merged into a single HD MP4 file. Supports reddit.com, old.reddit.com, redd.it, and v.redd.it links.",
      keywords: [
        "reddit video downloader",
        "download reddit video with sound",
        "v.redd.it downloader",
        "reddit to mp4",
      ],
      h1: "Reddit Video & Audio Downloader",
      subtitle:
        "Paste any Reddit post or v.redd.it link to download MP4 videos with sound automatically merged.",
    },
    features: [
      {
        title: "Automatic Audio + Video Merge",
        description:
          "Reddit stores v.redd.it video and audio separately—SocialSnap merges both with FFmpeg so your MP4 has sound.",
      },
      {
        title: "All Reddit URL Formats",
        description:
          "Works with www.reddit.com, old.reddit.com, redd.it shortlinks, and direct v.redd.it URLs.",
      },
      {
        title: "Multiple Quality Options",
        description:
          "Pick 1080p, 720p, 480p, or extract audio-only MP3.",
      },
      {
        title: "Zero Watermarks",
        description:
          "Clean original video stream without Reddit mobile share overlays.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Reddit Post Link",
        description:
          "Open any public Reddit video post, tap Share, and select Copy Link.",
      },
      {
        title: "Fetch Video & Audio Streams",
        description:
          "Paste the link above and click Fetch Media.",
      },
      {
        title: "Save Merged MP4",
        description:
          "Click Save on your desired quality to download an MP4 with full sound.",
      },
    ],
    faqs: [
      {
        question: "Why do Reddit videos downloaded elsewhere have no sound?",
        answer:
          "Reddit splits v.redd.it video and audio into separate DASH streams. SocialSnap automatically merges them with FFmpeg on the server.",
      },
      {
        question: "Are private or quarantined subreddits supported?",
        answer:
          "Only publicly accessible Reddit posts can be extracted.",
      },
    ],
  },
  {
    id: "pinterest",
    slug: "pinterest-downloader",
    name: "Pinterest",
    shortName: "Pinterest",
    category: "Social Video",
    tagline: "Download Pinterest images in original resolution, animated GIFs, and Pin videos",
    placeholderUrl: "https://www.pinterest.com/pin/1234567890/",
    badgeColor:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/20 dark:text-red-200",
    accentGradient: "from-red-600/20 via-rose-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-red-50/80 via-stone-50 to-stone-50 dark:from-red-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-red-600/25 via-rose-500/15 to-transparent dark:from-red-600/25 dark:via-rose-500/10",
      heroGradientText:
        "from-red-700 via-rose-600 to-red-500 dark:from-red-400 dark:via-rose-400 dark:to-red-300",
      heroTitleAccent: "text-red-700 dark:text-red-400",
      badge:
        "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/20 dark:text-red-200",
      primaryButton:
        "bg-gradient-to-r from-red-700 to-rose-600 text-white shadow-lg shadow-red-700/25 hover:from-red-600 hover:to-rose-500",
      inputFocus:
        "focus-within:border-red-600 focus-within:ring-4 focus-within:ring-red-600/10 dark:focus-within:border-red-400/80",
      surfaceTint:
        "border-red-200/70 bg-red-50/40 dark:border-red-900/40 dark:bg-red-950/15",
      iconBg:
        "bg-red-100 text-red-800 dark:bg-red-500/25 dark:text-red-200",
      iconText: "text-red-700 dark:text-red-300",
      stepBadge:
        "bg-red-100 text-red-800 dark:bg-red-500/25 dark:text-red-200",
      savePill:
        "bg-red-100 text-red-800 dark:bg-red-500/25 dark:text-red-100",
      cardHover: "hover:border-red-400 dark:hover:border-red-400/70",
      infoBanner:
        "border-red-200 bg-red-50 text-red-900 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-100",
      infoIcon: "text-red-600 dark:text-red-300",
      navActive:
        "bg-red-100 text-red-900 dark:bg-red-500/25 dark:text-red-100",
    },
    hostnames: [
      "pinterest.com",
      "pin.it",
      "in.pinterest.com",
      "uk.pinterest.com",
      "pinterest.co.uk",
      "pinterest.ca",
      "pinterest.de",
      "pinterest.fr",
      "pinterest.es",
      "pinterest.it",
      "pinterest.jp",
      "pinterest.com.au",
      "pinterest.com.mx",
      "pinterest.pt",
      "pinterest.kr",
    ],
    supportedFormats: ["Original JPG / PNG", "Animated GIF", "Pin Video MP4"],
    seo: {
      title: "Pinterest Image, GIF & Video Downloader - Save Original Pins",
      description:
        "Download high-resolution Pinterest images, animated GIFs, and video Pins online. Supports pinterest.com and pin.it shortlinks on all devices.",
      keywords: [
        "pinterest downloader",
        "pinterest image downloader",
        "pinterest gif downloader",
        "download pinterest video",
      ],
      h1: "Pinterest Image, GIF & Video Downloader",
      subtitle:
        "Paste any Pinterest Pin or pin.it link to save original-resolution images, animated GIFs, or HD MP4 videos.",
    },
    features: [
      {
        title: "Original-Resolution Images",
        description:
          "Automatically upgrades thumbnail previews to full i.pinimg.com/originals resolution when available.",
      },
      {
        title: "Animated GIF Pins",
        description:
          "Detects and saves Pinterest GIF animations directly as clean .gif files.",
      },
      {
        title: "Video Pins in MP4",
        description:
          "Also extracts Idea Pins and Video Pins into playable MP4 files.",
      },
      {
        title: "pin.it Shortlinks Ready",
        description:
          "Safely resolves pin.it short URLs to the underlying Pin automatically.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Pin URL",
        description:
          "Open any Pinterest Pin, tap Share, and copy the pinterest.com or pin.it link.",
      },
      {
        title: "Inspect the Pin",
        description:
          "Paste the URL above and click Fetch Media to detect images, GIFs, or video.",
      },
      {
        title: "Save to Your Device",
        description:
          "Click Save to download the original image, GIF, or MP4 file.",
      },
    ],
    faqs: [
      {
        question: "Can I download animated GIFs from Pinterest?",
        answer:
          "Yes. When a Pin contains an animated GIF, SocialSnap detects the .gif asset and offers a direct Download Animated GIF option.",
      },
      {
        question: "Do regional Pinterest domains (like in.pinterest.com) and pin.it work?",
        answer:
          "Yes, regional subdomains and pin.it short links are both supported.",
      },
    ],
  },
  {
    id: "threads",
    slug: "threads-downloader",
    name: "Threads",
    shortName: "Threads",
    category: "Social Video",
    tagline: "Save Threads app videos and high-resolution post images from threads.net",
    placeholderUrl: "https://www.threads.net/@username/post/ExamplePostId",
    badgeColor:
      "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/20 dark:text-violet-200",
    accentGradient: "from-violet-500/20 via-stone-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-violet-50/75 via-stone-50 to-stone-50 dark:from-violet-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-violet-500/20 via-purple-500/15 to-transparent dark:from-violet-500/20 dark:via-purple-500/10",
      heroGradientText:
        "from-neutral-900 via-violet-700 to-purple-600 dark:from-white dark:via-violet-300 dark:to-purple-300",
      heroTitleAccent: "text-violet-700 dark:text-violet-300",
      badge:
        "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/20 dark:text-violet-200",
      primaryButton:
        "bg-gradient-to-r from-neutral-900 via-violet-700 to-purple-700 text-white shadow-lg shadow-violet-700/25 hover:from-neutral-800 hover:via-violet-600 hover:to-purple-600 dark:from-violet-600 dark:to-purple-600 dark:text-white dark:hover:from-violet-500 dark:hover:to-purple-500",
      inputFocus:
        "focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/10 dark:focus-within:border-violet-400/80",
      surfaceTint:
        "border-violet-200/70 bg-violet-50/40 dark:border-violet-900/40 dark:bg-violet-950/15",
      iconBg:
        "bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200",
      iconText: "text-violet-700 dark:text-violet-300",
      stepBadge:
        "bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-200",
      savePill:
        "bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-100",
      cardHover: "hover:border-violet-400 dark:hover:border-violet-400/70",
      infoBanner:
        "border-violet-200 bg-violet-50 text-violet-900 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-100",
      infoIcon: "text-violet-600 dark:text-violet-300",
      navActive:
        "bg-violet-100 text-violet-900 dark:bg-violet-500/25 dark:text-violet-100",
    },
    hostnames: ["threads.net", "threads.com"],
    supportedFormats: ["Threads Video MP4", "Post Images", "Audio Track"],
    seo: {
      title: "Threads Video & Image Downloader - Save Threads App Media",
      description:
        "Download videos and images from Meta Threads (threads.net and threads.com) in clean HD quality directly in your browser.",
      keywords: [
        "threads downloader",
        "threads video downloader",
        "download threads image",
        "threads.net video saver",
      ],
      h1: "Threads Video & Image Downloader",
      subtitle:
        "Paste any public Threads post URL (threads.net or threads.com) to save HD videos and images.",
    },
    features: [
      {
        title: "Videos & Images Supported",
        description:
          "Extracts both Threads MP4 video posts and standalone post images cleanly.",
      },
      {
        title: "threads.net & threads.com",
        description:
          "Recognizes both Meta Threads domain variants automatically.",
      },
      {
        title: "No App Login Needed",
        description:
          "Inspect and download public Threads media without signing into your Threads account.",
      },
      {
        title: "Fast Browser Saving",
        description:
          "Streams directly to your device with clean filenames.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Threads Post URL",
        description:
          "Tap Share on any public Threads post and choose Copy Link.",
      },
      {
        title: "Fetch Post Media",
        description:
          "Paste the link above and click Fetch Media.",
      },
      {
        title: "Save Video or Image",
        description:
          "Click Save to download the MP4 video or image file.",
      },
    ],
    faqs: [
      {
        question: "Can I download both videos and photos from Threads?",
        answer:
          "Yes, SocialSnap checks video streams first and falls back to public post images automatically.",
      },
      {
        question: "Do private Threads accounts work?",
        answer:
          "No, only public Threads posts can be downloaded.",
      },
    ],
  },
  {
    id: "dailymotion",
    slug: "dailymotion-downloader",
    name: "Dailymotion",
    shortName: "Dailymotion",
    category: "Social Video",
    tagline: "Download Dailymotion videos in 1080p, 720p, and 480p MP4 or MP3 audio",
    placeholderUrl: "https://www.dailymotion.com/video/x8example",
    badgeColor:
      "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/20 dark:text-teal-200",
    accentGradient: "from-teal-500/20 via-cyan-500/10 to-transparent",
    theme: {
      pageBackdrop:
        "bg-gradient-to-b from-teal-50/80 via-stone-50 to-stone-50 dark:from-teal-950/25 dark:via-neutral-950 dark:to-neutral-950",
      heroGlow:
        "from-teal-500/25 via-cyan-500/15 to-transparent dark:from-teal-500/25 dark:via-cyan-500/10",
      heroGradientText:
        "from-teal-700 via-cyan-600 to-emerald-500 dark:from-teal-300 dark:via-cyan-300 dark:to-emerald-300",
      heroTitleAccent: "text-teal-700 dark:text-teal-300",
      badge:
        "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/20 dark:text-teal-200",
      primaryButton:
        "bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg shadow-teal-600/25 hover:from-teal-500 hover:to-cyan-500",
      inputFocus:
        "focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10 dark:focus-within:border-teal-400/80",
      surfaceTint:
        "border-teal-200/70 bg-teal-50/40 dark:border-teal-900/40 dark:bg-teal-950/15",
      iconBg:
        "bg-teal-100 text-teal-800 dark:bg-teal-500/25 dark:text-teal-200",
      iconText: "text-teal-700 dark:text-teal-300",
      stepBadge:
        "bg-teal-100 text-teal-800 dark:bg-teal-500/25 dark:text-teal-200",
      savePill:
        "bg-teal-100 text-teal-800 dark:bg-teal-500/25 dark:text-teal-100",
      cardHover: "hover:border-teal-400 dark:hover:border-teal-400/70",
      infoBanner:
        "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-100",
      infoIcon: "text-teal-600 dark:text-teal-300",
      navActive:
        "bg-teal-100 text-teal-900 dark:bg-teal-500/25 dark:text-teal-100",
    },
    hostnames: ["dailymotion.com", "dai.ly"],
    supportedFormats: ["MP4 1080p", "MP4 720p", "MP4 480p", "MP3 Audio"],
    seo: {
      title: "Dailymotion Video Downloader - Save HD MP4 & MP3 Online",
      description:
        "Download Dailymotion videos in 1080p, 720p, and 480p MP4 or extract MP3 audio. Supports dailymotion.com and dai.ly short links.",
      keywords: [
        "dailymotion downloader",
        "dailymotion video downloader",
        "dailymotion to mp4",
        "dai.ly downloader",
      ],
      h1: "Dailymotion Video Downloader",
      subtitle:
        "Paste any Dailymotion or dai.ly link to download HD MP4 videos or MP3 audio cleanly.",
    },
    features: [
      {
        title: "HD 1080p & 720p MP4",
        description:
          "Extracts all available Dailymotion video resolutions and merges streams cleanly.",
      },
      {
        title: "Supports dai.ly Links",
        description:
          "Works with both full dailymotion.com/video/... URLs and dai.ly short links.",
      },
      {
        title: "MP3 Audio Extraction",
        description:
          "Convert talks, interviews, or music clips into clean MP3 files.",
      },
      {
        title: "Encrypted Download Tokens",
        description:
          "All stream requests use AES-256-GCM encrypted server tokens.",
      },
    ],
    howToSteps: [
      {
        title: "Copy the Dailymotion Link",
        description:
          "Copy the video URL from dailymotion.com or tap Share for a dai.ly link.",
      },
      {
        title: "Load Video Formats",
        description:
          "Paste the link above and click Fetch Media.",
      },
      {
        title: "Download MP4 or MP3",
        description:
          "Choose 1080p, 720p, or MP3 and save it to your device.",
      },
    ],
    faqs: [
      {
        question: "Do dai.ly short URLs work?",
        answer:
          "Yes, both dailymotion.com and dai.ly links are supported.",
      },
      {
        question: "Can I download Dailymotion videos in HD?",
        answer:
          "Yes, all available resolutions up to 1080p/4K (depending on the source upload) are listed.",
      },
    ],
  },
];

export const PLATFORM_BY_ID: Record<PlatformId, PlatformConfig> = PLATFORMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PlatformId, PlatformConfig>
);

export const PLATFORM_BY_SLUG: Record<string, PlatformConfig> = PLATFORMS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<string, PlatformConfig>
);
