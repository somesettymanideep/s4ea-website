import { z } from "zod";
import { STUDIO_CONTACT } from "@/lib/contact";

export interface CareerRole {
  id: string;
  title: string;
  department: "Architecture" | "Visualization" | "Interiors" | "BIM";
  departmentLabel: string;
  locations: string[];
  type: string;
  experience: string;
  shortDescription: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
  thinkingPrompt: {
    title: string;
    description: string;
    placeholder: string;
  };
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: "senior-architect-lead",
    title: "Senior Architect / Project Lead",
    department: "Architecture",
    departmentLabel: "Architecture & Masterplanning",
    locations: ["Hyderabad (Corporate Office)", "Vijayawada"],
    type: "Full-Time",
    experience: "5–8 Years",
    shortDescription: "Lead residential, healthcare, and commercial projects from early spatial sketches to site execution and handoff.",
    overview: "As a Senior Architect and Project Lead at SEA, you will steward projects across architectural conception, schematic design, technical development, and construction supervision. You will collaborate directly with Principal Architects, client stakeholders, and site engineers, translating client narratives into tectonic reality.",
    responsibilities: [
      "Drive conceptual and schematic design for luxury residences, commercial hubs, and healthcare facilities.",
      "Lead cross-functional teams of junior architects, draftspersons, and 3D visualizers.",
      "Coordinate with structural, MEP, and landscape consultants to ensure cohesive execution.",
      "Conduct regular site visits to inspect construction milestones, finishes, and architectural detailing.",
      "Oversee municipal sanction drawings, tender packages, and client review presentations."
    ],
    requirements: [
      "B.Arch or M.Arch from an accredited institution with Council of Architecture (CoA) registration.",
      "5–8 years of professional experience leading Indian architectural projects through construction.",
      "Proficiency in AutoCAD, Revit, SketchUp, and presentation tools (Photoshop, InDesign).",
      "Deep understanding of Indian building codes (NBC, local bylaws), material specifications, and joinery details.",
      "Demonstrated ability to manage client communications, design schedules, and site problem-solving."
    ],
    benefits: [
      "Direct stewardship of high-profile architectural projects across Southern India.",
      "Collaborative studio culture with active mentorship from Principal Architects.",
      "Competitive remuneration with bi-annual performance bonuses and professional development support.",
      "Site travel allowances and annual studio study tours."
    ],
    thinkingPrompt: {
      title: "Design Synthesis & Site Problem Solving",
      description: "Describe a project where an unexpected site constraint, structural clash, or client pivot tested your design intent. How did you resolve it without compromising architectural integrity?",
      placeholder: "e.g., On a steep hillside residence with restrictive setback rules, we flipped the circulation spine..."
    }
  },
  {
    id: "junior-architect",
    title: "Junior Architect",
    department: "Architecture",
    departmentLabel: "Architectural Design & Detailing",
    locations: ["Vijayawada", "Hyderabad (Corporate Office)"],
    type: "Full-Time",
    experience: "1–3 Years",
    shortDescription: "Develop spatial concepts, 3D massing studies, and detailed working drawings for active residential and commercial builds.",
    overview: "Join our studio at the foundational stage of your architectural career. As a Junior Architect, you will work alongside Senior Architects and Principal Architects to translate design concepts into coordinated 3D massing models, municipal submissions, and construction working drawing sets.",
    responsibilities: [
      "Prepare architectural concept plans, elevations, sections, and detailed construction drawings in AutoCAD and Revit.",
      "Build digital 3D massing studies and physical study models during schematic design.",
      "Coordinate door, window, staircase, and toilet detail blow-ups with project leads.",
      "Support site measurement surveys, material sample reviews, and client presentation decks."
    ],
    requirements: [
      "B.Arch from a recognized architectural school.",
      "1–3 years of experience (including architectural internship) in a design-led studio.",
      "Strong command of AutoCAD, SketchUp or Revit, and Adobe Creative Suite.",
      "Sound grasp of architectural drafting standards, proportions, and construction detailing.",
      "Curiosity to learn on active sites and collaborate across studio disciplines."
    ],
    benefits: [
      "Hands-on exposure across concept design, working drawings, and site execution.",
      "Close mentorship from Senior Architects and Principal Architects.",
      "Structured design reviews, material workshops, and software upskilling.",
      "Competitive starting package with annual performance reviews."
    ],
    thinkingPrompt: {
      title: "Spatial Clarity & Detailing",
      description: "Share an architectural detail or spatial threshold you worked on recently and explain how drawing precision shaped the built outcome.",
      placeholder: "e.g., While detailing a cantilevered brick screen, we resolved the drip edge and steel anchorage..."
    }
  },
  {
    id: "3d-visualizer",
    title: "3D Visualizer",
    department: "Visualization",
    departmentLabel: "3D Visualization & Atmospheric Storytelling",
    locations: ["Vijayawada", "Hyderabad (Corporate Office)"],
    type: "Full-Time",
    experience: "2–5 Years",
    shortDescription: "Craft photorealistic architectural renders, lighting studies, and walkthrough animations that convey space before it is built.",
    overview: "At SEA, visualization sits inside the design studio—not after it. As a 3D Visualizer, you will partner directly with architects and interior designers to test materiality, daylight, landscape atmosphere, and camera storytelling through still renders and cinematic sequences.",
    responsibilities: [
      "Produce high-fidelity exterior, interior, and aerial architectural renderings from CAD, SketchUp, and Revit models.",
      "Develop physically accurate material shaders, foliage libraries, and natural/artificial lighting setups.",
      "Create animated walkthroughs, dusk-to-day transitions, and client presentation visuals.",
      "Collaborate with project leads during early massing to validate façade proportions and finish palettes."
    ],
    requirements: [
      "Background in Architecture, Interior Design, or 3D Visualization.",
      "2–5 years of portfolio-proven experience in architectural visualization.",
      "Mastery of rendering engines such as Blender, V-Ray, Corona, Enscape, Lumion, or Unreal/D5 Render, plus Photoshop post-production.",
      "Strong eye for photographic composition, natural lighting, shadows, and tactile realism.",
      "Ability to iterate rapidly alongside architectural design reviews."
    ],
    benefits: [
      "Work directly with design leads on landmark residential, hospitality, and landscape commissions.",
      "High-performance visualization workstations and dedicated rendering resources.",
      "Creative autonomy to refine studio visual standards and lighting workflows.",
      "Competitive compensation with performance-linked growth."
    ],
    thinkingPrompt: {
      title: "Atmosphere, Light & Visual Storytelling",
      description: "When rendering an architectural space, what is your approach to composition and light? What distinguishes an image that tells a story from a sterile render?",
      placeholder: "e.g., I start with sun-angle studies to let natural light graze raw textures before placing interior fill lights..."
    }
  },
  {
    id: "interior-designer",
    title: "Interior Designer",
    department: "Interiors",
    departmentLabel: "Interior Architecture & FF&E",
    locations: ["Hyderabad (Corporate Office)", "Vijayawada"],
    type: "Full-Time",
    experience: "2–6 Years",
    shortDescription: "Design bespoke residential and hospitality interiors, custom millwork, lighting layouts, and curated materiality palettes.",
    overview: "Interior design at SEA is an organic continuation of architectural form, volume, and light. As an Interior Designer, you will lead interior packages from mood boards and spatial planning to bespoke joinery details, lighting coordination, and on-site styling.",
    responsibilities: [
      "Develop complete interior design packages including furniture layouts, reflected ceiling plans, wall elevations, and millwork joinery drawings.",
      "Curate tactile material palettes spanning natural stone, timber veneers, acoustic paneling, textiles, and architectural lighting.",
      "Design custom furniture, wardrobes, vanity units, and bespoke hardware for artisan fabrication.",
      "Coordinate vendor quotes, material sample boards, and on-site installation quality checks."
    ],
    requirements: [
      "Degree or Diploma in Interior Design, Interior Architecture, or Architecture.",
      "2–6 years of experience delivering high-end residential, villa, or boutique commercial interiors.",
      "Strong proficiency in AutoCAD, SketchUp, and Enscape / V-Ray for spatial visualization.",
      "Working knowledge of carpentry joinery, stone detailing, and Indian vendor/artisan ecosystems.",
      "Sharp eye for proportion, color harmony, and finish execution."
    ],
    benefits: [
      "Creative ownership across bespoke luxury residences and signature interiors.",
      "Hands-on collaboration with master craftsmen, stone yards, and lighting specialists.",
      "Growing studio material library and curated vendor network.",
      "Competitive remuneration aligned with portfolio caliber."
    ],
    thinkingPrompt: {
      title: "Materiality, Light & Sensory Experience",
      description: "How do you pair contrasting textures and lighting layers so an interior feels calm, tactile, and timeless?",
      placeholder: "e.g., We balanced fluted dark walnut joinery with honed travertine and concealed warm cove illumination..."
    }
  },
  {
    id: "bim-manager",
    title: "BIM Manager",
    department: "BIM",
    departmentLabel: "Building Information Modeling & Coordination",
    locations: ["Hyderabad (Corporate Office)"],
    type: "Full-Time",
    experience: "5–8 Years",
    shortDescription: "Define studio BIM Execution Plans (BEP), oversee multidisciplinary model federation, and lead clash resolution across large builds.",
    overview: "As SEA's BIM Manager, you will govern our digital delivery standards across multi-disciplinary architectural, structural, and MEP projects. You will establish BIM Execution Plans, manage model audits, lead coordination meetings, and mentor BIM Architects and Modellers.",
    responsibilities: [
      "Establish and enforce studio-wide BIM Execution Plans (BEP), naming conventions, and ISO 19650 workflows.",
      "Federate architectural, structural, and MEP models in Revit and Navisworks Manage for clash detection.",
      "Lead interdisciplinary coordination workshops and issue tracked clash-resolution reports.",
      "Maintain studio template libraries, shared parameters, and QA/QC model health scorecards.",
      "Mentor BIM Architects and Modellers on advanced modeling and documentation automation."
    ],
    requirements: [
      "Degree in Architecture or Civil Engineering.",
      "5–8 years of experience managing BIM delivery on large-scale commercial, healthcare, or residential projects.",
      "Expert command of Autodesk Revit, Navisworks Manage, BIM 360 / ACC, and Dynamo.",
      "Thorough understanding of LOD 200–400 specifications, IFC interoperability, and COBie standards.",
      "Strong leadership and client-facing coordination skills."
    ],
    benefits: [
      "Lead digital engineering and BIM governance across flagship studio commissions.",
      "High-spec BIM workstations and licensed Autodesk / computational tooling.",
      "Direct partnership with Principal Architects and external MEP/structural teams.",
      "Competitive leadership compensation with performance bonuses."
    ],
    thinkingPrompt: {
      title: "Information Architecture & Clash Strategy",
      description: "How do you balance model fidelity (LOD) with delivery speed, and how do you structure clash resolution across consultants?",
      placeholder: "e.g., We prioritize discipline-based clash matrices early in schematic design before locking ceiling plenums..."
    }
  },
  {
    id: "bim-architect",
    title: "BIM Architect",
    department: "BIM",
    departmentLabel: "BIM Architecture & Documentation",
    locations: ["Hyderabad (Corporate Office)", "Vijayawada"],
    type: "Full-Time",
    experience: "3–5 Years",
    shortDescription: "Author LOD 300–350 architectural Revit models, parametric families, and coordinated construction drawing sets.",
    overview: "As a BIM Architect at SEA, you will bridge architectural design intent and constructible documentation inside Revit. You will structure clean architectural models, develop custom parametric families, coordinate sheets and schedules, and resolve model clashes alongside the BIM Manager.",
    responsibilities: [
      "Develop and maintain LOD 300–350 architectural Revit models from design development through GFC documentation.",
      "Create parametric Revit families for custom facades, joinery, doors, windows, and architectural assemblies.",
      "Generate coordinated plans, sections, elevations, door/window schedules, and quantity take-offs.",
      "Work closely with architectural project leads and structural/MEP BIM teams to resolve spatial conflicts."
    ],
    requirements: [
      "B.Arch or equivalent architectural qualification.",
      "3–5 years of professional experience authoring architectural projects in Autodesk Revit.",
      "Strong proficiency in Revit Architecture, family creation, worksharing, and Navisworks / ACC review.",
      "Solid understanding of architectural construction detailing and Indian building conventions.",
      "Detail-oriented approach to sheet standards, view templates, and model cleanliness."
    ],
    benefits: [
      "Work on complex multi-story and institutional architectural models from concept to site.",
      "Structured BIM mentorship and Dynamo automation exposure.",
      "Modern hardware setup and collaborative multidisciplinary studio environment.",
      "Competitive salary with annual review and growth path."
    ],
    thinkingPrompt: {
      title: "Constructible Modeling & Design Intent",
      description: "How do you keep a Revit model lightweight and coordinated while still capturing bespoke architectural details accurately?",
      placeholder: "e.g., We keep core geometry clean at LOD 300 and link detail-heavy facade assemblies..."
    }
  },
  {
    id: "bim-modeller",
    title: "BIM Modeller",
    department: "BIM",
    departmentLabel: "BIM Modeling & Drafting",
    locations: ["Hyderabad (Corporate Office)", "Vijayawada"],
    type: "Full-Time",
    experience: "1–3 Years",
    shortDescription: "Build accurate 3D Revit models from CAD/scan inputs, maintain model families, and assist with sheet production.",
    overview: "As a BIM Modeller at SEA, you will support our BIM Architects and BIM Manager in building accurate 3D Revit models, translating 2D CAD markups into coordinated BIM geometry, maintaining component libraries, and preparing clean drawing sheets.",
    responsibilities: [
      "Model walls, slabs, roofs, curtain walls, stairs, and interior partitions accurately in Autodesk Revit.",
      "Convert 2D AutoCAD drawings, sketches, and redline markups into structured 3D BIM models.",
      "Assemble and tag drawing sheets, callouts, schedules, and revision clouds under BIM Architect guidance.",
      "Perform routine model cleanup, purge checks, and family parameter updates."
    ],
    requirements: [
      "Diploma / Degree in Architecture, Civil Engineering, or certified BIM / Revit Modeling.",
      "1–3 years of hands-on Revit modeling experience in architecture or building engineering.",
      "Working proficiency in Autodesk Revit and AutoCAD.",
      "High attention to dimensional accuracy, naming standards, and drafting discipline.",
      "Eagerness to grow into advanced BIM coordination and parametric workflows."
    ],
    benefits: [
      "Clear progression pathway from BIM Modeller to BIM Architect.",
      "Mentorship from experienced BIM Managers and senior architects.",
      "Exposure to residential, healthcare, and commercial BIM deliverables.",
      "Competitive starting compensation and structured skill training."
    ],
    thinkingPrompt: {
      title: "Precision & Model Hygiene",
      description: "What checks do you perform before publishing a Revit model or sheet set to ensure accuracy for downstream teams?",
      placeholder: "e.g., I verify level constraints, run interference checks against structural grids, and audit view filters..."
    }
  }
];

