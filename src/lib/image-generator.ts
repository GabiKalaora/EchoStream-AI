// AI Image Generation using Hugging Face Inference API (free tier available)

export interface ImageGenerationRequest {
  prompt: string;
  width?: number;
  height?: number;
  seed?: number;
}

export interface GeneratedImage {
  url: string;
  prompt: string;
  platform: string;
  width?: number;
  height?: number;
}

// Platform-specific image dimensions
export const PLATFORM_IMAGE_SIZES: Record<string, { width: number; height: number; description: string }> = {
  linkedin: { width: 1024, height: 512, description: 'LinkedIn post image (2:1)' },
  tweet: { width: 1024, height: 576, description: 'Twitter single image (16:9)' },
  twitter_thread: { width: 1024, height: 1024, description: 'Twitter carousel (1:1)' },
  instagram: { width: 1024, height: 1024, description: 'Instagram square (1:1)' },
  instagram_story: { width: 576, height: 1024, description: 'Instagram story (9:16)' },
  tiktok_script: { width: 576, height: 1024, description: 'TikTok vertical (9:16)' },
  youtube_shorts: { width: 576, height: 1024, description: 'YouTube Shorts (9:16)' },
  newsletter: { width: 1024, height: 512, description: 'Newsletter header (2:1)' },
  blog_summary: { width: 1024, height: 512, description: 'Blog OG image (2:1)' },
};

// Platform-specific style hints for better image generation
const PLATFORM_STYLE_HINTS: Record<string, string> = {
  linkedin: 'professional, business, corporate, clean, modern office setting',
  tweet: 'eye-catching, social media, trending, modern, digital art style',
  twitter_thread: 'educational, infographic style, clean layout, informative',
  instagram: 'aesthetic, beautiful, lifestyle, high quality photography, trendy',
  tiktok_script: 'vibrant, dynamic, energetic, colorful, youth culture, trendy',
  youtube_shorts: 'thumbnail style, engaging, bold colors, attention-grabbing',
  newsletter: 'editorial, clean, professional, article header style',
  blog_summary: 'blog header, modern, clean design, professional',
};

/**
 * Extract key themes/topics from content for image prompts
 */
function extractKeyThemes(content: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 
    'with', 'by', 'about', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should',
    'may', 'might', 'must', 'shall', 'can', 'need', 'your', 'you', 'this', 'that',
    'these', 'those', 'it', 'its', 'just', 'also', 'more', 'most', 'some', 'any',
    'all', 'each', 'every', 'both', 'few', 'many', 'much', 'other', 'such', 'like',
    'get', 'got', 'make', 'made', 'take', 'here', 'there', 'when', 'where', 'what'
  ]);
  
  // Extract meaningful words
  const words = content
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word));
  
  // Count frequency
  const freq: Record<string, number> = {};
  words.forEach(word => {
    freq[word] = (freq[word] || 0) + 1;
  });
  
  // Sort by frequency and return top words
  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

/**
 * Generate a rich image prompt based on content and platform
 */
export function generateImagePrompt(content: string, platform: string): string {
  const themes = extractKeyThemes(content);
  const styleHint = PLATFORM_STYLE_HINTS[platform] || 'professional, modern';
  
  // Build a descriptive prompt
  const themeDescription = themes.length > 0 
    ? `about ${themes.join(', ')}` 
    : '';
  
  return `A high-quality image ${themeDescription}, ${styleHint}, no text, no watermarks, 4k quality`;
}

/**
 * Generate image using Hugging Face Inference API
 * Uses Stable Diffusion XL - free tier available
 */
export async function generateImageWithHuggingFace(
  prompt: string,
  width: number = 1024,
  height: number = 1024
): Promise<Blob | null> {
  const HF_TOKEN = process.env.HF_TOKEN;
  
  if (!HF_TOKEN) {
    console.warn('HF_TOKEN not set, falling back to placeholder');
    return null;
  }
  
  // Use Stable Diffusion XL - best free model
  const model = 'stabilityai/stable-diffusion-xl-base-1.0';
  
  try {
    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${model}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          inputs: prompt,
          parameters: {
            width: Math.min(width, 1024), // SDXL max is 1024
            height: Math.min(height, 1024),
            num_inference_steps: 25,
            guidance_scale: 7.5,
          },
        }),
      }
    );
    
    if (!response.ok) {
      const error = await response.text();
      console.error('Hugging Face API error:', error);
      return null;
    }
    
    return await response.blob();
  } catch (error) {
    console.error('Hugging Face image generation failed:', error);
    return null;
  }
}

