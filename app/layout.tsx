import type { Metadata } from "next";
import "@fontsource-variable/oswald";
import "./globals.css";
import "./responsive.css";
import "./brand.css";

export const metadata: Metadata = {
  title: "Mega Beton Buxoro — zavoddan tayyor beton",
  description:
    "Buxoroda M100–M450 tayyor beton. Naqd narxlar, poydevor uchun 3D kalkulyator va mikserda yetkazib berish. Готовый бетон в Бухаре.",
  icons: { icon: "/mark.png", apple: "/mark.png" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
