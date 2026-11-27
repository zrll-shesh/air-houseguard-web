import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import Shell from "@/components/shell";

export const metadata: Metadata = {
  title: "AIR HouseGuard",
  description: "Pantau udara halaman dan dalam rumah, dapatkan saran kapan membuka atau menutup jendela.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#eef3f1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