/**
 * Generate a placeholder URL for immediate display while AI generates
 * Using Picsum as reliable fallback
 */
export function generatePollinationsUrl(
  prompt: string, 
  width: number = 1024, 
  height: number = 1024, 
  seed?: number
): string {
  const seedValue = seed || generateSeedFromString(prompt);
  
  // Use Picsum as fallback - always works
  return `https://picsum.photos/seed/${seedValue}/${width}/${height}`;
}

/**
 * Generate a numeric seed from a string (for consistent images per prompt)
 */
function generateSeedFromString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * Generate placeholder image URL (always works)
 */
export function generatePlaceholderUrl(width: number, height: number, text: string = 'Image'): string {
  const cleanText = text.substring(0, 20).replace(/[^a-zA-Z0-9\s]/g, '');
  return `https://via.placeholder.com/${width}x${height}/6366f1/ffffff?text=${encodeURIComponent(cleanText)}`;
}

/**
 * Determine how many images to generate for each platform
 */
export function getImageCountForPlatform(platform: string): number {
  switch (platform) {
    case 'twitter_thread':
      return 2;
    case 'instagram':
      return 1;
    case 'tiktok_script':
    case 'youtube_shorts':
      return 5; // 5 storyboard frames for video
    default:
      return 1;
  }
}

/**
 * Check if a platform supports image generation
 */
export function platformSupportsImages(platform: string): boolean {
  const supported = ['linkedin', 'tweet', 'twitter_thread', 'instagram', 'newsletter', 'blog_summary', 'tiktok_script', 'youtube_shorts'];
  return supported.includes(platform);
}

/**
 * Check if a platform supports video generation (TikTok, YouTube Shorts)
 */
export function platformSupportsVideo(platform: string): boolean {
  const supported = ['tiktok_script', 'youtube_shorts'];
  return supported.includes(platform);
}

/**
 * Generate images for a platform using Hugging Face
 */
export async function generateImagesForPlatform(
  content: string,
  platform: string,
  count: number = 1
): Promise<GeneratedImage[]> {
  const size = PLATFORM_IMAGE_SIZES[platform] || { width: 1024, height: 1024 };
  const images: GeneratedImage[] = [];
  
  for (let i = 0; i < count; i++) {
    const prompt = generateImagePrompt(content, platform);
    const seed = Math.floor(Math.random() * 100000) + i * 1000;
    
    // For now, return placeholder URL - actual HF generation happens server-side
    const url = generatePollinationsUrl(prompt, size.width, size.height, seed);
    
    images.push({
      url,
      prompt,
      platform,
      width: size.width,
      height: size.height,
    });
  }
  
  return images;
}

/**
 * Generate storyboard images for video content (5 frames)
 */
export function generateStoryboardImages(content: string, platform: string): GeneratedImage[] {
  const images: GeneratedImage[] = [];
  const size = PLATFORM_IMAGE_SIZES[platform] || { width: 576, height: 1024 };
  
  // Split content into sections
  const lines = content.split('\n').filter(line => line.trim().length > 10);
  
  for (let i = 0; i < 5; i++) {
    const lineIndex = Math.floor((i / 5) * Math.max(lines.length, 1));
    const lineContent = lines[lineIndex]?.substring(0, 100) || content.substring(0, 100);
    
    const prompt = generateImagePrompt(lineContent, platform);
    const seed = 50000 + i * 1000;
    const url = generatePollinationsUrl(prompt, size.width, size.height, seed);
    
    images.push({
      url,
      prompt,
      platform,
      width: size.width,
      height: size.height,
    });
  }
  
  return images;
}