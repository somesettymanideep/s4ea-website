import { createFileRoute } from "@tanstack/react-router";
import AdminLoginPage from "@/components/admin/AdminLoginPage";

export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [
      { title: "Admin Sign In — SEA Studio" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Sign in to the Studio for Eclectic Architecture admin portal.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&display=swap",
      },
    ],
  }),
  component: AdminLoginPage,
});
