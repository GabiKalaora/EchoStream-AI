import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "EchoStream AI - Write Once. Be Everywhere.",
  description:
    "Transform your long-form content into platform-optimized posts for LinkedIn, Twitter, Instagram, TikTok, YouTube Shorts, and more in seconds.",
  keywords: [
    "content repurposing",
    "social media",
    "AI",
    "content marketing",
    "LinkedIn",
    "Twitter",
    "Instagram",
    "TikTok",
    "YouTube Shorts",
  ],
  authors: [{ name: "EchoStream AI" }],
  openGraph: {
    title: "EchoStream AI - Write Once. Be Everywhere.",
    description:
      "Transform your long-form content into platform-optimized posts for 8+ platforms in seconds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}