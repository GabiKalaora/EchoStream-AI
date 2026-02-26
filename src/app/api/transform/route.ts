import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Platform, PlatformOutput, TransformRequest, OutputMode, GeneratedImage } from "@/lib/types";
import { PLATFORM_PROMPTS, SYSTEM_PROMPT, AI_PROVIDERS, AIProvider } from "@/lib/ai-providers";
import { 
  generatePollinationsUrl, 
  generateImagePrompt, 
  generateImageWithHuggingFace,
  PLATFORM_IMAGE_SIZES,
  platformSupportsImages,
  platformSupportsVideo,
  getImageCountForPlatform,
} from "@/lib/image-generator";
import { generateVideoForPlatform } from "@/lib/video-generator";

// Get the configured AI provider
function getAIProvider(): AIProvider {
  const provider = process.env.AI_PROVIDER as AIProvider;
  return provider || "groq";
}

// Transform content using Groq (default - free)
async function transformWithGroq(content: string, platform: Platform): Promise<string> {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  
  const response = await groq.chat.completions.create({
    model: AI_PROVIDERS.groq.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `${PLATFORM_PROMPTS[platform]}\n\nOriginal Content:\n${content}` },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || "";
}

// Transform content using Google Gemini (free)
async function transformWithGemini(content: string, platform: Platform): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "");
  const model = genAI.getGenerativeModel({ model: AI_PROVIDERS.gemini.model });

  const prompt = `${SYSTEM_PROMPT}\n\n${PLATFORM_PROMPTS[platform]}\n\nOriginal Content:\n${content}`;
  const result = await model.generateContent(prompt);
  const response = await result.response;
  
  return response.text();
}

// Transform content using Together AI (free credits)
async function transformWithTogether(content: string, platform: Platform): Promise<string> {
  const together = new OpenAI({
    apiKey: process.env.TOGETHER_API_KEY,
    baseURL: AI_PROVIDERS.together.baseUrl,
  });

  const response = await together.chat.completions.create({
    model: AI_PROVIDERS.together.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `${PLATFORM_PROMPTS[platform]}\n\nOriginal Content:\n${content}` },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || "";
}

// Transform content using OpenAI (paid)
async function transformWithOpenAI(content: string, platform: Platform): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: AI_PROVIDERS.openai.model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `${PLATFORM_PROMPTS[platform]}\n\nOriginal Content:\n${content}` },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || "";
}

