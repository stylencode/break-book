import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BreakBook",
    short_name: "BreakBook",
    description: "Look up breaking moves, concepts, how-tos and history.",
    start_url: "/bb",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#facc15",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
