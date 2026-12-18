import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronLeft, ChevronRight, X, Sparkles, Compass } from "lucide-react";

import harikaImg from "@/assets/harika.png";
import venkatramanaImg from "@/assets/Ventakaramana.png";
import gundaPadmaImg from "@/assets/gunda Padma.png";
import deepuDivakaranImg from "@/assets/deepu divakaran.png";
import bopannaImg from "@/assets/bopanna.jpg";
import vedaKuchipudiImg from "@/assets/Veda kuchipudi.png";
import sudhaParameshImg from "@/assets/Sudha Sr. Architect.png";
import raviImg from "@/assets/Ravi - Site Supervisor.png";
import yaminiImg from "@/assets/Yamini - Admin Manager.png";
import faizImg from "@/assets/faiz- office-assitant.png";

const AUTOPLAY_INTERVAL_MS = 5000;

export interface TeamMemberCard {
  id: string;
  name: string;
  role: string;
  image: string;
  alt: string;
  bio: string;
  specialization: string;
}

export const OUR_TEAM_MEMBERS: TeamMemberCard[] = [
  {
    id: "harika",
    name: "Harika",
    role: "CUSTOMER RELATIONSHIP MANAGER",
    image: harikaImg,
    alt: "Harika, Customer Relationship Manager portrait",
    bio: "Leading client communication, project onboarding, and long-term relationship management across SEA's studio engagements.",
    specialization: "Client Relations & Coordination",
  },
  {
    id: "venkatramana",
    name: "Venkatramana",
    role: "SR. ACCOUNTANT",
    image: venkatramanaImg,
    alt: "Venkatramana, Sr. Accountant portrait",
    bio: "Overseeing financial planning, project accounting, billing, and statutory compliance across studio operations.",
    specialization: "Finance & Accounting",
  },
  {
    id: "gunda-padma",
    name: "Gunda Padma",
    role: "MANAGER - OPERATIONS",
    image: gundaPadmaImg,
    alt: "Gunda Padma, Manager - Operations portrait",
    bio: "Coordinating studio workflows, resource planning, and day-to-day operational execution across multidisciplinary teams.",
    specialization: "Studio Operations & Management",
  },
  {
    id: "deepu-divakaran",
    name: "Deepu Divakaran",
    role: "SR. ARCHITECT",
    image: deepuDivakaranImg,
    alt: "Deepu Divakaran, Sr. Architect portrait",
    bio: "Leading spatial concepts, technical documentation, and multidisciplinary architectural execution across complex commissions.",
    specialization: "Senior Architectural Leadership",
  },
  {
    id: "bopanna",
    name: "Bopanna",
    role: "3D VISUALISER",
    image: bopannaImg,
    alt: "Bopanna, 3D Visualiser portrait",
    bio: "Crafting photorealistic architectural visualisations, lighting studies, and spatial renders that bring design concepts to life.",
    specialization: "3D Visualisation & Rendering",
  },
  {
    id: "veda-kuchipudi",
    name: "Veda Kuchipudi",
    role: "JR. ARCHITECT",
    image: vedaKuchipudiImg,
    alt: "Veda Kuchipudi, Jr. Architect portrait",
    bio: "Supporting architectural design development, drafting, spatial research, and detail-oriented project delivery.",
    specialization: "Architectural Design & Drafting",
  },
  {
    id: "sudha-paramesh",
    name: "Sudha Paramesh",
    role: "SR. ARCHITECT",
    image: sudhaParameshImg,
    alt: "Sudha Paramesh, Sr. Architect portrait",
    bio: "Leading senior architectural design, spatial planning, and comprehensive project execution across diverse typologies.",
    specialization: "Senior Architectural Leadership",
  },
  {
    id: "ravi",
    name: "Ravi",
    role: "SITE SUPERVISOR",
    image: raviImg,
    alt: "Ravi, Site Supervisor portrait",
    bio: "Overseeing on-site construction execution, contractor coordination, quality checks, and day-to-day site supervision.",
    specialization: "Site Supervision & Execution",
  },
  {
    id: "yamini",
    name: "Yamini",
    role: "ADMIN MANAGER",
    image: yaminiImg,
    alt: "Yamini, Admin Manager portrait",
    bio: "Managing studio administration, internal coordination, documentation workflows, and team support operations.",
    specialization: "Administration & Operations",
  },
  {
    id: "faiz",
    name: "Faiz",
    role: "OFFICE ASSISTANT",
    image: faizImg,
    alt: "Faiz, Office Assistant portrait",
    bio: "Supporting daily studio operations, office logistics, and seamless coordination across project teams.",
    specialization: "Office Support & Logistics",
  },
];

