import { NextRequest, NextResponse } from "next/server";
import { generateImageWithHuggingFace, generatePollinationsUrl, PLATFORM_IMAGE_SIZES } from "@/lib/image-generator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, platform, width, height } = body;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // Get dimensions from platform or use provided/defaults
    const size = platform 
      ? PLATFORM_IMAGE_SIZES[platform] || { width: 1024, height: 1024 }
      : { width: width || 1024, height: height || 1024 };

    // Check if HF_TOKEN is available
    if (!process.env.HF_TOKEN) {
      // Return Picsum fallback URL
      const fallbackUrl = generatePollinationsUrl(prompt, size.width, size.height);
      return NextResponse.json({
        url: fallbackUrl,
        prompt,
        isAiGenerated: false,
        message: "HF_TOKEN not configured. Using placeholder image. Get a free token at https://huggingface.co/settings/tokens"
      });
    }

    // Generate with Hugging Face
    const imageBlob = await generateImageWithHuggingFace(prompt, size.width, size.height);

    if (!imageBlob) {
      // Fallback to Picsum if HF fails
      const fallbackUrl = generatePollinationsUrl(prompt, size.width, size.height);
      return NextResponse.json({
        url: fallbackUrl,
        prompt,
        isAiGenerated: false,
        message: "AI image generation failed. Using placeholder image."
      });
    }

    // Convert blob to base64 data URL
    const arrayBuffer = await imageBlob.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const dataUrl = `data:image/png;base64,${base64}`;

    return NextResponse.json({
      url: dataUrl,
      prompt,
      isAiGenerated: true,
      width: size.width,
      height: size.height,
    });
  } catch (error) {
    console.error("Image generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate image" },
      { status: 500 }
    );
  }
}