import { createFileRoute } from "@tanstack/react-router";
import SeaAbout from "@/components/SeaAbout";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Studio for Eclectic Architecture | Hyderabad & Vijayawada" },
      {
        name: "description",
        content:
          "A leading architecture company in Vijayawada & Hyderabad, blending art and science to create, restore and readapt homes, offices and buildings.",
      },
      { property: "og:title", content: "About Studio for Eclectic Architecture | Hyderabad & Vijayawada" },
      {
        property: "og:description",
        content:
          "A leading architecture company in Vijayawada & Hyderabad, blending art and science to create, restore and readapt homes, offices and buildings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..800&display=swap" },
    ],
  }),
  component: SeaAbout,
});