export const CAREER_DEPARTMENTS = ["All", "Architecture", "Visualization", "Interiors", "BIM"] as const;
export type CareerDepartment = typeof CAREER_DEPARTMENTS[number];

export const EXPERIENCE_LEVELS = [
  "Fresh Graduate (0–1 Year)",
  "Junior (1–3 Years)",
  "Mid-Level (3–5 Years)",
  "Senior (5–8 Years)",
  "Lead / Specialist (8+ Years)"
] as const;

export const MAX_RESUME_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const RESUME_ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;
export const RESUME_ACCEPTED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;
export const RESUME_FILE_ACCEPT =
  ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export function validateResumeFile(
  file: { name: string; size: number; type?: string } | null | undefined,
): string | null {
  if (!file || !file.name) {
    return "Upload your resume (PDF or Word, max 5 MB).";
  }

  const lowerName = file.name.toLowerCase();
  const hasValidExt = RESUME_ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const mime = (file.type ?? "").toLowerCase();
  const hasValidMime =
    mime === "" ||
    mime === "application/octet-stream" ||
    (RESUME_ACCEPTED_MIME_TYPES as readonly string[]).includes(mime);

  if (!hasValidExt || !hasValidMime) {
    return "Only PDF or Word (.pdf, .doc, .docx) files are allowed.";
  }

  if (file.size <= 0) {
    return "The selected resume file is empty.";
  }

  if (file.size > MAX_RESUME_FILE_SIZE_BYTES) {
    return "Resume file must be 5 MB or smaller.";
  }

  return null;
}

