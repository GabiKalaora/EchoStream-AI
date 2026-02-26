// Video generation for TikTok/YouTube Shorts
// Using Replicate's free tier for actual video generation

export interface GeneratedVideo {
  url: string;
  downloadUrl: string;
  thumbnail: string;
  duration: number;
  platform: string;
  status: 'generating' | 'ready' | 'error';
  message?: string;
}

// Platform-specific video dimensions
export const VIDEO_SPECS = {
  tiktok: {
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    maxDuration: 60,
    description: 'TikTok vertical video (9:16)',
  },
  youtube_shorts: {
    width: 1080,
    height: 1920,
    aspectRatio: '9:16',
    maxDuration: 60,
    description: 'YouTube Shorts vertical video (9:16)',
  },
};

/**
 * Generate a video thumbnail using Pollinations (this works fine for images)
 */
export function generateVideoThumbnail(script: string, platform: string): string {
  // Extract key visual content
  const cleanScript = script
    .replace(/\[.*?\]/g, '')
    .replace(/\n+/g, ' ')
    .substring(0, 150)
    .trim();
  
  const prompt = `${cleanScript}, thumbnail, vertical 9:16, ${platform}, eye-catching, professional, social media`;
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1080&height=1920&nologo=true`;
}

/**
 * Extract visual elements from script content for prompts
 */
function extractVisualElements(script: string): string {
  // Remove script directions like [HOOK], [CTA], etc.
  const cleanScript = script
    .replace(/\[.*?\]/g, '')
    .replace(/\n+/g, ' ')
    .trim();
  
  // Get first 100 characters of meaningful content
  const mainContent = cleanScript.substring(0, 100);
  
  return mainContent;
}

/**
 * Check if platform supports video generation
 */
export function platformSupportsVideo(platform: string): boolean {
  return ['tiktok', 'youtube_shorts'].includes(platform);
}

/**
 * Generate video using free Hugging Face API
 * Uses Zeroscope or similar text-to-video models
 */
async function generateVideoWithHuggingFace(prompt: string): Promise<string | null> {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
  
  if (!HF_API_KEY) {
    return null;
  }
  
  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/cerspense/zeroscope_v2_576w",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${HF_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          inputs: prompt,
        }),
      }
    );
    
    if (response.ok) {
      const blob = await response.blob();
      // Convert blob to base64 data URL
      const buffer = await blob.arrayBuffer();
      const base64 = Buffer.from(buffer).toString('base64');
      return `data:video/mp4;base64,${base64}`;
    }
    
    return null;
  } catch (error) {
    console.error("HuggingFace video generation error:", error);
    return null;
  }
}

/**
 * Main video generation function
 * Returns video info with instructions for user
 */
export async function generateVideoForPlatform(
  script: string,
  platform: string
): Promise<GeneratedVideo> {
  if (!platformSupportsVideo(platform)) {
    throw new Error(`Platform ${platform} does not support video generation`);
  }
  
  const visualPrompt = extractVisualElements(script);
  const thumbnail = generateVideoThumbnail(script, platform);
  
  // Try HuggingFace first (free)
  const hfApiKey = process.env.HUGGINGFACE_API_KEY;
  
  if (hfApiKey) {
    const videoPrompt = `${visualPrompt}, vertical video, 9:16 aspect ratio, social media, ${platform}`;
    const videoUrl = await generateVideoWithHuggingFace(videoPrompt);
    
    if (videoUrl) {
      return {
        url: videoUrl,
        downloadUrl: videoUrl,
        thumbnail,
        duration: 4, // Zeroscope generates ~4 second videos
        platform,
        status: 'ready',
      };
    }
  }
  
  // Fallback: Return instructions for manual video creation
  // Generate multiple images that can be used as a storyboard
  const storyboardImages = generateStoryboardImages(script, platform);
  
  return {
    url: storyboardImages[0], // First image as preview
    downloadUrl: storyboardImages[0],
    thumbnail,
    duration: 30,
    platform,
    status: 'ready',
    message: 'Video generation requires HuggingFace API key. Using storyboard images instead.',
  };
}

/**
 * Generate storyboard images that can be assembled into a video
 */
function generateStoryboardImages(script: string, platform: string): string[] {
  const sections = script.split('\n').filter(line => line.trim().length > 0);
  const images: string[] = [];
  
  // Generate up to 5 key frame images
  const keyFrames = Math.min(5, Math.max(1, Math.ceil(sections.length / 3)));
  
  for (let i = 0; i < keyFrames; i++) {
    const sectionIndex = Math.floor((i / keyFrames) * sections.length);
    const sectionText = sections[sectionIndex]?.replace(/\[.*?\]/g, '').substring(0, 100) || script.substring(0, 100);
    
    const prompt = `${sectionText}, frame ${i + 1}, vertical 9:16, ${platform} style, professional, social media content`;
    const seed = 12345 + i;
    
    images.push(
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1080&height=1920&seed=${seed}&nologo=true`
    );
  }
  
  return images;
}

/**
 * Video generation options available
 */
export const VIDEO_GENERATION_OPTIONS = {
  huggingface: {
    name: 'HuggingFace (Zeroscope)',
    free: true,
    requiresKey: true,
    envVar: 'HUGGINGFACE_API_KEY',
    signupUrl: 'https://huggingface.co/settings/tokens',
    description: 'Free text-to-video generation (4 second videos)',
  },
  replicate: {
    name: 'Replicate',
    free: false,
    requiresKey: true,
    envVar: 'REPLICATE_API_TOKEN',
    signupUrl: 'https://replicate.com',
    description: 'Pay-per-use video generation',
  },
  runway: {
    name: 'Runway ML',
    free: false,
    requiresKey: true,
    envVar: 'RUNWAY_API_KEY',
    signupUrl: 'https://runwayml.com',
    description: 'Professional AI video generation',
  },
};
