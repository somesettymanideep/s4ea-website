import { createFileRoute } from "@tanstack/react-router";
import SeaProjects from "@/components/SeaProjects";

export const Route = createFileRoute("/projects_/bim-copy")({
  head: () => ({
    meta: [
      { title: "BIM Projects (Copy) | SEA – Studio for Eclectic Architecture" },
      {
        name: "description",
        content: "Explore SEA's bim work by Studio for Eclectic Architecture, Vijayawada.",
      },
      { property: "og:title", content: "BIM Projects | SEA" },
      {
        property: "og:description",
        content: "Explore SEA's bim work by Studio for Eclectic Architecture, Vijayawada.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Oswald:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: BimCopyLegacyPage,
});

function BimCopyLegacyPage() {
  return <SeaProjects category="bim" />;
}