export function formatResumeFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const careerApplicationSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number."),
  currentLocation: z.string().trim().min(2, "Enter your current city or location.").max(100),
  roleId: z.string().min(1, "Select the role you wish to apply for."),
  experience: z.string().min(1, "Select your experience level."),
  portfolioUrl: z.string().trim().max(500).optional().or(z.literal("")),
  resumeFileName: z.string().trim().min(1, "Upload your resume (PDF or Word, max 5 MB).").max(255).refine(
    (name) => RESUME_ACCEPTED_EXTENSIONS.some((ext) => name.toLowerCase().endsWith(ext)),
    "Only PDF or Word (.pdf, .doc, .docx) files are allowed.",
  ),
  resumeFileSize: z
    .number()
    .int()
    .positive("The selected resume file is empty.")
    .max(MAX_RESUME_FILE_SIZE_BYTES, "Resume file must be 5 MB or smaller."),
  roleThought: z.string().trim().max(2000).optional(),
  philosophyNote: z.string().trim().max(2000).optional(),
});

export type CareerApplication = z.infer<typeof careerApplicationSchema>;

export function getRoleById(roleId: string): CareerRole | undefined {
  return CAREER_ROLES.find(r => r.id === roleId);
}

export function createCareerEmailDraft(input: CareerApplication): string {
  const role = getRoleById(input.roleId);
  const roleTitle = role ? role.title : input.roleId;

  const subject = `[Career Application] ${roleTitle} — ${input.fullName}`;

  const bodyLines = [
    `APPLICANT DETAILS`,
    `-----------------`,
    `Full Name: ${input.fullName}`,
    `Email: ${input.email}`,
    `Phone: ${input.phone}`,
    `Current Location: ${input.currentLocation}`,
    `Role Applied For: ${roleTitle}`,
    `Experience Level: ${input.experience}`,
    `Portfolio Link: ${input.portfolioUrl?.trim() || "Not provided"}`,
    `Resume File: ${input.resumeFileName} (${formatResumeFileSize(input.resumeFileSize)} — attach this file before sending)`,
  ];

  if (input.roleThought?.trim()) {
    bodyLines.push(
      ``,
      `HOW YOU THINK (ROLE-SPECIFIC INQUIRY)`,
      `--------------------------------------`,
      `Question: ${role ? role.thinkingPrompt.title : "Specialized Inquiry"}`,
      `${input.roleThought.trim()}`,
    );
  }

  if (input.philosophyNote?.trim()) {
    bodyLines.push(
      ``,
      `DESIGN PHILOSOPHY & STATEMENT`,
      `-----------------------------`,
      `${input.philosophyNote.trim()}`,
    );
  }

  bodyLines.push(``, `Submitted via SEA Careers Portal (s4eaindia.com)`);

  const body = bodyLines.join("\n");
  return `mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
