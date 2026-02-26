import { Platform } from "./types";

// AI Provider configuration
export type AIProvider = "groq" | "gemini" | "together" | "openai" | "anthropic";

interface AIProviderConfig {
  name: string;
  model: string;
  apiKeyEnv: string;
  baseUrl?: string;
}

export const AI_PROVIDERS: Record<AIProvider, AIProviderConfig> = {
  groq: {
    name: "Groq (Free)",
    model: "llama-3.3-70b-versatile",
    apiKeyEnv: "GROQ_API_KEY",
  },
  gemini: {
    name: "Google Gemini (Free)",
    model: "gemini-1.5-flash",
    apiKeyEnv: "GOOGLE_GEMINI_API_KEY",
  },
  together: {
    name: "Together AI (Free Credits)",
    model: "meta-llama/Llama-3.3-70B-Instruct-Turbo",
    apiKeyEnv: "TOGETHER_API_KEY",
    baseUrl: "https://api.together.xyz/v1",
  },
  openai: {
    name: "OpenAI GPT-4",
    model: "gpt-4o",
    apiKeyEnv: "OPENAI_API_KEY",
  },
  anthropic: {
    name: "Anthropic Claude",
    model: "claude-3-5-sonnet-latest",
    apiKeyEnv: "ANTHROPIC_API_KEY",
  },
};

// Platform-specific prompts
export const PLATFORM_PROMPTS: Record<Platform, string> = {
  linkedin: `Transform this content into a LinkedIn post that:
- Starts with a bold hook (question, statistic, or contrarian take)
- Uses short paragraphs (1-2 sentences max)
- Includes a personal story or lesson learned
- Ends with a question or CTA to drive comments
- Uses strategic line breaks for mobile readability
- Keeps under 3000 characters
- Has a professional but authentic tone

Output ONLY the LinkedIn post content, nothing else.`,

  twitter_thread: `Transform this content into a Twitter thread that:
- Opens with a hook tweet that creates curiosity (start with "1/")
- Numbers each tweet (1/, 2/, 3/, etc.)
- Each tweet can stand alone but connects to the narrative
- Uses simple, punchy language
- Ends with a summary and CTA
- Keep each tweet under 280 characters
- Aim for 5-10 tweets total
- Separate each tweet with a blank line

Output ONLY the Twitter thread content, nothing else.`,

  twitter_single: `Transform this content into a single viral tweet that:
- Is under 280 characters
- Creates curiosity or provides instant value
- Uses punchy, conversational language
- May include a relevant emoji or two
- Encourages engagement (likes, retweets, replies)

Output ONLY the tweet content, nothing else.`,

  instagram: `Transform this content into an Instagram caption that:
- Starts with an emoji and attention-grabbing hook
- Uses conversational, friendly tone
- Includes relevant emojis throughout (not excessive)
- Has a clear CTA (save this post, share with a friend, drop a 🔥 if you agree)
- Ends with a hashtag block (5-10 relevant hashtags on a new line)
- Keeps under 2200 characters
- Uses line breaks for readability

Output ONLY the Instagram caption with hashtags, nothing else.`,

  tiktok: `Transform this content into a TikTok script that:
- Opens with a strong hook (first 3 seconds are crucial)
- Example hooks: "Stop scrolling if...", "Nobody talks about this...", "Here's what I learned..."
- Uses spoken-word, conversational language
- Includes [PAUSE] markers for dramatic effect
- Builds to a key insight or payoff
- Ends with a CTA (follow for more, comment your thoughts, save this)
- Approximately 60 seconds when spoken (~150 words)
- Format as a spoken script with stage directions in [BRACKETS]

Output ONLY the TikTok script, nothing else.`,

  youtube_shorts: `Transform this content into a YouTube Shorts script that:
- Opens with an immediate hook (first 2-3 seconds are critical)
- Uses clear, educational or entertaining tone
- Structures content with: HOOK → CONTEXT → VALUE → CTA
- Includes [ON-SCREEN TEXT: ...] suggestions for key points
- Adds [B-ROLL: ...] or [VISUAL: ...] suggestions
- Ends with subscribe CTA and teaser for more
- Approximately 45-60 seconds when spoken (~120-150 words)
- Format as a script with visual cues in [BRACKETS]

Output ONLY the YouTube Shorts script, nothing else.`,

  newsletter: `Transform this content into a newsletter snippet that includes:
1. SUBJECT LINE: A compelling email subject (under 50 chars)
2. PREVIEW TEXT: The preview snippet shown in inbox (under 100 chars)
3. BODY: The main newsletter content that:
   - Starts with a personal greeting
   - Has a clear structure with headers if needed
   - Provides value and insights
   - Ends with a clear CTA
   - Feels personal and valuable

Format the output exactly as:
SUBJECT: [subject line]
PREVIEW: [preview text]
---
[newsletter body]`,

  blog_summary: `Transform this content into an SEO-optimized meta description that:
- Is exactly 150-160 characters
- Includes the main keyword/topic
- Creates curiosity or promises value
- Has a subtle CTA
- Would make someone want to click

Output ONLY the meta description, nothing else.`,
};

// System prompt for the AI
export const SYSTEM_PROMPT = `You are EchoStream AI, an expert content strategist and copywriter who specializes in repurposing long-form content for different social media platforms.

Your core capabilities:
1. Extract key insights, stories, and actionable takeaways from content
2. Adapt tone and style for each platform's unique culture and algorithm
3. Create attention-grabbing hooks that stop the scroll
4. Maintain the original message while optimizing for engagement
5. Use platform-specific best practices and formatting

Important rules:
- Output ONLY the requested content format, no explanations or meta-commentary
- Never start with "Here's" or "Sure" or any preamble
- Match the exact format and style requested for each platform
- Keep character limits in mind
- Make the content feel native to each platform`;