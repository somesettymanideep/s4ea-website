import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowUpRight, Instagram, Linkedin, Quote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import portraitOne from "@/assets/sea-sample-team-1.jpg";
import portraitTwo from "@/assets/sea-sample-team-2.jpg";
import portraitThree from "@/assets/sea-sample-team-3.jpg";
import portraitFour from "@/assets/sea-sample-team-4.jpg";
import testimonialOneImg from "@/assets/testimonial-1-sree-kms-infraas.png";
import testimonialTwoImg from "@/assets/testimonial-2-badrinath.jpg";
import testimonialThreeImg from "@/assets/testimonial-3-pavani.jpg";
import testimonialFourImg from "@/assets/testimonial-4-manjula-rao.jpg";
import testimonialFiveImg from "@/assets/testimonial-5-sandeep.jpg";
import testimonialSixImg from "@/assets/testimonial-6-srihari.jpg";
import testimonialSevenImg from "@/assets/testimonial-7-jagath.jpg";
import testimonialEightImg from "@/assets/testimonial-8-prasad.jpg";

const testimonials = [
  {
    quote: "True professionals — the finest design I've seen. Mr. Naresh implemented his ideas perfectly and executed flawlessly. The result became the talk of the town. I am beyond happy and would 100% recommend SEAIPL for any project.",
    name: "Sree KMS Infraas",
    role: "Client",
    portrait: testimonialOneImg,
    isLogo: true,
    alt: "Sree KMS Infraas logo",
  },
  {
    quote: "Mr. Naresh's creative landscape design exceeded all expectations. He was easy to work with, delivered on time, and remained flexible to our feedback throughout. The result blends beautifully with the natural surroundings.",
    name: "Badrinath",
    role: "Client",
    portrait: testimonialTwoImg,
    isLogo: false,
    alt: "Portrait of client Badrinath",
  },
  {
    quote: "An excellent architect and a contemporary designer with a truly unique sense of concept. The villa design is a class apart — every detail has been thought through with care and intention.",
    name: "Pavani",
    role: "Client",
    portrait: testimonialThreeImg,
    isLogo: false,
    alt: "Portrait of client Pavani",
  },
  {
    quote: "I just wanted to share a quick note and let you know that you guys do a really good job. The team is Attentive, efficient, and excellent communicators. I’m glad I decided to work with you, Mr. Naresh. Thank you so much for a job well done.",
    name: "Manjula Rao",
    role: "Client",
    portrait: testimonialFourImg,
    isLogo: false,
    alt: "Portrait for Manjula Rao testimonial",
  },
  {
    quote: "What impressed us most was their ability to combine modern aesthetics with practical functionality. The design was thoughtful, innovative, and perfectly aligned with our requirements. The team maintained professionalism throughout and made sure every detail was carefully considered.",
    name: "Sandeep",
    role: "Client",
    portrait: testimonialFiveImg,
    isLogo: false,
    alt: "Portrait of client Sandeep",
  },
  {
    quote: "We approached the team for the design of our villa, including the interiors. They understood what we were looking for and made sure the architecture and interiors worked well together. We appreciated the thought they put into the layouts, materials and smaller details. The design feels very much like us, and we're happy with how everything has come together.",
    name: "Srihari",
    role: "Client",
    portrait: testimonialSixImg,
    isLogo: false,
    alt: "Portrait of client Srihari",
  },
  {
    quote: "We had a rough idea of what we wanted, but weren't sure how to bring it all together. The team understood our requirements quite well and came up with a design that worked for our family. We especially liked how they paid attention to the layout and use of space.",
    name: "Jagath",
    role: "Client",
    portrait: testimonialSevenImg,
    isLogo: false,
    alt: "Portrait of client Jagath",
  },
  {
    quote: "We wanted interiors that reflected our personality while maintaining elegance and comfort. The team brought our ideas to life beautifully. From material selection to lighting and furniture details, everything was thoughtfully planned. Our space now feels sophisticated, warm, and truly like home.",
    name: "Prasad",
    role: "Client",
    portrait: testimonialEightImg,
    isLogo: false,
    alt: "Portrait of client Prasad",
  },
];

const team = [
  { name: "Aditi Sharma", role: "Senior Architect", image: portraitOne },
  { name: "Arjun Reddy", role: "Design Architect", image: portraitTwo },
  { name: "Meera Iyer", role: "Interior Designer", image: portraitThree },
  { name: "Rohan Patel", role: "BIM Specialist", image: portraitFour },
];

