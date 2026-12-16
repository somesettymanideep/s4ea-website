import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Handshake,
  Layers,
  Users,
} from "lucide-react";
import SeaProjectShell from "@/components/SeaProjectShell";
import { SEA_PROJECT_CATEGORY_HEADING_LINES } from "@/lib/projects";

import bimBannerImg from "@/assets/bim/bim-hero-wireframe.jpg";
import dim3dImg from "@/assets/3D Intelligent Modeling.png";
import dim4dImg from "@/assets/4D.png";
import dim5dImg from "@/assets/5D.png";
import dim6dImg from "@/assets/6D.png";
import architecturalBimImg from "@/assets/architectural-bim-modeling.png";
import structuralBimImg from "@/assets/structural-bim-modeling.png";
import mepBimImg from "@/assets/mep-bim-modeling.png";
import clashDetectionImg from "@/assets/clash-detection.png";
import quantityTakeOffImg from "@/assets/quantity-take-off.png";
import scanToBimImg from "@/assets/scan-to-bim.png";
import constructionDocumentationImg from "@/assets/construction-documentation.png";
import revitLogo from "@/assets/auto-desk.png";
import autocadLogo from "@/assets/Autocad.png";
import navisworksLogo from "@/assets/Navisworks.png";
import dynamoLogo from "@/assets/Dynamo.png";
import twinmotionLogo from "@/assets/Twinmotion.png";
import whyChooseOneImg from "@/assets/why-choose-one.png";
import whyChooseTwoImg from "@/assets/whychoose-two.png";
import whyChooseThreeImg from "@/assets/whychoose-three.png";
import whyChooseFourImg from "@/assets/whychoose-four.png";

const KEY_BENEFITS = [
  "3D intelligent building models",
  "Clash detection and coordination",
  "Accurate quantity take-offs and BOQs",
  "Reduced construction errors and rework",
  "Improved collaboration among project teams",
  "Enhanced project planning and scheduling",
  "Cost and time optimization",
  "Construction-ready documentation",
];

const BIM_SERVICES = [
  {
    number: "01",
    title: "Architectural BIM Modeling",
    detail: "LOD 100–400 architectural models, construction documentation, and as-built models.",
    image: architecturalBimImg,
    alt: "Architectural BIM building model visualization",
  },
  {
    number: "02",
    title: "Structural BIM Modeling",
    detail: "RCC and steel structural modeling, reinforcement coordination, and shop drawings.",
    image: structuralBimImg,
    alt: "3D structural steel and concrete framing BIM model",
  },
  {
    number: "03",
    title: "MEP BIM Modeling",
    detail: "HVAC, electrical, plumbing and fire protection modeling with multidisciplinary coordination.",
    image: mepBimImg,
    alt: "Color-coded MEP systems BIM coordination model",
  },
  {
    number: "04",
    title: "BIM Coordination & Clash Detection",
    detail: "Identification and resolution of clashes before construction.",
    image: clashDetectionImg,
    alt: "Multidisciplinary BIM coordination and clash detection model",
  },
  {
    number: "05",
    title: "Quantity Take-Off (5D BIM)",
    detail: "Accurate quantities and BOQs extracted directly from BIM models.",
    image: quantityTakeOffImg,
    alt: "Blueprints and calculator representing 5D BIM quantity take-off",
  },
  {
    number: "06",
    title: "Scan to BIM",
    detail: "Conversion of point cloud and survey data into intelligent BIM models.",
    image: scanToBimImg,
    alt: "Point-cloud scan to intelligent BIM model",
  },
  {
    number: "07",
    title: "Construction Documentation",
    detail: "Plans, elevations, sections, schedules and detailed drawings generated from BIM models.",
    image: constructionDocumentationImg,
    alt: "Technical architectural CAD and Revit construction documentation sheet",
  },
];

const BIM_DIMENSIONS = [
  {
    code: "3D",
    title: "Intelligent Modeling",
    image: dim3dImg,
    alt: "3D intelligent architectural and wireframe BIM model",
  },
  {
    code: "4D",
    title: "Time & Construction Sequencing",
    image: dim4dImg,
    alt: "4D construction sequencing with tower crane and structural frame",
  },
  {
    code: "5D",
    title: "Cost Estimation & Quantity Management",
    image: dim5dImg,
    alt: "5D BIM cost estimation and quantity management",
  },
  {
    code: "6D",
    title: "Sustainability & Facility Management",
    image: dim6dImg,
    alt: "6D sustainable biophilic building facade and facility lifecycle",
  },
];

