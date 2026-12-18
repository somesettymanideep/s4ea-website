import { createFileRoute, redirect } from "@tanstack/react-router";
import { getHomeUrl } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Best Architecture Company in Vijayawada | Eclectic Architecture" },
      {
        name: "description",
        content:
          "Looking for the best architecture company in Vijayawada? Studio for Eclectic Architecture offers architecture, interior design, landscaping & RERA consultancy.",
      },
      { property: "og:title", content: "Best Architecture Company in Vijayawada | Eclectic Architecture" },
      {
        property: "og:description",
        content:
          "Looking for the best architecture company in Vijayawada? Studio for Eclectic Architecture offers architecture, interior design, landscaping & RERA consultancy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ href: getHomeUrl(), reloadDocument: true });
  },
  component: () => null,
});
