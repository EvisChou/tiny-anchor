import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tiny Anchor — One anchored minute at a time",
  description:
    "Tiny Anchor turns habits you already have into launchpads for habits you want — one anchored, 60-second action at a time, with the celebration built in.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
