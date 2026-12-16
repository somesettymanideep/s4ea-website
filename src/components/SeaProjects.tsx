import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContainerAnimated, ContainerScroll, ContainerStagger, ContainerSticky, GalleryCol, GalleryContainer } from "@/components/ui/animated-gallery";
import { getProjectsByCategory, SEA_PROJECT_CATEGORIES, SEA_PROJECT_CATEGORY_HEADINGS, SEA_PROJECT_CATEGORY_HEADING_LINES, SEA_PROJECT_CATEGORY_LABELS, type SeaProjectCategory } from "@/lib/projects";
import SeaProjectShell from "@/components/SeaProjectShell";
import SeaBimSection from "@/components/SeaBimSection";
import architectureBanner from "@/assets/infra-three.webp";
import interiorBanner from "@/assets/malikarjun-reddy-interior-three.png";
import landscapeBanner from "@/assets/NUnna-landscape-main.png";

const COL_Y_RANGES: [string, string][] = [["-5%", "5%"], ["5%", "-5%"], ["-5%", "5%"]];

const SEA_PROJECT_CATEGORY_BANNERS: Partial<Record<SeaProjectCategory, { image: string; alt: string }>> = {
  architecture: {
    image: architectureBanner,
    alt: "Architecture Portfolio — Biophilic residential balconies",
  },
  interior: {
    image: interiorBanner,
    alt: "Interior Portfolio — Sunlit living lounge with botanical palm mural and fluted timber screen",
  },
  landscape: {
    image: landscapeBanner,
    alt: "Landscape Portfolio — Circular Buddha meditation court with tiered stone water rings and lakeside pergola promenade",
  },
};

const SEA_PROJECT_FOOTER_HEADINGS: Record<SeaProjectCategory, ReactNode> = {
  architecture: <>Architecture,<br />approached differently</>,
  interior: <>Next interesting space<br />could start here</>,
  landscape: <>Next interesting space<br />could start here</>,
  bim: <>Precision models<br />behind every build.</>,
};

