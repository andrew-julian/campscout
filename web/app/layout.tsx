import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "CampScout — Find Available Campsites in Victoria",
    template: "%s | CampScout",
  },
  description:
    "Search availability across Parks Victoria campgrounds. Find consecutive nights, compare sites, and book directly through Parks Victoria.",
  keywords: ["camping victoria", "parks victoria booking", "campsite availability", "victoria camping"],
  openGraph: {
    title: "CampScout — Find Available Campsites in Victoria",
    description: "Search availability across Parks Victoria campgrounds.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
