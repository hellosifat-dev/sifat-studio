import type { Metadata, Viewport } from "next";
import { site, description } from "@/content";
import "@fontsource-variable/inter/index.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./studio.css";
const title = "Sifat Ahmed — Software Developer & Open Source Creator";
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description,
  authors: [{ name: "Sifat Ahmed" }],
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: site,
    type: "website",
    images: [
      {
        url: "/art/share.jpg",
        width: 1200,
        height: 630,
        alt: "Sifat’s workspace in Bangladesh",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/art/share.jpg"],
  },
};
export const viewport: Viewport = {
  themeColor: "#110e0e",
  width: "device-width",
  initialScale: 1,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
