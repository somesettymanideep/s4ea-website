import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import SeaProjectShell from "@/components/SeaProjectShell";
import SeaProjects from "@/components/SeaProjects";
import SeaBimCopy from "@/components/SeaBimCopy";
import ProjectMorphGallery from "@/components/ProjectMorphGallery";
import { Button } from "@/components/ui/button";
import { getAdjacentProjects, getProject, SEA_PROJECT_CATEGORIES, SEA_PROJECT_CATEGORY_LABELS, type SeaProjectCategory } from "@/lib/projects";

const asCategory = (slug: string) => (SEA_PROJECT_CATEGORIES as readonly string[]).includes(slug) ? (slug as SeaProjectCategory) : undefined;

export const Route = createFileRoute("/projects_/$slug")({
  beforeLoad: ({ params }) => { if (!getProject(params.slug) && !asCategory(params.slug)) throw notFound(); },
  head: ({ params }) => {
    const category = asCategory(params.slug);
    if (category) {
      const label = SEA_PROJECT_CATEGORY_LABELS[category];
      return { meta: [
        { title: `${label} Projects | SEA – Studio for Eclectic Architecture` },
        { name: "description", content: category === "bim"
          ? "Intelligent BIM solutions integrating architecture, structure, and MEP for precision-driven project delivery by Studio for Eclectic Architecture."
          : `Explore SEA's ${label.toLowerCase()} work by Studio for Eclectic Architecture, Vijayawada.` },
        { property: "og:title", content: `${label} Projects | SEA` },
        { property: "og:description", content: category === "bim"
          ? "Architectural, Structural, and MEP BIM modeling, clash detection, 5D quantity take-off, Scan to BIM, and construction documentation."
          : `Explore SEA's ${label.toLowerCase()} work by Studio for Eclectic Architecture, Vijayawada.` },
        { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      ], links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Oswald:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap" }] };
    }
    const project = getProject(params.slug);
    const title = project ? `${project.title} — Architecture | SEA` : "Project unavailable | SEA";
    const description = project?.description ?? "Explore architecture projects by Studio for Eclectic Architecture.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
      ...(project ? [{ property: "og:image", content: project.gallery?.[0]?.image ?? project.image }, { name: "twitter:image", content: project.gallery?.[0]?.image ?? project.image }] : []),
    ], links: [{ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap" }] };
  },
  component: ProjectDetailsPage,
  notFoundComponent: () => <SeaProjectShell><main className="project-details"><h1>Project not found</h1><Link to="/projects/$slug" params={{ slug: "architecture" }} className="project-back"><ArrowLeft />Back to Projects</Link></main></SeaProjectShell>,
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return <SeaProjectShell><main className="project-details"><h1>This project couldn’t load</h1><Button onClick={() => { void router.invalidate(); reset(); }}>Try again</Button><Link to="/projects/$slug" params={{ slug: "architecture" }} className="project-back">Back to Projects</Link></main></SeaProjectShell>;
  },
});

function ProjectDetailsPage() {
  const { slug } = Route.useParams();
  const category = asCategory(slug);
  if (category === "bim") return <SeaBimCopy />;
  if (category) return <SeaProjects category={category} />;
  const project = getProject(slug);
  if (!project) return null;
  const { previous, next } = getAdjacentProjects(slug);
  const floorPlans = [
    ...(project.floorPlan ? [project.floorPlan] : []),
    ...(project.floorPlans ?? []),
  ];
  const [leadParagraph, ...detailParagraphs] = project.description
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  return <SeaProjectShell heroHeader footerHeading={
    project.category === "architecture"
      ? <>Architecture,<br />approached differently</>
      : project.category === "interior"
        ? <>Next interesting space<br />could start here</>
        : <>Have a site in mind?<br />Let&apos;s shape your space.</>
  }><main className="project-details" key={slug}>
    <Link to="/projects/$slug" params={{ slug: project.category }} className="project-back project-back-overlay"><ArrowLeft size={18} />Back to Projects</Link>
    <ProjectMorphGallery key={slug} project={project} />
    <section className="project-information" aria-labelledby="project-information-heading">
      <div>
        <h2 id="project-information-heading">Project Details</h2>
        {leadParagraph && <p>{leadParagraph}</p>}
      </div>
      <dl>{[
        ["Project", project.title],
        ["Location", project.location],
        ...(project.category === "interior"
          ? [["Area", project.plotSize]]
          : project.category === "landscape"
            ? [["Landscape Area", project.plotSize]]
            : [
                ["Plot Size", project.plotSize],
                ...(project.builtUpArea ? [["Built-up Area", project.builtUpArea]] : []),
              ]),
        ["Status", project.status],
        ["Architecture Style", project.architectureStyle],
      ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? "To be confirmed"}</dd></div>)}</dl>
    </section>
    {detailParagraphs.length > 0 && (
      <section className="project-information-landscape" aria-label="Additional project details">
        <div className="project-information-landscape-container">
          {detailParagraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </section>
    )}
    {floorPlans.length > 0 && (
      <section className="project-floorplan" aria-labelledby="project-floorplan-heading">
        <h2 id="project-floorplan-heading">Floor Plan</h2>
        <div className="project-floorplan-grid">
          {floorPlans.map((plan) => (
            <figure className="project-floorplan-frame" key={plan.image}>
              <img src={plan.image} alt={plan.alt} loading="lazy" />
            </figure>
          ))}
        </div>
      </section>
    )}
    <nav className="project-adjacent" aria-label="Project navigation">
      {previous && <Link to="/projects/$slug" params={{ slug: previous.slug }}><small><ArrowLeft size={16} />Previous Project</small><span>{previous.title}</span></Link>}
      {next && <Link to="/projects/$slug" params={{ slug: next.slug }}><small>Next Project<ArrowRight size={16} /></small><span>{next.title}</span></Link>}
    </nav>
  </main></SeaProjectShell>;
}