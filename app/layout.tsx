import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);

  return {
    metadataBase,
    title: {
      default: "가야금 운지법 배우기",
      template: "%s · 가야금 운지법",
    },
    description: "열두 현의 계이름과 모지·식지·장지 운지를 애니메이션과 소리로 배우는 모바일 학습 앱",
    applicationName: "가야금 운지법",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: "/icon.svg",
      shortcut: "/icon.svg",
      apple: "/icon-192.png",
    },
    appleWebApp: { capable: true, title: "가야금 운지법", statusBarStyle: "default" },
    openGraph: {
      title: "가야금 운지법 배우기",
      description: "누르고, 보고, 들으며 익히는 열두 현",
      type: "website",
      locale: "ko_KR",
      images: [{ url: new URL("/og.png", metadataBase), width: 1200, height: 630, alt: "가야금 운지법 배우기" }],
    },
    twitter: {
      card: "summary_large_image",
      title: "가야금 운지법 배우기",
      description: "누르고, 보고, 들으며 익히는 열두 현",
      images: [new URL("/og.png", metadataBase)],
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FBF6EB",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
