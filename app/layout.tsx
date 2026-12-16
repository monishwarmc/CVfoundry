import "./style.css";
import "@fontsource-variable/plus-jakarta-sans/index.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
export const metadata = {
  other: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID
    ? { "google-adsense-account": process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID }
    : {},
  title: "CVfoundry — Free resume & portfolio studio",
  description:
    "Turn one private profile into a customised resume or a standalone portfolio. No signup. Export PDF, Word and website files.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.classList.toggle('night',localStorage.getItem('cv-theme')==='night')}catch{}",
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2201259254165905"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body>{children}</body>
    </html>
  );
}
