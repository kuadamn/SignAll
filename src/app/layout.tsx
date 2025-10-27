import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/lib/languageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SignAll - Learn Gestures with AI-Powered Recognition",
  description: "Master sign language and custom gestures using your webcam. Advanced computer vision technology runs entirely in your browser - no data leaves your device. Privacy-first gesture learning platform.",
  keywords: ["gesture recognition", "sign language", "computer vision", "AI", "webcam", "learning", "accessibility"],
  authors: [{ name: "SignAll" }],
  openGraph: {
    title: "SignAll - Learn Gestures with AI-Powered Recognition",
    description: "Master sign language and custom gestures using your webcam. Advanced computer vision technology runs entirely in your browser.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
