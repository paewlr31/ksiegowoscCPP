import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { PwaRegister } from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: "Biuro & Księgi — biuro rachunkowe + darmowy system",
  description: "Księgowość spółek z o.o., magazyn FIFO, JPK. System darmowy — biuro płatne.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Księgi" },
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&family=Source+Serif+4:opsz,wght@8..60,500;8..60,650&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans text-atrament antialiased">
        <PwaRegister />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
