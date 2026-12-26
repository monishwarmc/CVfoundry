export const host = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://cvfoundry.vercel.app",
).origin;
export function meta(path: string, title: string, description: string) {
  const url = host + path;
  return {
    title: title + " | CVfoundry",
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "CVfoundry",
      images: [host + "/shots/20.jpg"],
    },
  };
}