const SOFTWARE_TOOLS = [
  { name: "Autodesk Revit", image: revitLogo },
  { name: "AutoCAD", image: autocadLogo },
  { name: "Autodesk Navisworks", image: navisworksLogo },
  { name: "Dynamo", image: dynamoLogo },
  { name: "Twinmotion", image: twinmotionLogo },
];

const WHY_CHOOSE_ITEMS = [
  {
    label: "Integrated Architecture, Structural & MEP BIM services",
    icon: Layers,
    image: whyChooseOneImg,
    alt: "Integrated Architecture, Structural, and MEP BIM building cutaway",
  },
  {
    label: "Quality-focused BIM deliverables",
    icon: Award,
    image: whyChooseTwoImg,
    alt: "Quality-focused BIM construction documentation and deliverables",
  },
  {
    label: "Experienced coordination team",
    icon: Users,
    image: clashDetectionImg,
    alt: "Multidisciplinary BIM coordination and clash detection model",
  },
  {
    label: "Cost-effective and timely project execution",
    icon: Calendar,
    image: whyChooseThreeImg,
    alt: "4D construction scheduling for cost-effective and timely project execution",
  },
  {
    label: "Client-centric approach with scalable BIM solutions",
    icon: Handshake,
    image: whyChooseFourImg,
    alt: "Client-centric scalable 3D architectural BIM model",
  },
];

