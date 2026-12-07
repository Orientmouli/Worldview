import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Veda's News Hub",
    short_name: "Veda's Hub",
    description:
      "A world news and geopolitical learning platform for students: real international news, plain-English explainers, and a searchable political history archive.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff5fa",
    theme_color: "#d6256e",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
