import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host") ?? "patotego.dev";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const metadataBase = new URL(`${protocol}://${host}`);

  return {
    metadataBase,
    title: "Patricio Gonzalez — Software Engineer",
    description:
      "Full-stack product engineer building developer tools, applied AI products, and thoughtful web experiences.",
    authors: [{ name: "Patricio Gonzalez", url: "https://github.com/patoteGo" }],
    keywords: ["Software Engineer", "Full-stack", "TypeScript", "Next.js", "Applied AI", "Developer Tools"],
    openGraph: {
      title: "Patricio Gonzalez — I build useful software.",
      description: "Full-stack product engineering, developer tools, and applied AI.",
      type: "website",
      url: metadataBase,
      images: [{ url: new URL("/og.png", metadataBase).toString(), width: 1728, height: 920, alt: "Patricio Gonzalez — I build useful software." }],
    },
    twitter: {
      card: "summary_large_image",
      title: "Patricio Gonzalez — I build useful software.",
      description: "Full-stack product engineering, developer tools, and applied AI.",
      images: [new URL("/og.png", metadataBase).toString()],
    },
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
