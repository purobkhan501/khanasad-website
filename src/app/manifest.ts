import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Azizur Rahman Khan Asad — Literary Archive",
    short_name: "AR Khan Asad",
    description:
      "The official literary archive of Azizur Rahman Khan Asad — essays, literature, publications and thought.",
    start_url: "/bn",
    display: "standalone",
    background_color: "#f6f1e7",
    theme_color: "#1b1a16",
    lang: "bn",
    dir: "ltr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
