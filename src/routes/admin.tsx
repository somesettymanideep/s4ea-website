import { createFileRoute } from "@tanstack/react-router";
import AdminDashboardPage from "@/components/admin/AdminDashboardPage";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Contact & Career Submissions | SEA" },
      { name: "robots", content: "noindex, nofollow" },
      {
        name: "description",
        content: "Protected SEA Studio administration dashboard to manage contact enquiries and career applications.",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Oswald:wght@500;600;700&display=swap",
      },
    ],
  }),
  component: AdminDashboardPage,
});
