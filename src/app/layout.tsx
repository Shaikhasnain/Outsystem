import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://howfast.outsystems.com"),
  title: "How Fast Are You? | OutSystems",
  description:
    "Has your app build been going since Baby Yoda became a meme? That's too long. Explore what you might have missed online, on TV and in the news this year while you were coding.",
  icons: {
    icon: "/images/favico.png",
  },
  openGraph: {
    type: "website",
    url: "https://howfast.outsystems.com/",
    title: "How Fast Are You?",
    description:
      "Has your app build been going since Baby Yoda became a meme? That's too long. Explore what you might have missed online, on TV and in the news this year while you were coding.",
    images: ["/images/share_img_new.png"],
  },
  twitter: {
    card: "summary_large_image",
    site: "@OutSystemssite",
    creator: "@OutSystemscreator",
    title: "How Fast Are You?",
    description:
      "Has your app build been going since Baby Yoda became a meme? That's too long. Explore what you might have missed online, on TV and in the news this year while you were coding.",
    images: ["/images/share_img_new.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cabin:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="font-sans antialiased selection:bg-[#ff2400] selection:text-white">
        {children}
      </body>
    </html>
  );
}