export default function SeaBimCopy() {
  const mainRef = useRef<HTMLElement>(null);
  const servicesRailRef = useRef<HTMLDivElement>(null);
  const [activeServiceIndex, setActiveServiceIndex] = useState<number | null>(null);
  const [activeWhyIndex, setActiveWhyIndex] = useState(0);
  const activeWhy = WHY_CHOOSE_ITEMS[activeWhyIndex] ?? WHY_CHOOSE_ITEMS[0];

  useEffect(() => {
    const page = mainRef.current;
    if (!page || typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    let started = false;

    const start = () => {
      if (started || document.documentElement.classList.contains("sea-pre-lock")) return;
      started = true;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const reveal = (
          targets: Element | Element[] | NodeListOf<Element>,
          trigger: Element | null,
          stagger = 0.09,
          startPos = "top 84%",
        ) => {
          if (!trigger) return;
          gsap.from(targets, {
            y: 32,
            opacity: 0,
            duration: 0.85,
            stagger,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: {
              trigger,
              start: startPos,
              once: true,
            },
          });
        };

        const intro = page.querySelector("#bim2-intro");
        if (intro) {
          reveal(intro.querySelectorAll(".sea-bim2-intro-lead"), intro, 0, "top 88%");
        }

        const about = page.querySelector("#bim2-about");
        if (about) {
          reveal(about.querySelectorAll(".sea-bim2-why-bim-copy-col, .sea-bim2-benefits-card"), about, 0.12);
          reveal(about.querySelectorAll(".sea-bim2-benefits-list li"), about, 0.045);
        }

        const services = page.querySelector("#bim2-services");
        if (services) {
          reveal(services.querySelectorAll(".sea-bim2-services-header"), services, 0);
          reveal(services.querySelectorAll(".sea-bim2-service-card"), services, 0.065);
        }

        const dimensions = page.querySelector("#bim2-dimensions");
        if (dimensions) {
          reveal(dimensions.querySelectorAll(".sea-bim2-dimensions-intro"), dimensions, 0);
          reveal(dimensions.querySelectorAll(".sea-bim2-dim-card"), dimensions, 0.09);
        }

        const software = page.querySelector("#bim2-software");
        if (software) {
          reveal(software.querySelectorAll(".sea-bim2-software-intro"), software, 0);
          reveal(software.querySelectorAll(".sea-bim2-software-item"), software, 0.07);
        }

        const why = page.querySelector("#bim2-why");
        if (why) {
          reveal(why.querySelectorAll(".sea-bim2-why-media, .sea-bim2-why-content"), why, 0.14);
        }

        const cta = page.querySelector("#bim2-cta");
        if (cta) {
          reveal(cta.querySelectorAll(".sea-bim2-cta-row > *"), cta, 0.1, "top 90%");
        }

        ScrollTrigger.refresh();
      });
    };

    start();
    const observer = new MutationObserver(start);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", onLoad);
      mm.revert();
    };
  }, []);

  const stepServices = (direction: -1 | 1) => {
    setActiveServiceIndex((prev) => {
      if (prev === null) return direction === 1 ? 0 : BIM_SERVICES.length - 1;
      return (prev + direction + BIM_SERVICES.length) % BIM_SERVICES.length;
    });
    const rail = servicesRailRef.current;
    if (rail && typeof rail.scrollBy === "function") {
      rail.scrollBy({ left: direction * 240, behavior: "smooth" });
    }
  };

  const [bannerLine1, bannerLine2] = SEA_PROJECT_CATEGORY_HEADING_LINES.bim;

  return (
    <SeaProjectShell heroHeader footerHeading={<>Precision models<br />behind every build.</>}>
      <main ref={mainRef} className="sea-bim2">
        {/* 1. SUBPAGE HERO BANNER */}
        <section className="sea-projects-hero-banner" aria-labelledby="projects-heading">
          <div className="sea-projects-hero-banner-media">
            <img
              src={bimBannerImg}
              alt="BIM Portfolio — Modern building transitioning into a glowing cyan 3D BIM wireframe model"
              className="sea-projects-hero-banner-img"
              loading="eager"
            />
            <div className="sea-projects-hero-banner-overlay" aria-hidden="true" />
          </div>
          <div className="sea-projects-hero-banner-content">
            <h1 id="projects-heading" className="sea-projects-hero-banner-title">
              <span className="sea-projects-heading-line">{bannerLine1}</span>
              <span className="sea-projects-heading-line">
                {bannerLine2}<span className="sea-projects-dot">.</span>
              </span>
            </h1>
          </div>
        </section>

        {/* 2. BIM OVERVIEW PARAGRAPH BAND */}
        <section id="bim2-intro" className="sea-bim2-intro" aria-label="BIM Services Overview">
          <div className="sea-bim2-container sea-bim2-intro-inner">
            <p className="sea-bim2-intro-lead">
              At Studio for Eclectic Architecture India Pvt. Ltd., we provide Building Information
              Modeling (BIM) services that integrate architecture, structural and MEP disciplines
              into intelligent digital models. Our BIM workflow improves collaboration, minimizes
              design conflicts, reduces rework, and enables efficient project delivery from concept
              to construction.
            </p>
          </div>
        </section>

        {/* 2. WHY BIM & KEY BENEFITS BAND */}
        <section id="bim2-about" className="sea-bim2-about" aria-labelledby="bim2-about-title">
          <div className="sea-bim2-container sea-bim2-about-grid">
            <div className="sea-bim2-why-bim-copy-col">
              <h2 id="bim2-about-title" className="sea-bim2-section-title">
                Why BIM<span className="sea-bim2-accent">?</span>
              </h2>

              <p className="sea-bim2-why-bim-body">
                BIM is an intelligent digital process that creates and manages accurate building
                information throughout the project lifecycle. It enables better visualization,
                coordination, planning, estimation, and decision-making for all stakeholders.
              </p>
            </div>

            <div className="sea-bim2-benefits-card" aria-labelledby="bim2-benefits-title">
              <h3 id="bim2-benefits-title" className="sea-bim2-section-title">
                Key Benefits
              </h3>

              <ul className="sea-bim2-benefits-list">
                {KEY_BENEFITS.map((benefit) => (
                  <li key={benefit}>
                    <CheckCircle2 size={18} className="sea-bim2-benefit-icon" aria-hidden="true" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 3. OUR BIM SERVICES BAND */}
        <section id="bim2-services" className="sea-bim2-services" aria-labelledby="bim2-services-title">
          <div className="sea-bim2-container sea-bim2-services-layout">
            <div className="sea-bim2-services-header">
              <h2 id="bim2-services-title" className="sea-bim2-section-title sea-bim2-services-title">
                BIM Services
              </h2>

              <div className="sea-bim2-services-nav">
                <button
                  type="button"
                  className="sea-bim2-circle-btn"
                  aria-label="Previous BIM service"
                  onClick={() => stepServices(-1)}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="sea-bim2-circle-btn"
                  aria-label="Next BIM service"
                  onClick={() => stepServices(1)}
                >
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="sea-bim2-services-rail" ref={servicesRailRef}>
              {BIM_SERVICES.map((service, index) => (
                <article
                  key={service.number}
                  className={`sea-bim2-service-card${activeServiceIndex === index ? " is-active" : ""}`}
                  title={service.detail}
                  onClick={() => setActiveServiceIndex(index)}
                >
                  <div className="sea-bim2-service-head">
                    <span className="sea-bim2-service-num">{service.number}</span>
                    <h3>{service.title}</h3>
                  </div>
                  <div className="sea-bim2-service-thumb">
                    <img src={service.image} alt={service.alt} loading="lazy" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. BIM DIMENSIONS BAND */}
        <section id="bim2-dimensions" className="sea-bim2-dimensions" aria-labelledby="bim2-dimensions-title">
          <div className="sea-bim2-container sea-bim2-dimensions-layout">
            <div className="sea-bim2-dimensions-intro">
              <h2 id="bim2-dimensions-title" className="sea-bim2-section-title">
                BIM
                <br />
                DIMENSIONS
              </h2>
            </div>

            <div className="sea-bim2-dimensions-strip">
              {BIM_DIMENSIONS.map((dim) => (
                <article key={dim.code} className="sea-bim2-dim-card">
                  <div className="sea-bim2-dim-copy">
                    <span className="sea-bim2-dim-code">{dim.code}</span>
                    <p>{dim.title}</p>
                  </div>
                  <div className="sea-bim2-dim-media">
                    <img src={dim.image} alt={dim.alt} loading="lazy" />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. SOFTWARE EXPERTISE BAND */}
        <section id="bim2-software" className="sea-bim2-software" aria-labelledby="bim2-software-title">
          <div className="sea-bim2-container sea-bim2-software-layout">
            <div className="sea-bim2-software-intro">
              <h2 id="bim2-software-title" className="sea-bim2-section-title">
                SOFTWARE
                <br />
                EXPERTISE
              </h2>
            </div>

            <ul className="sea-bim2-software-grid" aria-label="BIM software expertise">
              {SOFTWARE_TOOLS.map((tool) => (
                <li key={tool.name} className="sea-bim2-software-item">
                  <div className="sea-bim2-software-logo">
                    <img src={tool.image} alt={`${tool.name} logo`} loading="lazy" />
                  </div>
                  <span className="sea-bim2-software-name">{tool.name}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6. WHY CHOOSE STUDIO FOR ECLECTIC ARCHITECTURE BAND */}
        <section id="bim2-why" className="sea-bim2-why" aria-labelledby="bim2-why-title">
          <div className="sea-bim2-container sea-bim2-why-grid">
            <div className="sea-bim2-why-media">
              <div className="sea-bim2-why-frame">
                {activeWhy && (
                  <img
                    key={activeWhy.label}
                    src={activeWhy.image}
                    alt={activeWhy.alt}
                    loading="lazy"
                  />
                )}
              </div>
            </div>

            <div className="sea-bim2-why-content">
              <h2 id="bim2-why-title" className="sea-bim2-section-title">
                Why Choose Studio for
                <br />
                <span className="sea-bim2-accent">Eclectic Architecture?</span>
              </h2>

              <ul className="sea-bim2-why-list" aria-label="Reasons to choose Studio for Eclectic Architecture">
                {WHY_CHOOSE_ITEMS.map((item, index) => {
                  const Icon = item.icon;
                  const isActive = index === activeWhyIndex;
                  return (
                    <li key={item.label}>
                      <button
                        type="button"
                        className={`sea-bim2-why-item-btn${isActive ? " is-active" : ""}`}
                        aria-pressed={isActive}
                        onClick={() => setActiveWhyIndex(index)}
                        onMouseEnter={() => setActiveWhyIndex(index)}
                        onFocus={() => setActiveWhyIndex(index)}
                      >
                        <Icon size={24} strokeWidth={1.65} className="sea-bim2-why-icon" aria-hidden="true" />
                        <span>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* 7. LET'S BUILD DIGITALLY CTA BAND */}
        <section id="bim2-cta" className="sea-bim2-cta" aria-labelledby="bim2-cta-title">
          <div className="sea-bim2-container sea-bim2-cta-row">
            <h2 id="bim2-cta-title" className="sea-bim2-cta-title">
              LET&apos;S BUILD <span className="sea-bim2-cta-accent">DIGITALLY.</span>
            </h2>

            <p className="sea-bim2-cta-copy">
              Partner with Studio for Eclectic Architecture India Pvt. Ltd. to streamline design
              coordination and deliver projects with confidence using BIM technology.
            </p>

            <Link to="/contact" className="sea-bim2-cta-btn">
              <span>Contact Our Team</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </SeaProjectShell>
  );
}