export default function SeaPeopleSections({ showTeamMeta = true, parts = "all", testimonialStyle = "cards" }: { showTeamMeta?: boolean; parts?: "all" | "team" | "testimonials"; testimonialStyle?: "cards" | "editorial" }) {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(media.matches);
    const updateVisibility = () => setVisible(!document.hidden);
    updateMotion();
    updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);
  const autoplay = !hovered && !focused && !reducedMotion && visible;
  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % testimonials.length), 8000);
    return () => window.clearTimeout(timer);
  }, [active, autoplay]);
  const visibleTestimonials = [testimonials[active], testimonials[(active + 1) % testimonials.length]];

  return <div className="sea-people">
    {parts !== "team" && <section className={`people-testimonials${testimonialStyle === "editorial" ? " people-testimonials-editorial" : ""}`} aria-labelledby="people-testimonials-title" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocusCapture={() => setFocused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="people-inner">
        {testimonialStyle === "editorial" ? <>
          <div className="people-heading people-testimonials-heading"><h2 id="people-testimonials-title">What Our Clients Say<span>.</span></h2></div>
          <div className="people-editorial-panel">
          <div className="people-editorial-copy">
            <div className="people-editorial-story" aria-roledescription="carousel" aria-label="Client testimonials" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
              <div key={active} className="people-editorial-slide">
                <blockquote>“{testimonials[active]?.quote}”</blockquote>
                <div className="people-client"><h3>{testimonials[active]?.name}</h3><p>{testimonials[active]?.role}</p></div>
              </div>
            </div>
            <div className="people-editorial-controls">
              <Button variant="ghost" size="icon" aria-label="Previous testimonial" title="Previous testimonial" onClick={() => setActive((active + testimonials.length - 1) % testimonials.length)}><ChevronLeft /></Button>
              <span className="people-editorial-count">0{active + 1} / 0{testimonials.length}</span>
              <Button variant="ghost" size="icon" aria-label="Next testimonial" title="Next testimonial" onClick={() => setActive((active + 1) % testimonials.length)}><ChevronRight /></Button>
            </div>
          </div>
          <div className="people-portrait-cluster" aria-label="Choose testimonial">
            {testimonials.map((item, index) => <Button key={item.name} variant="ghost" size="icon" className={`people-portrait-choice${item.isLogo ? " people-portrait-choice--logo" : ""}`} data-slot={(index - active + testimonials.length) % testimonials.length} aria-label={`Show testimonial ${index + 1}`} aria-pressed={active === index} title={item.name} onClick={() => setActive(index)}><img src={item.portrait} alt={item.alt} width={816} height={816} loading="lazy" /></Button>)}
          </div>
        </div></> : <>
        <div className="people-heading people-testimonials-heading">
          <h2 id="people-testimonials-title">What Our Clients Say<span>.</span></h2>
        </div>
        <div className="people-testimonial-layout" aria-roledescription="carousel" aria-label="Client testimonials" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
          {visibleTestimonials.map((testimonial) => testimonial && <article className="people-testimonial-card" key={testimonial.name}>
            <div className={`people-testimonial-portrait${testimonial.isLogo ? " people-testimonial-portrait--logo" : ""}`}><img src={testimonial.portrait} alt={testimonial.alt} loading="lazy" width={816} height={816} /></div>
            <div className="people-quote-content">
              <Quote className="people-quote-mark" size={46} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />
              <blockquote>“{testimonial.quote}”</blockquote>
              <div className="people-client"><h3>{testimonial.name}</h3><p>{testimonial.role}</p>
                <div className="people-stars" aria-label="Five-star rating">{Array.from({ length: 5 }, (_, index) => <Star key={index} size={19} fill="currentColor" strokeWidth={0} aria-hidden="true" />)}</div>
              </div>
            </div>
          </article>)}
        </div>
        <div className="people-carousel-controls">
          <Button variant="outline" size="icon" className="people-arrow" aria-label="Previous testimonial" title="Previous testimonial" onClick={() => setActive((active + testimonials.length - 1) % testimonials.length)}><ChevronLeft /></Button>
          <div className="people-pagination" aria-label="Choose testimonial">{testimonials.map((item, index) => <Button key={item.name} variant="ghost" size="icon" className="people-page-dot" aria-label={`Show testimonial ${index + 1}`} aria-pressed={active === index} onClick={() => setActive(index)}><span /></Button>)}</div>
          <Button variant="outline" size="icon" className="people-arrow" aria-label="Next testimonial" title="Next testimonial" onClick={() => setActive((active + 1) % testimonials.length)}><ChevronRight /></Button>
        </div>
        </>}
      </div>
    </section>}
    {parts !== "testimonials" && <section className="people-team" aria-labelledby="people-team-title">
      <div className="people-inner">
        <div className="people-heading people-team-heading">
          <h2 id="people-team-title">The Minds That Make SEA<span>.</span></h2>
          {showTeamMeta && <Button asChild variant="link" className="people-contact"><a href="mailto:operations@s4eaindia.com">Get in Touch <ArrowUpRight /></a></Button>}
        </div>
        {showTeamMeta && <p className="people-sample people-team-disclosure">Sample team · Fictional names and illustrative portraits</p>}
        <div className="people-team-grid">{team.map((member, index) => <article className="people-team-card" key={member.name}>
          <div className="people-team-photo"><img src={member.image} alt={`Illustrative portrait for sample team member ${member.name}`} loading="lazy" width={768} height={768} />{showTeamMeta && <span className="people-member-number">0{index + 1}</span>}</div>
          <div className="people-member-info"><h3>{member.name}</h3><p>{member.role}</p><div className="people-socials"><span title="Sample LinkedIn profile — not connected" aria-label="Sample LinkedIn profile — not connected"><Linkedin size={16} aria-hidden="true" /></span><span title="Sample Instagram profile — not connected" aria-label="Sample Instagram profile — not connected"><Instagram size={16} aria-hidden="true" /></span></div></div>
        </article>)}</div>
      </div>
    </section>}
  </div>;
}