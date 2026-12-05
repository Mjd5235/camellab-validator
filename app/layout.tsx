import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CamelLab Venture Validator",
  description:
    "Test your startup idea with CamelLab's AI Venture Validator, backed by Saudi market intelligence. Built in Riyadh, for the world.",
  applicationName: "CamelLab Venture Validator",
  icons: { icon: "/camel_lab_logo.webp" },
  openGraph: {
    title: "CamelLab Venture Validator",
    description:
      "Building Saudi Arabia's next billion-dollar tech unicorns. Validate your idea with AI.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF9F6",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}