import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />

        <meta content="Petal Pulse – Discover Beautiful Flowers & Thoughtful Gifts" property="og:title" />
        <meta
          content="Handpicked Blooms, Heartfelt Gifts"
          property="og:description"
        />
        <meta content="https://petalpulse.in/logo/3.png" property="og:image" />

        <meta property="og:type" content="website" />
        <meta content="summary_large_image" name="twitter:card" />

        {/* Preconnect */}
        <link href="https://cdn.prod.website-files.com" rel="preconnect" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com" rel="preconnect" />
        <link href="https://fonts.gstatic.com" rel="preconnect" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@200..800&display=swap" rel="stylesheet" />

        {/* Webflow shared CSS — provides button-zoom, instruction-zoom-wrapper, and all base styles */}
        <link
          href="https://cdn.prod.website-files.com/677b8a552071e1f09b594a28/css/palmer-2025.webflow.shared.c374e10da.min.css"
          rel="stylesheet"
          type="text/css"
          integrity="sha384-w3ThDahdhJa5r7peOfPHYzW90zwUF8lnSgN85kat8mVdSOyoGRjGkKBqpjKhrvMl"
          crossOrigin="anonymous"
        />

        {/* Favicon */}
        <link href="/logo/1.png" rel="shortcut icon" type="image/png" />
        <link href="/logo/1.png" rel="apple-touch-icon" />

        {/* JSON-LD */}

      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
