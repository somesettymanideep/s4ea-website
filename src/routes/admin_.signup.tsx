import { createFileRoute } from "@tanstack/react-router";
import AdminSignUpPage from "@/components/admin/AdminSignUpPage";

export const Route = createFileRoute("/admin_/signup")({
  head: () => ({
    meta: [
      { title: "Create Admin Account — SEA Studio" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Create and verify your email account for the Studio for Eclectic Architecture portal.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&display=swap",
      },
    ],
  }),
  component: AdminSignUpPage,
});
