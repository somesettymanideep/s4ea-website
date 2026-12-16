import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUp, ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoColor from "@/assets/sea-logo-color.png";
import SeaLogoMark from "@/components/SeaLogoMark";
import { scrollSeaToTop } from "@/components/SeaSmoothScroll";
import { getHomeUrl } from "@/lib/utils";

export default function SeaProjectShell({
  children,
  heroHeader = false,
  footerHeading,
}: {
  children: ReactNode;
  heroHeader?: boolean;
  footerHeading?: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownClosed, setDropdownClosed] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const rawPathname = useLocation({ select: (location) => location.pathname });
  const pathname = typeof rawPathname === "string" ? rawPathname : typeof rawPathname === "object" && rawPathname && "pathname" in rawPathname ? String((rawPathname as { pathname: string }).pathname) : "";
  const homeUrl = getHomeUrl();
  const whatWeDoUrl = getHomeUrl("studio.html#services");
  useEffect(() => {
    const read = () => {
      const gallery = shellRef.current?.querySelector(".project-morph");
      setScrolled(heroHeader && gallery ? gallery.getBoundingClientRect().bottom <= 0 : window.scrollY > 60);
      setShowTop(window.scrollY > 600);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, [heroHeader, pathname]);
  useEffect(() => {
    setDropdownClosed(false);
  }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [menuOpen]);
  const handleProjectClick = () => {
    setDropdownClosed(true);
    setMenuOpen(false);
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  };
  const projectLinks = <>
    <Link to="/projects/$slug" params={{ slug: "architecture" }} onClick={handleProjectClick}>Architecture</Link>
    <Link to="/projects/$slug" params={{ slug: "interior" }} onClick={handleProjectClick}>Interior</Link>
    <Link to="/projects/$slug" params={{ slug: "landscape" }} onClick={handleProjectClick}>Landscape</Link>
    <Link to="/projects/$slug" params={{ slug: "bim" }} onClick={handleProjectClick}>BIM</Link>
  </>;
  const navigation = <>
    <a href={homeUrl} onClick={() => setMenuOpen(false)}>Home</a>
    <Link to="/about" onClick={() => setMenuOpen(false)}>Who We Are</Link>
    <div
      className={`sea-nav-item${dropdownClosed ? " is-closed" : ""}`}
      onMouseEnter={() => setDropdownClosed(false)}
      onMouseLeave={() => setDropdownClosed(false)}
    >
      <Link
        to="/projects/$slug"
        params={{ slug: "architecture" }}
        aria-current={pathname.startsWith("/projects") ? "page" : undefined}
        onClick={handleProjectClick}
        className="sea-nav-has-sub"
      >
        <span>Projects</span>
        <ChevronDown className="sea-nav-arrow" aria-hidden="true" />
      </Link>
      <div className="sea-nav-sub" role="menu" aria-label="Project categories">{projectLinks}</div>
    </div>
    <Link to="/careers" aria-current={pathname === "/careers" ? "page" : undefined} onClick={() => setMenuOpen(false)}>Careers</Link>
    <Link to="/contact" aria-current={pathname === "/contact" ? "page" : undefined} onClick={() => setMenuOpen(false)}>Contact</Link>
  </>;
  return <div ref={shellRef} className={"sea-projects" + (heroHeader ? " sea-projects-detail" : "")}>
    <header className={"sea-header" + (scrolled ? " is-scrolled" : "")}>
      <a href={homeUrl} aria-label="SEA home" className="sea-brand">{heroHeader && !scrolled ? <SeaLogoMark className="sea-brand-white" /> : <img src={logoColor} alt="SEA – Studio for Eclectic Architecture" />}</a>
      <nav className="sea-header-nav" aria-label="Main navigation">{navigation}</nav>
      <Button variant="ghost" size="icon" className="sea-menu-toggle" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><Menu /></Button>
    </header>
    {menuOpen && <div className="sea-menu-overlay" role="dialog" aria-modal="true" aria-label="Menu">
      <Button autoFocus variant="ghost" size="icon" className="sea-menu-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X /></Button>
      <nav aria-label="Mobile navigation">{navigation}</nav>
    </div>}
    {children}
    <footer className="sea-footer" id="contact">
      <div className="sea-footer-top"><h2>{footerHeading ?? <>Let’s Create<br />Something Meaningful</>}</h2><address>
        <a href="tel:+917075779600">+91 7075779600</a><a href="mailto:operations@s4eaindia.com">operations@s4eaindia.com</a>
      </address></div>
      <div className="sea-footer-bottom"><span>© 2026 SEA – Studio for Eclectic Architecture</span><nav aria-label="Footer">
        <Link to="/about">Who We Are</Link><Link to="/projects/$slug" params={{ slug: "architecture" }}>Projects</Link><Link to="/careers">Careers</Link><a href={whatWeDoUrl}>What We Do</a><Link to="/contact">Contact</Link>
      </nav></div>
    </footer>
    <Button variant="ghost" size="icon" className={"sea-scroll-top" + (showTop ? " is-visible" : "")} aria-label="Scroll to top" onClick={scrollSeaToTop}><ArrowUp aria-hidden="true" /></Button>
  </div>;
}