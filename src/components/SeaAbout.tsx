import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUp, ArrowUpRight, ChevronDown } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AboutHero from "@/components/AboutHero";
import FounderSection from "@/components/FounderSection";
import SeaPeopleSections from "@/components/SeaPeopleSections";
import OurTeamShowcase from "@/components/OurTeamShowcase";
import WhatDefinesUs from "@/components/WhatDefinesUs";
import { scrollSeaToTop } from "@/components/SeaSmoothScroll";
import logoColor from "@/assets/sea-logo-color.png";
import awardIndiaDesign from "@/assets/sea-award-india-design.png";
import awardBharatBusiness from "@/assets/sea-award-bharat-business.png";
import awardArchitectureHerald from "@/assets/sea-award-architecture-herald.png";
import { getHomeUrl } from "@/lib/utils";

const awards = [
  { name: "THE INDIA DESIGN AWARDS", year: "2024", image: awardIndiaDesign, alt: "P.V. Naresh Kumar receiving the India Design Awards 2024 plaque on stage" },
  { name: "BHARAT BUSINESS AWARDS", year: "2024", image: awardBharatBusiness, alt: "P.V. Naresh Kumar receiving the Bharat Business Awards 2024 trophy and certificate" },
  { name: "ARCHITECTURAL EXCELLENCE AWARD", year: "2025", image: awardArchitectureHerald, alt: "P.V. Naresh Kumar holding the Architectural Excellence Award 2025 trophy and certificate at the Architecture Herald event" },
];

