// Platform types
export type Platform =
  | "linkedin"
  | "twitter_thread"
  | "twitter_single"
  | "instagram"
  | "tiktok"
  | "youtube_shorts"
  | "newsletter"
  | "blog_summary";

export type SourceType = "text" | "url" | "youtube" | "file";

export type AIProvider = "groq" | "gemini" | "together" | "openai" | "anthropic";

// Output mode - what type of content to generate
export type OutputMode = "text" | "text_image" | "text_video";

export interface OutputModeConfig {
  id: OutputMode;
  name: string;
  description: string;
  icon: string;
}

export const OUTPUT_MODES: OutputModeConfig[] = [
  {
    id: "text",
    name: "Text Only",
    description: "Generate text content for each platform",
    icon: "FileText",
  },
  {
    id: "text_image",
    name: "Text + Images",
    description: "Generate text and AI-created images",
    icon: "Image",
  },
  {
    id: "text_video",
    name: "Text + Video",
    description: "Generate text and video (for TikTok/YouTube Shorts)",
    icon: "Video",
  },
];

// Platform configuration
export interface PlatformConfig {
  id: Platform;
  name: string;
  icon: string;
  characterLimit: number | null;
  description: string;
  color: string;
}

export const PLATFORMS: PlatformConfig[] = [
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "Linkedin",
    characterLimit: 3000,
    description: "Professional post with hook + story + CTA",
    color: "bg-blue-600",
  },
  {
    id: "twitter_thread",
    name: "Twitter Thread",
    icon: "Twitter",
    characterLimit: 280,
    description: "Numbered thread with 5-10 tweets",
    color: "bg-black",
  },
  {
    id: "twitter_single",
    name: "Tweet",
    icon: "Twitter",
    characterLimit: 280,
    description: "Single punchy tweet",
    color: "bg-black",
  },
  {
    id: "instagram",
    name: "Instagram",
    icon: "Instagram",
    characterLimit: 2200,
    description: "Caption with emojis + hashtags",
    color: "bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500",
  },
  {
    id: "tiktok",
    name: "TikTok Script",
    icon: "Video",
    characterLimit: null,
    description: "60-second spoken script",
    color: "bg-black",
  },
  {
    id: "youtube_shorts",
    name: "YouTube Shorts",
    icon: "Youtube",
    characterLimit: null,
    description: "60-second vertical video script",
    color: "bg-red-600",
  },
  {
    id: "newsletter",
    name: "Newsletter",
    icon: "Mail",
    characterLimit: null,
    description: "Email with subject + preview + body",
    color: "bg-green-600",
  },
  {
    id: "blog_summary",
    name: "Blog Summary",
    icon: "FileText",
    characterLimit: 160,
    description: "SEO meta description",
    color: "bg-orange-500",
  },
];

// API Types
export interface TransformRequest {
  content: string;
  sourceType: SourceType;
  platforms: Platform[];
  options?: TransformOptions;
}

export interface TransformOptions {
  tone?: "professional" | "casual" | "friendly";
  includeHashtags?: boolean;
  includeEmojis?: boolean;
}

export interface TransformResponse {
  id: string;
  originalContent: string;
  transformations: PlatformOutput[];
  createdAt: string;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  width: number;
  height: number;
  isAiGenerated?: boolean;
}

export interface GeneratedVideo {
  url: string;
  duration: number;
  thumbnail?: string;
  message?: string; // Message when video API not available
  storyboardImages?: string[]; // Storyboard images to assemble into video
}

export interface PlatformOutput {
  platform: Platform;
  content: string;
  metadata: {
    characterCount: number;
    hashtags?: string[];
    estimatedReadTime?: number;
    tweetCount?: number;
  };
  // New: optional media attachments
  images?: GeneratedImage[];
  video?: GeneratedVideo;
}

export interface ExtractRequest {
  url: string;
  type: "blog" | "youtube";
}

export interface ExtractResponse {
  title: string;
  content: string;
  metadata: {
    author?: string;
    publishDate?: string;
    wordCount: number;
    duration?: string;
  };
}

// Store types
export interface AppState {
  // Input state
  inputContent: string;
  sourceType: SourceType;
  sourceUrl: string;
  selectedPlatforms: Platform[];
  outputMode: OutputMode;
  
  // Output state
  transformations: PlatformOutput[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setInputContent: (content: string) => void;
  setSourceType: (type: SourceType) => void;
  setSourceUrl: (url: string) => void;
  togglePlatform: (platform: Platform) => void;
  selectAllPlatforms: () => void;
  clearPlatforms: () => void;
  setOutputMode: (mode: OutputMode) => void;
  setTransformations: (transformations: PlatformOutput[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}
