import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Box,
  Building2,
  CalendarClock,
  CheckCircle2,
  Coins,
  Cpu,
  FileSpreadsheet,
  GitMerge,
  Layers,
  Leaf,
  Ruler,
  ScanLine,
  ShieldCheck,
} from "lucide-react";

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
    description:
      "LOD 100–400 architectural models, construction documentation, and as-built models.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Structural BIM Modeling",
    description:
      "RCC and steel structural modeling, reinforcement coordination, and shop drawings.",
    icon: Layers,
  },
  {
    number: "03",
    title: "MEP BIM Modeling",
    description:
      "HVAC, electrical, plumbing and fire protection modeling with multidisciplinary coordination.",
    icon: Cpu,
  },
  {
    number: "04",
    title: "BIM Coordination & Clash Detection",
    description: "Identification and resolution of clashes before construction.",
    icon: GitMerge,
  },
  {
    number: "05",
    title: "Quantity Take-Off (5D BIM)",
    description: "Accurate quantities and BOQs extracted directly from BIM models.",
    icon: FileSpreadsheet,
  },
  {
    number: "06",
    title: "Scan to BIM",
    description: "Conversion of point cloud and survey data into intelligent BIM models.",
    icon: ScanLine,
  },
  {
    number: "07",
    title: "Construction Documentation",
    description:
      "Plans, elevations, sections, schedules and detailed drawings generated from BIM models.",
    icon: Ruler,
  },
];

const BIM_DIMENSIONS = [
  {
    code: "3D",
    label: "Intelligent Modeling",
    icon: Box,
  },
  {
    code: "4D",
    label: "Time & Construction Sequencing",
    icon: CalendarClock,
  },
  {
    code: "5D",
    label: "Cost Estimation and Quantity Management",
    icon: Coins,
  },
  {
    code: "6D",
    label: "Sustainability & Facility Management",
    icon: Leaf,
  },
];

const SOFTWARE_EXPERTISE = [
  "Autodesk Revit",
  "Autodesk Navisworks",
  "AutoCAD",
  "Dynamo",
  "Twinmotion",
];

const WHY_CHOOSE_SEA = [
  "Integrated Architecture, Structural & MEP BIM services",
  "Quality-focused BIM deliverables",
  "Experienced coordination team",
  "Cost-effective and timely project execution",
  "Client-centric approach with scalable BIM solutions",
];

export default function SeaBimSection() {
  return (
    <div className="sea-bim">
      {/* Why BIM & Key Benefits */}
      <section className="sea-bim-band sea-bim-overview" aria-labelledby="bim-why-heading">
        <div className="sea-bim-container sea-bim-split">
          <div className="sea-bim-why">
            <span className="sea-bim-eyebrow">Digital Lifecycle Precision</span>
            <h2 id="bim-why-heading" className="sea-bim-heading">
              Why BIM<span className="sea-projects-dot">?</span>
            </h2>
            <p className="sea-bim-body">
              BIM is an intelligent digital process that creates and manages accurate building
              information throughout the project lifecycle. It enables better visualization,
              coordination, planning, estimation, and decision-making for all stakeholders.
            </p>
          </div>

          <div className="sea-bim-benefits-card" aria-labelledby="bim-benefits-heading">
            <h3 id="bim-benefits-heading" className="sea-bim-subheading">
              Key Benefits
            </h3>
            <ul className="sea-bim-checklist">
              {KEY_BENEFITS.map((benefit) => (
                <li key={benefit}>
                  <CheckCircle2 size={18} className="sea-bim-check-icon" aria-hidden="true" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Our BIM Services */}
      <section className="sea-bim-band sea-bim-services" aria-labelledby="bim-services-heading">
        <div className="sea-bim-container">
          <div className="sea-bim-section-head">
            <span className="sea-bim-eyebrow">Core Capabilities</span>
            <h2 id="bim-services-heading" className="sea-bim-heading">
              Our BIM Services<span className="sea-projects-dot">.</span>
            </h2>
          </div>

          <div className="sea-bim-services-grid">
            {BIM_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article key={service.number} className="sea-bim-service-card">
                  <div className="sea-bim-service-top">
                    <span className="sea-bim-service-num">{service.number}</span>
                    <span className="sea-bim-service-icon" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                  </div>
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* BIM Dimensions (Dark Contrast Band) */}
      <section className="sea-bim-band sea-bim-dimensions" aria-labelledby="bim-dimensions-heading">
        <div className="sea-bim-container">
          <div className="sea-bim-section-head sea-bim-section-head--light">
            <span className="sea-bim-eyebrow">Multi-Dimensional Intelligence</span>
            <h2 id="bim-dimensions-heading" className="sea-bim-heading">
              BIM Dimensions<span className="sea-projects-dot">.</span>
            </h2>
          </div>

          <div className="sea-bim-dimensions-grid">
            {BIM_DIMENSIONS.map((dim) => {
              const Icon = dim.icon;
              return (
                <article key={dim.code} className="sea-bim-dim-card">
                  <div className="sea-bim-dim-head">
                    <span className="sea-bim-dim-code">{dim.code}</span>
                    <Icon size={22} className="sea-bim-dim-icon" aria-hidden="true" />
                  </div>
                  <p className="sea-bim-dim-label">{dim.label}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Software Expertise & Why Choose Studio for Eclectic Architecture */}
      <section className="sea-bim-band sea-bim-expertise" aria-labelledby="bim-software-heading">
        <div className="sea-bim-container sea-bim-split sea-bim-split--balanced">
          <div className="sea-bim-software-block">
            <span className="sea-bim-eyebrow">Technology Stack</span>
            <h2 id="bim-software-heading" className="sea-bim-heading">
              Software Expertise<span className="sea-projects-dot">.</span>
            </h2>
            <ul className="sea-bim-software-list" aria-label="BIM software tools">
              {SOFTWARE_EXPERTISE.map((tool) => (
                <li key={tool} className="sea-bim-software-pill">
                  <span>{tool}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="sea-bim-why-sea-card" aria-labelledby="bim-why-sea-heading">
            <div className="sea-bim-why-sea-head">
              <ShieldCheck size={22} className="sea-bim-check-icon" aria-hidden="true" />
              <h2 id="bim-why-sea-heading" className="sea-bim-subheading">
                Why Choose Studio for Eclectic Architecture?
              </h2>
            </div>
            <ul className="sea-bim-checklist">
              {WHY_CHOOSE_SEA.map((reason) => (
                <li key={reason}>
                  <CheckCircle2 size={18} className="sea-bim-check-icon" aria-hidden="true" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Let's Build Digitally CTA */}
      <section className="sea-bim-band sea-bim-cta" aria-labelledby="bim-cta-heading">
        <div className="sea-bim-container sea-bim-cta-box">
          <div className="sea-bim-cta-copy">
            <span className="sea-bim-eyebrow">Collaborate With SEA</span>
            <h2 id="bim-cta-heading" className="sea-bim-heading">
              Let&apos;s Build Digitally<span className="sea-projects-dot">.</span>
            </h2>
            <p className="sea-bim-body">
              Partner with Studio for Eclectic Architecture India Pvt. Ltd. to streamline design
              coordination, improve construction efficiency, and deliver projects with confidence
              using advanced BIM technology.
            </p>
          </div>
          <Link to="/contact" className="sea-bim-cta-btn">
            <span>Start a BIM Enquiry</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