export default function SeaAbout() {
  const root = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownClosed, setDropdownClosed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const homeUrl = getHomeUrl();
  const whatWeDoUrl = getHomeUrl("studio.html#services");
  const handleProjectClick = () => {
    setDropdownClosed(true);
    setMenuOpen(false);
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setShowTop(window.scrollY > 600);
      const history = document.querySelector<HTMLElement>(".sea-history");
      if (!history) {
        setScrolled(window.scrollY > 60);
        return;
      }
      const rect = history.getBoundingClientRect();
      // While the history section is pinned it sits at the viewport top, so its
      // bottom equals its own height. It only drops below that once the pinned
      // sequence ends and the section starts scrolling away.
      setScrolled(rect.bottom < rect.height - 40);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      const conditions = context.conditions;
      if (!conditions || !root.current || conditions['reduce']) return;
      const scope = gsap.context(() => {
        // Section transitions: headings rise in, sections ease up as they enter.
        gsap.utils.toArray<HTMLElement>(".sea-awards").forEach((section) => {
          gsap.from(section, { y: 80, opacity: 0.4, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "top 55%", scrub: true } });
          const heading = section.querySelector(".sea-section-heading, .sea-footer-top h2");
          if (heading) gsap.from(heading, { y: 50, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 80%" } });
        });
        gsap.utils.toArray<HTMLElement>(".award-photo img").forEach((img) => {
          gsap.fromTo(img, { yPercent: -8, scale: 1.12 }, { yPercent: 8, scale: 1.12, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>(".sea-award").forEach((item) => {
          gsap.from(item.querySelector("h3"), { yPercent: 100, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 90%" } });
          gsap.from(item.querySelector(".award-year"), { scale: 0.8, opacity: 0, duration: 1, scrollTrigger: { trigger: item, start: "top 90%" } });
        });
      }, root);
      return () => scope.revert();
    });
    return () => media.revert();
  }, []);

  return <div className="sea-about" ref={root}>
    <header className={"sea-header" + (scrolled ? " is-scrolled" : "")}>
      <a href={homeUrl} aria-label="SEA home" className="sea-brand"><img src={logoColor} alt="SEA – Studio for Eclectic Architecture" /></a>
      <nav className="sea-header-nav" aria-label="Main navigation">
        <a href={homeUrl}>Home</a>
        <Link to="/about" aria-current="page">Who We Are</Link>
        <div
          className={`sea-nav-item${dropdownClosed ? " is-closed" : ""}`}
          onMouseEnter={() => setDropdownClosed(false)}
          onMouseLeave={() => setDropdownClosed(false)}
        >
          <Link
            to="/projects/$slug"
            params={{ slug: "architecture" }}
            className="sea-nav-has-sub"
            onClick={handleProjectClick}
          >
            <span>Projects</span>
            <ChevronDown className="sea-nav-arrow" aria-hidden="true" />
          </Link>
          <div className="sea-nav-sub" role="menu" aria-label="Project categories">
            <Link to="/projects/$slug" params={{ slug: "architecture" }} onClick={handleProjectClick}>Architecture</Link>
            <Link to="/projects/$slug" params={{ slug: "interior" }} onClick={handleProjectClick}>Interior</Link>
            <Link to="/projects/$slug" params={{ slug: "landscape" }} onClick={handleProjectClick}>Landscape</Link>
            <Link to="/projects/$slug" params={{ slug: "bim" }} onClick={handleProjectClick}>BIM</Link>
          </div>
        </div>
        <Link to="/careers">Careers</Link>
        <Link to="/contact">Contact</Link>
      </nav>
      <button type="button" className="sea-menu-toggle" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
        <span className="sea-menu-line sea-menu-line-a" />
        <span className="sea-menu-line sea-menu-line-b" />
      </button>
    </header>
    {menuOpen && (
      <div className="sea-menu-overlay" role="dialog" aria-label="Menu">
        <button type="button" className="sea-menu-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
        <nav aria-label="Main navigation">
          <a href={homeUrl} onClick={() => setMenuOpen(false)}>Home</a>
          <Link to="/about" aria-current="page" onClick={() => setMenuOpen(false)}>Who We Are</Link>
          <div className="sea-nav-item">
            <Link to="/projects/$slug" params={{ slug: "architecture" }} className="sea-nav-has-sub" onClick={handleProjectClick}>
              <span>Projects</span>
              <ChevronDown className="sea-nav-arrow" aria-hidden="true" />
            </Link>
            <div className="sea-nav-sub" role="menu" aria-label="Project categories">
              <Link to="/projects/$slug" params={{ slug: "architecture" }} onClick={handleProjectClick}>Architecture</Link>
              <Link to="/projects/$slug" params={{ slug: "interior" }} onClick={handleProjectClick}>Interior</Link>
              <Link to="/projects/$slug" params={{ slug: "landscape" }} onClick={handleProjectClick}>Landscape</Link>
              <Link to="/projects/$slug" params={{ slug: "bim" }} onClick={handleProjectClick}>BIM</Link>
            </div>
          </div>
          <Link to="/careers" onClick={() => setMenuOpen(false)}>Careers</Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>
        </nav>
      </div>
    )}

    <main>
      <AboutHero />

      <FounderSection />
      <OurTeamShowcase title="THE MINDS THAT MAKE SEAIPL" />

      <WhatDefinesUs />

      <section className="sea-awards">
        <div className="sea-section-heading"><h2>RECOGNITION OF EXCELLENCE<span className="award-gold">.</span></h2></div>
        <div className="sea-awards-list">{awards.map((award, i) => <article className="sea-award" key={award.name}><div className="award-card-top"><span className="award-index">0{i + 1}</span><span className="award-year">{award.year}</span></div><div className="award-photo"><img src={award.image} alt={award.alt} loading="lazy" /></div><div className="award-card-bottom"><div className="award-title-mask"><h3>{award.name}</h3></div><ArrowUpRight aria-hidden="true" /></div></article>)}</div>
      </section>
      <SeaPeopleSections showTeamMeta={false} parts="testimonials" />
    </main>
    <footer className="sea-footer" id="contact">
      <div className="sea-footer-top"><h2>Where vision<br />takes form</h2><address><a href="tel:+917075779600">+91 7075779600</a><a href="mailto:operations@s4eaindia.com">operations@s4eaindia.com</a></address></div>
      <div className="sea-footer-bottom"><span>© 2026 SEA – Studio for Eclectic Architecture</span><nav aria-label="Footer"><Link to="/about">Who We Are</Link><Link to="/projects/$slug" params={{ slug: "architecture" }}>Projects</Link><Link to="/careers">Careers</Link><a href={whatWeDoUrl}>What We Do</a><Link to="/contact">Contact</Link></nav></div>
    </footer>
    <button type="button" className={"sea-scroll-top" + (showTop ? " is-visible" : "")} aria-label="Scroll to top" onClick={scrollSeaToTop}><ArrowUp size={20} aria-hidden="true" /></button>
  </div>;
}