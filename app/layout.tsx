import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") || "localhost:3000";
  const protocol = requestHeaders.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
  const base = new URL(`${protocol}://${host}`);
  return {
    metadataBase: base,
    title: "林芝同学的周末小冒险 2.0",
    description: "选时间、转餐食、挑电影，集齐出发贴纸。",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: {
      title: "林芝同学的周末小冒险 2.0",
      description: "选时间、转餐食、挑电影，集齐出发贴纸。",
      type: "website",
    },
    twitter: { card: "summary", title: "林芝同学的周末小冒险 2.0", description: "选时间、转餐食、挑电影，集齐出发贴纸。" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
