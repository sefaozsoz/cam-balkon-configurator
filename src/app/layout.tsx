import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  title: "Antigravity Cam Balkon Konfigüratörü | Milimetrik Cam & Profil Ölçüleri",
  description: "Asaş, Akpa ve özel alüminyum profil tolerans düşümlerine uygun, temperli cam ve kesim ölçülerini milimetrik hesaplayan ve dinamik SVG şematik çizim motoru sunan imalat programı.",
  keywords: ["cam balkon", "cam balkon hesaplama", "asaş cam balkon", "akpa cam balkon", "cam balkon imalat", "temperli cam ölçüsü", "balkon konfigüratörü"],
  authors: [{ name: "Antigravity Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="h-full antialiased scroll-smooth">
      <body className="h-full bg-[#030712] text-slate-100 selection:bg-amber-500 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
