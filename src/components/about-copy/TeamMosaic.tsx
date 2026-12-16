import team11 from "@/assets/team-mosaic/team-1-1.jpg";
import team12 from "@/assets/team-mosaic/team-1-2.jpg";
import team21 from "@/assets/team-mosaic/team-2-1.jpg";
import team22 from "@/assets/team-mosaic/team-2-2.jpg";
import team31 from "@/assets/team-mosaic/team-3-1.jpg";
import team32 from "@/assets/team-mosaic/team-3-2.jpg";
import team41 from "@/assets/team-mosaic/team-4-1.jpg";
import team42 from "@/assets/team-mosaic/team-4-2.jpg";
import team51 from "@/assets/team-mosaic/team-5-1.jpg";
import team52 from "@/assets/team-mosaic/team-5-2.jpg";
import team61 from "@/assets/team-mosaic/team-6-1.jpg";
import team62 from "@/assets/team-mosaic/team-6-2.jpg";

export interface MosaicMember {
  id: string;
  name: string;
  role: string;
  image: string;
  isTall: boolean;
}

export const MOSAIC_COLUMNS: MosaicMember[][] = [
  // Column 1: Tall top, short bottom
  [
    { id: "col1-top", name: "Aarav Sharma", role: "Principal Architect", image: team11, isTall: true },
    { id: "col1-bot", name: "Karan Verma", role: "Project Architect", image: team12, isTall: false },
  ],
  // Column 2: Short top, tall bottom
  [
    { id: "col2-top", name: "Rohan Mehta", role: "Design Lead", image: team21, isTall: false },
    { id: "col2-bot", name: "Aditya Roy", role: "Interior Architect", image: team22, isTall: true },
  ],
  // Column 3: Tall top, short bottom
  [
    { id: "col3-top", name: "Siddharth Rao", role: "Studio Director", image: team31, isTall: true },
    { id: "col3-bot", name: "Manish Reddy", role: "Computational Designer", image: team32, isTall: false },
  ],
  // Column 4: Short top, tall bottom
  [
    { id: "col4-top", name: "Devendra Patel", role: "BIM Specialist", image: team41, isTall: false },
    { id: "col4-bot", name: "Sanjay Kulkarni", role: "Landscape Architect", image: team42, isTall: true },
  ],
  // Column 5: Tall top, short bottom
  [
    { id: "col5-top", name: "Rajesh Singhania", role: "Managing Partner", image: team51, isTall: true },
    { id: "col5-bot", name: "Harish Chandra", role: "Structural Consultant", image: team52, isTall: false },
  ],
  // Column 6: Short top, tall bottom
  [
    { id: "col6-top", name: "Anand Joshi", role: "Senior Project Lead", image: team61, isTall: false },
    { id: "col6-bot", name: "Naveen Kumar", role: "Site Operations Lead", image: team62, isTall: true },
  ],
];

export default function TeamMosaic() {
  return (
    <section className="sea2-team" id="team" aria-labelledby="sea2-team-heading">
      <div className="sea2-team-header">
        <span className="sea2-team-eyebrow">The Studio Collective</span>
        <h2 id="sea2-team-heading" className="sea2-team-title">
          THE MINDS THAT MAKE SEA<span className="sea2-teal">.</span>
        </h2>
      </div>

      <div className="sea2-team-grid" role="region" aria-label="Team members showcase">
        {MOSAIC_COLUMNS.map((column, colIdx) => (
          <div key={`col-${colIdx}`} className="sea2-team-column">
            {column.map((member) => (
              <article
                key={member.id}
                className={`sea2-team-card ${member.isTall ? "is-tall" : "is-short"}`}
                tabIndex={0}
                aria-label={`${member.name}, ${member.role}`}
              >
                <div className="sea2-team-card-media">
                  <img
                    src={member.image}
                    alt={`Portrait of ${member.name}`}
                    className="sea2-team-card-img"
                    loading="lazy"
                  />
                </div>
                <div className="sea2-team-card-overlay">
                  <div className="sea2-team-card-info">
                    <span className="sea2-team-card-badge">{member.role}</span>
                    <h3 className="sea2-team-card-name">{member.name}</h3>
                    <span className="sea2-team-card-accent-bar" aria-hidden="true" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
