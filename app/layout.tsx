import type { Metadata } from "next";
import "./globals.css";
import "../components/GalleryHome.css";

export const metadata: Metadata = {
  title: "ZENCROM | An independent art gallery",
  description: "Baroque illusion and contemporary abstraction in a curated art gallery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