function getVisibleColumnCount(): number {
  if (typeof window === "undefined") return 4;
  if (window.matchMedia("(max-width: 480px)").matches) return 1;
  if (window.matchMedia("(max-width: 991px)").matches) return 2;
  return 4;
}

interface OurTeamShowcaseProps {
  title?: string;
  titleOur?: string;
  titleTeam?: string;
  members?: TeamMemberCard[];
  className?: string;
}

export default function OurTeamShowcase({
  title,
  titleOur = "OUR",
  titleTeam = "TEAM",
  members = OUR_TEAM_MEMBERS,
  className = "",
}: OurTeamShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMemberCard | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(4);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const maxIndex = Math.max(0, members.length - visibleCount);

  useEffect(() => {
    setActiveIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (typeof window === "undefined") {
      setIsRevealed(true);
      return;
    }
    if (!("IntersectionObserver" in window)) {
      setIsRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsRevealed(true);
        }
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tabletMedia = window.matchMedia("(max-width: 991px)");
    const mobileMedia = window.matchMedia("(max-width: 480px)");

    const updateMotion = () => setReducedMotion(motionMedia.matches);
    const updateCols = () => setVisibleCount(getVisibleColumnCount());
    const updateVisibility = () => setIsVisible(!document.hidden);

    updateMotion();
    updateCols();
    updateVisibility();

    motionMedia.addEventListener("change", updateMotion);
    tabletMedia.addEventListener("change", updateCols);
    mobileMedia.addEventListener("change", updateCols);
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      motionMedia.removeEventListener("change", updateMotion);
      tabletMedia.removeEventListener("change", updateCols);
      mobileMedia.removeEventListener("change", updateCols);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const autoplayEnabled =
    maxIndex > 0 && !isHovered && !isFocused && !selectedMember && !reducedMotion && isVisible;

  useEffect(() => {
    if (!autoplayEnabled) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, autoplayEnabled, maxIndex]);

  const goToPrev = useCallback(() => {
    if (maxIndex === 0) return;
    setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const goToNext = useCallback(() => {
    if (maxIndex === 0) return;
    setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  const closeModal = useCallback(() => {
    setSelectedMember(null);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    if (selectedMember) {
      window.addEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.documentElement.style.overflow = "";
    };
  }, [selectedMember, closeModal]);

  return (
    <section
      ref={sectionRef}
      className={`sea-ourteam-section ${isRevealed ? "is-revealed" : ""} ${className}`}
      aria-labelledby="sea-ourteam-title"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsFocused(false);
        }
      }}
    >
      <div className="sea-ourteam-inner">
        {/* Header matching provided layout */}
        <div className="sea-ourteam-header">
          <h2 id="sea-ourteam-title" className="sea-ourteam-title">
            {title ? (
              <span className="sea-ourteam-title-text">{title}</span>
            ) : (
              <>
                <span className="sea-ourteam-title-our">{titleOur} </span>
                <span className="sea-ourteam-title-team">{titleTeam}</span>
              </>
            )}
          </h2>

          {maxIndex > 0 && (
            <div className="sea-ourteam-controls">
              <button
                type="button"
                className="sea-ourteam-nav-btn"
                onClick={goToPrev}
                aria-label="Previous team members"
                title="Previous team members"
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="sea-ourteam-nav-btn"
                onClick={goToNext}
                aria-label="Next team members"
                title="Next team members"
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Looping Autoplay Carousel */}
        <div
          className="sea-ourteam-viewport"
          role="region"
          aria-roledescription="carousel"
          aria-label="Team members"
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (touch) touchStartX.current = touch.clientX;
          }}
          onTouchEnd={(e) => {
            const start = touchStartX.current;
            touchStartX.current = null;
            const touch = e.changedTouches[0];
            if (start == null || !touch) return;
            const dx = touch.clientX - start;
            if (Math.abs(dx) > 40) {
              if (dx < 0) goToNext();
              else goToPrev();
            }
          }}
        >
          <div
            className="sea-ourteam-grid sea-ourteam-track"
            role="list"
            style={{
              transform: `translate3d(calc(-${activeIndex} * (100% + var(--ourteam-gap)) / var(--ourteam-cols)), 0, 0)`,
            }}
          >
            {members.map((member, index) => {
              const staggerDelay = Math.min(index, 4) * 120;
              return (
                <article
                  key={member.id}
                  className={`sea-ourteam-card ${isRevealed ? "is-revealed" : ""}`}
                  style={{ transitionDelay: `${staggerDelay}ms` }}
                  onClick={() => setSelectedMember(member)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedMember(member);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-haspopup="dialog"
                  aria-label={`View profile of ${member.name}, ${member.role}`}
                >
                  <div className="sea-ourteam-card-media">
                    {/* Subtle vertical SEA watermark on left side */}
                    <div className="sea-ourteam-watermark" aria-hidden="true">
                      <span>S</span>
                      <span>E</span>
                      <span>A</span>
                    </div>

                    {/* Team member portrait */}
                    <img
                      src={member.image}
                      alt={member.alt}
                      className="sea-ourteam-img"
                      loading="lazy"
                      width={454}
                      height={690}
                    />

                    {/* Deep dark gradient scrim at bottom */}
                    <div className="sea-ourteam-card-scrim" aria-hidden="true" />

                    {/* Bottom info text */}
                    <div className="sea-ourteam-card-info">
                      <h3 className="sea-ourteam-name">{member.name}</h3>
                      <p className="sea-ourteam-role">{member.role}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {maxIndex > 0 && (
          <div className="sea-ourteam-dots" aria-label="Choose team carousel position">
            {Array.from({ length: maxIndex + 1 }, (_, slideIndex) => (
              <button
                key={slideIndex}
                type="button"
                className={`sea-ourteam-dot ${activeIndex === slideIndex ? "is-active" : ""}`}
                aria-label={`Show team slide ${slideIndex + 1}`}
                aria-pressed={activeIndex === slideIndex}
                onClick={() => setActiveIndex(slideIndex)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Profile Detail Modal */}
      {selectedMember && (
        <div
          className="sea-ourteam-modal-backdrop"
          onClick={closeModal}
          role="presentation"
        >
          <div
            className="sea-ourteam-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ourteam-modal-name"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="sea-ourteam-modal-close"
              onClick={closeModal}
              aria-label="Close profile details"
            >
              <X size={20} aria-hidden="true" />
            </button>

            <div className="sea-ourteam-modal-content">
              <div className="sea-ourteam-modal-photo">
                <img
                  src={selectedMember.image}
                  alt={selectedMember.name}
                  width={454}
                  height={690}
                />
              </div>
              <div className="sea-ourteam-modal-body">
                <span className="sea-ourteam-modal-badge">
                  STUDIO ARCHITECTURE LEADERSHIP
                </span>
                <h3 id="ourteam-modal-name">{selectedMember.name}</h3>
                <p className="sea-ourteam-modal-role">{selectedMember.role}</p>
                <p className="sea-ourteam-modal-bio">{selectedMember.bio}</p>

                <div className="sea-ourteam-modal-details">
                  <div className="sea-ourteam-modal-detail-row">
                    <Compass size={18} className="sea-ourteam-modal-icon" aria-hidden="true" />
                    <div>
                      <strong>Specialization</strong>
                      <span>{selectedMember.specialization}</span>
                    </div>
                  </div>
                  <div className="sea-ourteam-modal-detail-row">
                    <Sparkles size={18} className="sea-ourteam-modal-icon" aria-hidden="true" />
                    <div>
                      <strong>Studio Domain</strong>
                      <span>Studio for Eclectic Architecture (SEA)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