export default function SeaProjects({ category }: { category?: SeaProjectCategory }) {
  const projects = getProjectsByCategory(category);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const cols = isMobile
    ? [projects]
    : [0, 1, 2].map((column) => projects.filter((_, index) => index % 3 === column));
  const [line1, line2] = category
    ? SEA_PROJECT_CATEGORY_HEADING_LINES[category]
    : ["The Art of", "Architecture"];
  const galleryRef = useRef<HTMLDivElement>(null);

  // Right-to-left clip-path reveal per image using GSAP and ScrollTrigger.
  useEffect(() => {
    const root = galleryRef.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    let started = false;
    const start = () => {
      if (started || document.documentElement.classList.contains("sea-pre-lock")) return;
      started = true;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        root.querySelectorAll<HTMLElement>(".sea-projects-tile figure").forEach((figure, index) => {
          const img = figure.querySelector("img");
          const tl = gsap.timeline({
            defaults: { ease: "power3.out" },
            delay: isMobile ? 0 : (index % 3) * 0.08,
            scrollTrigger: {
              trigger: figure,
              start: "top 90%",
              once: true,
            },
          });
          tl.fromTo(
            figure,
            { clipPath: "inset(0% 0% 0% 100%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, clearProps: "clipPath" },
            0
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.15 },
              { scale: 1, duration: 1.1, clearProps: "transform" },
              0
            );
          }
        });
        ScrollTrigger.refresh();
      });
    };

    start();
    const observer = new MutationObserver(start);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, [category, isMobile]);

  const footerHeading = category ? (
    SEA_PROJECT_FOOTER_HEADINGS[category]
  ) : (
    <>Every bold vision<br />starts right here.</>
  );

  const banner = category ? SEA_PROJECT_CATEGORY_BANNERS[category] : undefined;

  return <SeaProjectShell heroHeader={Boolean(banner)} footerHeading={footerHeading}>
      <main>
        {banner ? (
          <section className="sea-projects-hero-banner" aria-labelledby="projects-heading">
            <div className="sea-projects-hero-banner-media">
              <img
                src={banner.image}
                alt={banner.alt}
                className="sea-projects-hero-banner-img"
                loading="eager"
              />
              <div className="sea-projects-hero-banner-overlay" aria-hidden="true" />
            </div>
            <div className="sea-projects-hero-banner-content">
              <h1 id="projects-heading" className="sea-projects-hero-banner-title">
                <span className="sea-projects-heading-line">{line1}</span>
                <span className="sea-projects-heading-line">
                  {line2}<span className="sea-projects-dot">.</span>
                </span>
              </h1>
            </div>
          </section>
        ) : (
          <section className="sea-projects-hero" aria-labelledby="projects-heading">
            <ContainerStagger className="sea-projects-intro">
              <ContainerAnimated>
                <h1 id="projects-heading" className="sea-projects-heading">
                  <span className="sea-projects-heading-line">{line1}</span>
                  <span className="sea-projects-heading-line">
                    {line2}<span className="sea-projects-dot">.</span>
                  </span>
                </h1>
              </ContainerAnimated>
              {!category && <ContainerAnimated>
                <p className="sea-projects-lede">
                  Where structure meets imagination — residences, estates, towers and
                  care campuses, each one an eclectic composition of light, material
                  and form, crafted for the people who live with them.
                </p>
              </ContainerAnimated>}
              {category === "bim" && <ContainerAnimated>
                <p className="sea-projects-lede">
                  At Studio for Eclectic Architecture India Pvt. Ltd., we provide Building
                  Information Modeling (BIM) services that integrate architecture, structural and
                  MEP disciplines into intelligent digital models. Our BIM workflow improves
                  collaboration, minimizes design conflicts, reduces rework, and enables efficient
                  project delivery from concept to construction.
                </p>
              </ContainerAnimated>}
              {!category && <ContainerAnimated>
                <nav className="sea-projects-filters" aria-label="Project categories">
                  <Link to="/projects" className="sea-projects-filter" aria-current="page">All</Link>
                  {SEA_PROJECT_CATEGORIES.map((item) => (
                    <Link key={item} to="/projects/$slug" params={{ slug: item }} className="sea-projects-filter">
                      {SEA_PROJECT_CATEGORY_LABELS[item]}
                    </Link>
                  ))}
                </nav>
              </ContainerAnimated>}
            </ContainerStagger>
          </section>
        )}

        {category === "bim" ? (
          <SeaBimSection />
        ) : projects.length === 0 ? (
          <div className="sea-projects-empty">
            <p>No {category ? SEA_PROJECT_CATEGORY_LABELS[category].toLowerCase() : ""} projects published yet.</p>
            <Link to="/projects/$slug" params={{ slug: "architecture" }} className="sea-projects-empty-link">View all projects</Link>
          </div>
        ) : (
        <div ref={galleryRef}><ContainerScroll className="sea-projects-scroll">
          <ContainerSticky className="sea-projects-sticky">
            <GalleryContainer className="sea-projects-gallery">
              {cols.map((col, colIndex) => (
                <GalleryCol
                  key={colIndex}
                  yRange={isMobile ? ["0%", "0%"] : (COL_Y_RANGES[colIndex] ?? ["0%", "0%"])}
                  className={!isMobile && colIndex === 1 ? "sea-projects-col-mid" : undefined}
                >
                  {col.map((project) => (
                    <Link className="sea-projects-tile" key={project.slug} to="/projects/$slug" params={{ slug: project.slug }} aria-label={`View ${project.title}`}><figure>
                      <img src={project.image} alt={project.alt} loading="lazy" />
                      <figcaption>
                        <span>{project.title}</span>
                      </figcaption>
                    </figure></Link>
                  ))}
                </GalleryCol>
              ))}
            </GalleryContainer>
          </ContainerSticky>
        </ContainerScroll></div>
        )}
      </main>
  </SeaProjectShell>;
}
