// Root layout: loads the design fonts and global styles for every page.

import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import WishlistProvider from "@/components/wishlist/WishlistProvider";
import ToastProvider from "@/components/toast/ToastProvider";

// Design fonts: Plus Jakarta Sans (body) + IBM Plex Mono (numbers/labels)
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

export const metadata = {
  title: "PixelMart — Digital Product Marketplace",
  description:
    "Website templates, UI kits, graphics, e-books and source code from independent creators.",
};

export default function RootLayout({
  children,
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint to avoid a light flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('pixelmart-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.add(d?'dark':'light');}catch(e){}`,
          }}
        />
      </head>
      <body className={`${jakarta.variable} ${plexMono.variable} antialiased`}>
        <WishlistProvider>
          <ToastProvider>
            <Navbar />
            {children}
            <Footer />
          </ToastProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
