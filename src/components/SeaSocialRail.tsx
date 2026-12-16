export interface SocialLinkItem {
  id: "twitter" | "instagram" | "linkedin" | "youtube";
  label: string;
  url: string;
}

export const SEA_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "twitter",
    label: "Twitter",
    url: "https://x.com/studio_s4ea",
  },
  {
    id: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/seaipl_india?igsh=MTM1N3R6czl5NHVrMg%3D",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/company/studio-for-eclectic-architecture-india-private-limited/",
  },
  {
    id: "youtube",
    label: "YouTube",
    url: "https://www.youtube.com/@studioforeclecticarchitect5252",
  },
];

function SocialIcon({ id }: { id: SocialLinkItem["id"] }) {
  switch (id) {
    case "twitter":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45a2.75 2.75 0 0 0-1.94 1.94A28.7 28.7 0 0 0 2 12a28.7 28.7 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.7 28.7 0 0 0 22 12a28.7 28.7 0 0 0-.42-4.81ZM10 15.1V8.9L15.4 12 10 15.1Z" />
        </svg>
      );
  }
}

export default function SeaSocialRail() {
  return (
    <aside className="sea-social-rail" aria-label="Social media">
      <nav aria-label="Social media links">
        {SEA_SOCIAL_LINKS.map((item) => (
          <a
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`sea-social-pill sea-social-pill--${item.id}`}
            aria-label={item.label}
          >
            <span className="sea-social-label">{item.label}</span>
            <span className="sea-social-icon" aria-hidden="true">
              <SocialIcon id={item.id} />
            </span>
          </a>
        ))}
      </nav>
    </aside>
  );
}
