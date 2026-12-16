import { createFileRoute } from "@tanstack/react-router";
import ResetPasswordPage from "@/components/admin/ResetPasswordPage";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — SEA Admin Portal" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Update your password for the Studio for Eclectic Architecture admin dashboard.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&display=swap",
      },
    ],
  }),
  component: ResetPasswordPage,
});
