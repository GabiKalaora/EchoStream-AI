# EchoStream AI - Getting Started Guide

> **Write Once. Be Everywhere.** Transform your long-form content into platform-optimized posts in seconds.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation](#installation)
3. [Getting Your Free API Key](#getting-your-free-api-key)
4. [Running the Application](#running-the-application)
5. [Using the Web Interface](#using-the-web-interface)
6. [Supported Platforms](#supported-platforms)
7. [Switching AI Providers](#switching-ai-providers)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you begin, make sure you have:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- A **free API key** from one of the supported AI providers (see below)

To check if Node.js is installed:
```bash
node --version
# Should show v18.x.x or higher
```

---

## Installation

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone https://github.com/GabiKalaora/EchoStream-AI.git
   cd EchoStream-AI
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Copy the environment template**:
   ```bash
   cp .env.example .env
   ```

---

## Getting Your Free API Key

EchoStream AI supports multiple AI providers. We recommend **Groq** for its generous free tier and fast performance.

### Option 1: Groq (Recommended - Free)

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up for a free account
3. Navigate to "API Keys" in the left sidebar
4. Click "Create API Key"
5. Copy the key (starts with `gsk_`)
6. Add it to your `.env` file:
   ```
   AI_PROVIDER=groq
   GROQ_API_KEY=gsk_your_key_here
   ```

### Option 2: Google Gemini (Free)

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the key
5. Add it to your `.env` file:
   ```
   AI_PROVIDER=gemini
   GOOGLE_GEMINI_API_KEY=your_key_here
   ```

### Option 3: Together AI (Free Credits)

1. Go to [api.together.xyz](https://api.together.xyz)
2. Create an account
3. Get your API key from the dashboard
4. Add it to your `.env` file:
   ```
   AI_PROVIDER=together
   TOGETHER_API_KEY=your_key_here
   ```

---

## Running the Application

### Start the Development Server

```bash
npm run dev
```

You'll see output like:
```
▲ Next.js 16.1.6 (Turbopack)
- Local:         http://localhost:3000
- Network:       http://192.168.1.x:3000

✓ Ready in 392ms
```

### Open in Browser

The app will be available at: **http://localhost:3000**

### Stop the Server

Press `Ctrl+C` in the terminal.

### Common Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Run production build |
| `npm run lint` | Check code quality |

---

## Using the Web Interface

### Step 1: Enter Your Content

![Input Section]

On the left side of the screen, you'll see a text area. Paste your long-form content here:

- **LinkedIn posts**
- **Blog articles**
- **Newsletter content**
- **Meeting notes**
- **Podcast transcripts**
- **YouTube video transcripts**
- Any text you want to repurpose!

**Tip:** The better the input content, the better the output. Aim for content that has clear value, stories, or insights.

### Step 2: Select Target Platforms

Below the text area, you'll see platform buttons:

- Click on each platform you want content for
- Selected platforms will be highlighted in purple
- Use "Select All" to choose all 8 platforms
- Use "Clear" to deselect all

### Step 3: Transform

Click the **"Transform to X Platforms"** button. The AI will generate optimized content for each selected platform.

**Processing time:** Usually 5-15 seconds depending on how many platforms you selected.

### Step 4: Review & Copy

On the right side, you'll see cards for each platform with:

- **Platform name and icon**
- **Character count**
- **The generated content**

Actions:
- **Copy button** (top-right of each card) - Copy content to clipboard
- **Expand/Collapse** - Click the header to show/hide content
- **Download All** - Export all content as a text file
- **Reset** - Clear everything and start over

---

## Supported Platforms

| Platform | Output Type | Character Limit |
|----------|-------------|-----------------|
| **LinkedIn** | Professional post with hook + story + CTA | 3,000 chars |
| **Twitter Thread** | Numbered tweets (5-10) | 280 chars each |
| **Tweet** | Single viral tweet | 280 chars |
| **Instagram** | Caption with emojis + hashtags | 2,200 chars |
| **TikTok Script** | 60-second spoken script | ~150 words |
| **YouTube Shorts** | Script with visual cues | ~150 words |
| **Newsletter** | Subject + Preview + Body | No limit |
| **Blog Summary** | SEO meta description | 160 chars |

---

## Switching AI Providers

To change AI providers, edit your `.env` file:

```bash
# Change this line to switch providers
AI_PROVIDER=groq      # Options: groq, gemini, together, openai, anthropic
```

Then restart the server:
```bash
# Stop with Ctrl+C, then:
npm run dev
```

### Provider Comparison

| Provider | Cost | Speed | Quality | Best For |
|----------|------|-------|---------|----------|
| **Groq** | Free | ⚡ Very Fast | ★★★★☆ | Daily use, testing |
| **Gemini** | Free | Fast | ★★★★☆ | Google ecosystem users |
| **Together** | Free credits | Fast | ★★★★☆ | Variety of models |
| **OpenAI** | Paid | Fast | ★★★★★ | Production, best quality |
| **Anthropic** | Paid | Fast | ★★★★★ | Long content, analysis |

---

## Troubleshooting

### "API key not configured" error

Make sure you:
1. Created a `.env` file (not just `.env.example`)
2. Added your API key without quotes:
   ```
   GROQ_API_KEY=gsk_xxxxx   ✓ Correct
   GROQ_API_KEY="gsk_xxxxx" ✗ Wrong
   ```
3. Restarted the server after editing `.env`

### "Cannot find module" errors

Run:
```bash
npm install
```

### Page shows "500 Error"

1. Check the terminal for error messages
2. Make sure your API key is valid
3. Try a different AI provider

### Slow responses

- Groq is usually the fastest
- Reduce the number of platforms selected
- Check your internet connection

### Content quality issues

- Provide longer, more detailed input content
- Try a different AI provider (OpenAI/Anthropic for best quality)
- Edit the generated content - AI is a starting point!

---

## Getting Help

- Check the [PRD document](./PRD.md) for product details
- Report issues on [GitHub](https://github.com/GabiKalaora/EchoStream-AI/issues)

---

**Happy content creating! 🚀**