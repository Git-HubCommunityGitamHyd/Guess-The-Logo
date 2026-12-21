import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Guess What’s Missing | GITAM Hyderabad",
  description: "Spot familiar logos with three pieces missing, build a streak, and climb the GITAM campus leaderboard. A fast, free stall game by GitHub Community GITAM Hyderabad.",
  applicationName: "Guess What’s Missing",
  keywords: ["GITAM", "logo game", "campus stall", "GitHub Community", "quiz"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f2f2f2",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
