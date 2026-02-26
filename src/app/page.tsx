"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { PLATFORMS, PlatformOutput, OUTPUT_MODES } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Linkedin,
  Twitter,
  Instagram,
  Video,
  Youtube,
  Mail,
  FileText,
  Copy,
  Check,
  Loader2,
  Sparkles,
  ChevronDown,
  Download,
  RotateCcw,
  Image as ImageIcon,
  Play,
  ExternalLink,
} from "lucide-react";

// Icon mapping
const iconMap: Record<string, React.ElementType> = {
  Linkedin,
  Twitter,
  Instagram,
  Video,
  Youtube,
  Mail,
  FileText,
  Image: ImageIcon,
};

export default function Home() {
  const {
    inputContent,
    setInputContent,
    selectedPlatforms,
    togglePlatform,
    selectAllPlatforms,
    clearPlatforms,
    outputMode,
    setOutputMode,
    transformations,
    setTransformations,
    isLoading,
    setLoading,
    error,
    setError,
    reset,
  } = useAppStore();

  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const handleTransform = async () => {
    if (!inputContent.trim()) {
      setError("Please enter some content to transform");
      return;
    }

    if (selectedPlatforms.length === 0) {
      setError("Please select at least one platform");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/transform", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: inputContent,
          platforms: selectedPlatforms,
          sourceType: "text",
          outputMode: outputMode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to transform content");
      }

      setTransformations(data.transformations);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (content: string, platform: string) => {
    await navigator.clipboard.writeText(content);
    setCopiedPlatform(platform);
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  const handleDownloadAll = () => {
    const content = transformations
      .map((t) => {
        const platformConfig = PLATFORMS.find((p) => p.id === t.platform);
        return `=== ${platformConfig?.name || t.platform} ===\n\n${t.content}\n\n`;
      })
      .join("\n---\n\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `echostream-export-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="border-b bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">EchoStream AI</h1>
              <p className="text-xs text-muted-foreground">Write Once. Be Everywhere.</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Your Content</h2>
                <span className="text-sm text-muted-foreground">
                  {inputContent.length} characters
                </span>
              </div>

              <textarea
                value={inputContent}
                onChange={(e) => setInputContent(e.target.value)}
                placeholder="Paste your long-form content here... (LinkedIn post, blog article, newsletter, etc.)"
                className="w-full h-64 p-4 border rounded-xl resize-none focus:ring-2 focus:ring-primary focus:border-transparent bg-gray-50 dark:bg-gray-900 dark:border-gray-700"
              />

              {/* Platform Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium">Target Platforms</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAllPlatforms}
                      className="text-xs text-primary hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-muted-foreground">|</span>
                    <button
                      onClick={clearPlatforms}
                      className="text-xs text-primary hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PLATFORMS.map((platform) => {
                    const Icon = iconMap[platform.icon] || FileText;
                    const isSelected = selectedPlatforms.includes(platform.id);

                    return (
                      <button
                        key={platform.id}
                        onClick={() => togglePlatform(platform.id)}
                        className={cn(
                          "flex items-center gap-2 p-3 rounded-xl border transition-all",
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-gray-200 dark:border-gray-700 hover:border-primary/50"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-medium truncate">
                          {platform.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Output Mode Selection */}
              <div className="space-y-3">
                <h3 className="text-sm font-medium">Output Type</h3>
                <div className="grid grid-cols-3 gap-2">
                  {OUTPUT_MODES.map((mode) => {
                    const Icon = iconMap[mode.icon] || FileText;
                    const isSelected = outputMode === mode.id;

                    return (
                      <button
                        key={mode.id}
                        onClick={() => setOutputMode(mode.id)}
                        className={cn(
                          "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all",
                          isSelected
                            ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400"
                            : "border-gray-200 dark:border-gray-700 hover:border-purple-300"
                        )}
                      >
                        <Icon className="w-6 h-6" />
                        <span className="text-xs font-medium text-center">
                          {mode.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  {OUTPUT_MODES.find(m => m.id === outputMode)?.description}
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Transform Button */}
              <button
                onClick={handleTransform}
                disabled={isLoading || !inputContent.trim() || selectedPlatforms.length === 0}
                className={cn(
                  "w-full py-4 rounded-xl font-semibold text-white transition-all",
                  "bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                  "flex items-center justify-center gap-2"
                )}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Transforming...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    Transform to {selectedPlatforms.length} Platform{selectedPlatforms.length !== 1 ? "s" : ""}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Output Section */}
          <div className="space-y-6">
            {transformations.length > 0 ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    Generated Content ({transformations.length})
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={handleDownloadAll}
                      className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-all text-sm"
                    >
                      <Download className="w-4 h-4" />
                      Download All
                    </button>
                    <button
                      onClick={reset}
                      className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-all text-sm"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {transformations.map((transformation) => (
                    <OutputCard
                      key={transformation.platform}
                      transformation={transformation}
                      onCopy={handleCopy}
                      isCopied={copiedPlatform === transformation.platform}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                  <Sparkles className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Ready to Transform</h3>
                <p className="text-muted-foreground text-sm">
                  Paste your content, select platforms and output type, then click Transform to generate
                  optimized posts for each platform.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}


// Output Card Component
function OutputCard({
  transformation,
  onCopy,
  isCopied,
}: {
  transformation: PlatformOutput;
  onCopy: (content: string, platform: string) => void;
  isCopied: boolean;
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  
  const platformConfig = PLATFORMS.find((p) => p.id === transformation.platform);
  const Icon = platformConfig ? iconMap[platformConfig.icon] || FileText : FileText;

  const handleCopyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleOpenImage = (url: string) => {
    // Convert base64 data URL to blob URL for better browser compatibility
    if (url.startsWith('data:')) {
      const [header, base64Data] = url.split(',');
      const mimeType = header.match(/data:([^;]+)/)?.[1] || 'image/png';
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      window.open(blobUrl, '_blank');
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", platformConfig?.color || "bg-gray-500")}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold">{platformConfig?.name}</h3>
            <p className="text-xs text-muted-foreground">
              {transformation.metadata.characterCount} chars
              {transformation.metadata.tweetCount && ` • ${transformation.metadata.tweetCount} tweets`}
              {transformation.metadata.estimatedReadTime && ` • ${transformation.metadata.estimatedReadTime} min read`}
              {transformation.images && transformation.images.length > 0 && ` • ${transformation.images.length} image${transformation.images.length > 1 ? 's' : ''}`}
              {transformation.video && ` • 1 video`}
            </p>
          </div>
        </div>
        <ChevronDown className={cn("w-5 h-5 text-gray-400 transition-transform", isExpanded && "rotate-180")} />
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 space-y-4">
          {/* Video Section */}
          {transformation.video && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <Play className="w-4 h-4" />
                {transformation.video.message ? "Video Storyboard" : "Generated Video"}
              </h4>
              
              {transformation.video.message ? (
                // Fallback mode: Show message and storyboard info
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                    <strong>💡 Tip:</strong> Free video generation isn&apos;t available. We&apos;ve generated <strong>storyboard images</strong> below that you can use to create your video using free tools like:
                  </p>
                  <ul className="text-xs text-yellow-700 dark:text-yellow-300 space-y-1 ml-4 list-disc">
                    <li><a href="https://www.canva.com" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Canva</a> - Free video maker with templates</li>
                    <li><a href="https://clipchamp.com" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">Clipchamp</a> - Microsoft&apos;s free video editor</li>
                    <li><a href="https://www.capcut.com" target="_blank" rel="noopener noreferrer" className="underline hover:no-underline">CapCut</a> - TikTok&apos;s free video editor</li>
                  </ul>
                  <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-3">
                    Click the image links below to open and download them!
                  </p>
                </div>
              ) : (
                // Real video available - show link
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <p className="text-sm text-green-800 dark:text-green-200 mb-2">
                    <strong>🎬 Video Ready!</strong>
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mb-3">
                    Duration: {transformation.video.duration}s • Format: 9:16 Vertical
                  </p>
                  <a
                    href={transformation.video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Video
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Images Section - Show as clickable links */}
          {transformation.images && transformation.images.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-medium flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                Generated Images ({transformation.images.length})
              </h4>
              
              {/* Info box for using images */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <p className="text-sm text-blue-800 dark:text-blue-200 mb-2">
                  <strong>💡 How to use these images:</strong>
                </p>
                <ol className="text-xs text-blue-700 dark:text-blue-300 space-y-1 ml-4 list-decimal">
                  <li>Click <strong>Open</strong> to view the image in a new tab</li>
                  <li>Right-click the image and select <strong>&quot;Save Image As&quot;</strong></li>
                  <li>Use the image with your text content on social media</li>
                </ol>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                  ✨ Images are AI-generated specifically for your content!
                </p>
              </div>
              
              <div className="space-y-2">
                {transformation.images.map((image, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border dark:border-gray-700">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Image {index + 1}</p>
                        <p className="text-xs text-muted-foreground">{image.width} × {image.height}px</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyUrl(image.url)}
                        className={cn(
                          "p-2 rounded-lg transition-all",
                          copiedUrl === image.url
                            ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                            : "bg-white dark:bg-gray-800 border dark:border-gray-700 hover:bg-gray-100"
                        )}
                        title="Copy URL"
                      >
                        {copiedUrl === image.url ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleOpenImage(image.url)}
                        className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700"
                      >
                        <ExternalLink className="w-4 h-4" />
                        Open
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Text Content */}
          <div className="relative">
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Generated Text
            </h4>
            <pre className="whitespace-pre-wrap font-sans text-sm bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border dark:border-gray-700 max-h-96 overflow-y-auto">
              {transformation.content}
            </pre>
            <button
              onClick={() => onCopy(transformation.content, transformation.platform)}
              className={cn(
                "absolute top-8 right-3 p-2 rounded-lg transition-all",
                isCopied
                  ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                  : "bg-white dark:bg-gray-800 shadow hover:shadow-md"
              )}
            >
              {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
