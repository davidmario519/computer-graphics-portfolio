import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL("https://giwan-portfolio.vercel.app"),
  title: {
    default: "giwan / portfolio",
    template: "%s · giwan / portfolio"
  },
  description: "Computer Graphics portfolio of p5.js sketches.",
  openGraph: {
    title: "giwan / portfolio",
    description: "Computer Graphics portfolio of p5.js sketches.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={jetBrainsMono.variable}>
      <body>{children}</body>
    </html>
  );
}