// Transform content using Anthropic (paid)
async function transformWithAnthropic(content: string, platform: Platform): Promise<string> {
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const response = await anthropic.messages.create({
    model: AI_PROVIDERS.anthropic.model,
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [
      { role: "user", content: `${PLATFORM_PROMPTS[platform]}\n\nOriginal Content:\n${content}` },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  return textBlock && "text" in textBlock ? textBlock.text : "";
}

// Main transform function that routes to the correct provider
async function transformContent(content: string, platform: Platform): Promise<string> {
  const provider = getAIProvider();

  switch (provider) {
    case "groq":
      return transformWithGroq(content, platform);
    case "gemini":
      return transformWithGemini(content, platform);
    case "together":
      return transformWithTogether(content, platform);
    case "openai":
      return transformWithOpenAI(content, platform);
    case "anthropic":
      return transformWithAnthropic(content, platform);
    default:
      return transformWithGroq(content, platform);
  }
}

// Calculate metadata for the output
function calculateMetadata(content: string, platform: Platform): PlatformOutput["metadata"] {
  const metadata: PlatformOutput["metadata"] = {
    characterCount: content.length,
  };

  // Extract hashtags for Instagram
  if (platform === "instagram") {
    const hashtagMatch = content.match(/#\w+/g);
    if (hashtagMatch) {
      metadata.hashtags = hashtagMatch;
    }
  }

  // Count tweets for Twitter thread
  if (platform === "twitter_thread") {
    const tweets = content.split(/\n\n+/).filter((t) => t.trim().match(/^\d+\//));
    metadata.tweetCount = tweets.length;
  }

  // Estimate read time for newsletter
  if (platform === "newsletter") {
    const words = content.split(/\s+/).length;
    metadata.estimatedReadTime = Math.ceil(words / 200); // ~200 WPM
  }

  return metadata;
}

export async function POST(request: NextRequest) {
  try {
    const body: TransformRequest = await request.json();
    const { content, platforms } = body;

    if (!content || !platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: "Content and platforms are required" },
        { status: 400 }
      );
    }

    // Check for API key
    const provider = getAIProvider();
    const apiKeyEnv = AI_PROVIDERS[provider].apiKeyEnv;
    if (!process.env[apiKeyEnv]) {
      return NextResponse.json(
        { 
          error: `API key not configured. Please set ${apiKeyEnv} in your .env file.`,
          provider: provider,
          setupUrl: getSetupUrl(provider)
        },
        { status: 500 }
      );
    }

    // Get output mode from request (default to text)
    const outputMode: OutputMode = (body as TransformRequest & { outputMode?: OutputMode }).outputMode || "text";

    // Transform content for each platform in parallel
    const transformations: PlatformOutput[] = await Promise.all(
      platforms.map(async (platform) => {
        const transformedContent = await transformContent(content, platform);
        
        const result: PlatformOutput = {
          platform,
          content: transformedContent,
          metadata: calculateMetadata(transformedContent, platform),
        };

        // Generate images if output mode is text_image (for ALL platforms)
        if (outputMode === "text_image") {
          const imageCount = getImageCountForPlatform(platform);
          const images: GeneratedImage[] = [];
          
          for (let i = 0; i < imageCount; i++) {
            const imagePrompt = generateImagePrompt(transformedContent, platform);
            const size = PLATFORM_IMAGE_SIZES[platform] || { width: 1024, height: 1024 };
            
            let url: string;
            let isAiGenerated = false;
            
            // Try Hugging Face AI generation if token is available
            if (process.env.HF_TOKEN) {
              try {
                const imageBlob = await generateImageWithHuggingFace(imagePrompt, size.width, size.height);
                if (imageBlob) {
                  const arrayBuffer = await imageBlob.arrayBuffer();
                  const base64 = Buffer.from(arrayBuffer).toString('base64');
                  url = `data:image/png;base64,${base64}`;
                  isAiGenerated = true;
                } else {
                  // Fallback to Picsum
                  const seed = Math.floor(Math.random() * 100000) + i * 1000;
                  url = generatePollinationsUrl(imagePrompt, size.width, size.height, seed);
                }
              } catch (imgError) {
                console.error('HuggingFace image generation failed:', imgError);
                const seed = Math.floor(Math.random() * 100000) + i * 1000;
                url = generatePollinationsUrl(imagePrompt, size.width, size.height, seed);
              }
            } else {
              // No HF token, use Picsum
              const seed = Math.floor(Math.random() * 100000) + i * 1000;
              url = generatePollinationsUrl(imagePrompt, size.width, size.height, seed);
            }
            
            images.push({
              url,
              prompt: imagePrompt,
              width: size.width,
              height: size.height,
              isAiGenerated,
            });
          }
          
          result.images = images;
        }

        // Generate video if output mode is text_video and platform supports it
        if (outputMode === "text_video" && platformSupportsVideo(platform)) {
          try {
            const video = await generateVideoForPlatform(transformedContent, platform);
            result.video = {
              url: video.url,
              duration: video.duration,
              thumbnail: video.thumbnail,
              message: video.message,
            };
            
            // If video generation returns storyboard images (fallback mode), include them as images
            if (video.message && !result.images) {
              // Generate storyboard images for the user to manually create video
              const imageCount = 5;
              const images: GeneratedImage[] = [];
              const sections = transformedContent.split('\n').filter(line => line.trim().length > 0);
              
              for (let i = 0; i < imageCount; i++) {
                const sectionIndex = Math.floor((i / imageCount) * sections.length);
                const sectionText = sections[sectionIndex]?.replace(/\[.*?\]/g, '').substring(0, 100) || transformedContent.substring(0, 100);
                const prompt = `Frame ${i + 1}: ${sectionText}`;
                const seed = 12345 + i * 1000;
                
                // Use Picsum for reliable image delivery
                images.push({
                  url: `https://picsum.photos/seed/${seed}/1080/1920`,
                  prompt,
                  width: 1080,
                  height: 1920,
                });
              }
              
              result.images = images;
            }
          } catch (videoError) {
            console.error(`Video generation failed for ${platform}:`, videoError);
            // Continue without video if generation fails
          }
        }

        return result;
      })
    );

    return NextResponse.json({
      id: `transform_${Date.now()}`,
      originalContent: content,
      transformations,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Transform error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to transform content" },
      { status: 500 }
    );
  }
}

function getSetupUrl(provider: AIProvider): string {
  const urls: Record<AIProvider, string> = {
    groq: "https://console.groq.com",
    gemini: "https://aistudio.google.com/apikey",
    together: "https://api.together.xyz",
    openai: "https://platform.openai.com/api-keys",
    anthropic: "https://console.anthropic.com",
  };
  return urls[provider];
}