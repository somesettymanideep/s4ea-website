import { describe, expect, it } from "vitest";

import regaPrimeOne from "@/assets/Rega-prime-one.png";
import regaPrimeTwo from "@/assets/Rega-prime-two.png";
import regaPrimeThree from "@/assets/Rega-prime-three.png";
import gangadharSunset from "@/assets/sea-project-gangadhar-estate-sunset.png";
import gangadharFrontView from "@/assets/sea-project-gangadhar-estate-front-view.png";

import {
  getAdjacentProjects,
  getProject,
  getProjectGallery,
  getProjectsByCategory,
  SEA_PROJECT_CATEGORY_HEADINGS,
  SEA_PROJECT_CATEGORY_HEADING_LINES,
  SEA_PROJECTS,
} from "@/lib/projects";

describe("Project details", () => {
  it("uses the supplied Gangadhar Estate project details", () => {
    expect(getProject("gangadhar-estate")).toMatchObject({
      caption: "An Unconventional Form. An Iconic Presence",
      location: "Vijayawada",
      plotSize: "2110 sqyd",
      builtUpArea: "120000 sqft",
      status: "Approval Statutory",
      architectureStyle: "Parametric",
    });
  });

  it("uses the supplied Kishore Jain KMS Infra project details", () => {
    expect(getProject("kishore-jain-kms-infra")).toMatchObject({
      title: "Siddhashila",
      caption: "Nature in Every Layer, Architecture in Every Curve",
      location: "Vijayawada",
      plotSize: "3.30 acre",
      builtUpArea: "845907 sqft",
      status: "Ongoing",
      architectureStyle: "Modern",
    });
    expect(getProject("kms-infra")).toMatchObject({
      title: "Siddhashila",
      location: "Vijayawada",
      plotSize: "3.30 acre",
      builtUpArea: "845907 sqft",
      status: "Ongoing",
      architectureStyle: "Modern",
    });
    expect(getProject("siddhashila")).toMatchObject({
      title: "Siddhashila",
    });
  });

  it("uses the supplied KSH Central Skylight project details", () => {
    expect(getProject("krishna-sindhura-hospital")).toMatchObject({
      title: "KSH Central Skylight",
      caption: "Exploring the beauty of form and colour through a play of light",
      location: "Hyderabad",
      status: "Conceptual",
      architectureStyle: "Modern",
    });
    expect(getProject("sindhura-hospital")).toMatchObject({
      title: "KSH Central Skylight",
      location: "Hyderabad",
      status: "Conceptual",
      architectureStyle: "Modern",
    });
    expect(getProject("ksh-central-skylight")?.title).toBe("KSH Central Skylight");
  });

  it("uses the supplied Chandramouli project details", () => {
    expect(getProject("chandramouli")).toMatchObject({
      caption: "Designed for Life, Defined by Luxury",
      location: "Ongole, Andhra Pradesh",
      plotSize: "12,500 sqft",
      status: "Completed",
      architectureStyle: "Contemporary Luxury",
    });
  });

  it("uses the supplied Nakshatravanam project details", () => {
    expect(getProject("naksthravnam")).toMatchObject({
      caption: "Rooted in heritage, designed for tranquillity",
      location: "Vijayawada",
      status: "Ongoing",
      architectureStyle: "Cosmological Order",
    });
    expect(getProject("nakshatravanam")).toMatchObject({
      location: "Vijayawada",
      status: "Ongoing",
      architectureStyle: "Cosmological Order",
    });
  });

  it("uses the supplied interior AVANI project details", () => {
    expect(getProject("srinidhi-weekend-homes")).toMatchObject({
      title: "AVANI",
      category: "interior",
      caption: "An interior shaped by nature and craft.",
      location: "Vijayawada",
      plotSize: "7532 sqft",
      status: "Ongoing",
      architectureStyle: "Modern",
    });
  });

  it("uses the supplied spreadsheet details for previously missing architecture, interior, and landscape projects", () => {
    expect(getProject("usha-guru")).toMatchObject({
      title: "Usha Guru",
      caption: "Beyond the conventional urban façade.",
      location: "Bangalore",
      plotSize: "265 sqyd",
      builtUpArea: "2403 sqft",
      status: "Ongoing",
      architectureStyle: "Modern",
    });
    expect(getProject("avani-architecture")).toMatchObject({
      title: "AVANI",
      caption: "Defined by form, enriched by nature.",
      location: "Vijayawada",
      plotSize: "1632 sqyd",
      builtUpArea: "7532 sqft",
      status: "Ongoing",
      architectureStyle: "Modern",
    });
    expect(getProject("sweet-stories")).toMatchObject({
      title: "Sweet Stories",
      caption: "Timeless arches, playful interiors.",
      location: "Hyderabad",
      plotSize: "1730 sqft",
      status: "Completed",
      architectureStyle: "Modern",
    });
    expect(getProject("pavani-residence")).toMatchObject({
      title: "Pavani Residence",
      caption: "Tradition woven into contemporary living.",
      location: "Hyderabad",
      plotSize: "1430 sqft",
      status: "Completed",
      architectureStyle: "Modern",
    });
    expect(getProject("manjunath-interiors")).toMatchObject({
      title: "Manjunath Interiors",
      caption: "Designed for work, detailed for experience.",
      location: "Vijayawada",
      plotSize: "2200 sqft",
      status: "Completed",
      architectureStyle: "Modern",
    });
    expect(getProject("kanakadurga-enterprises")).toMatchObject({
      title: "Kanakadurga Enterprises",
      caption: "Where work meets the tranquillity of nature.",
      location: "Vijayawada",
      plotSize: "2180 sqft",
      status: "Completed",
      architectureStyle: "Modern",
    });
    expect(getProject("avani")).toMatchObject({
      title: "AVANI",
      category: "landscape",
      caption: "An expression of tropical tranquillity.",
      location: "Vijayawada",
      plotSize: "14686 sqft",
      status: "Conceptual",
      architectureStyle: "Contemporary Lush Villa Garden",
    });
  });

  it("ensures every published project has a caption", () => {
    for (const project of SEA_PROJECTS) {
      if (project.slug === "sarika-estate") continue;
      expect(project.caption?.trim().length).toBeGreaterThan(0);
    }
  });

  it("gives every project a unique slug and cover image", () => {
    expect(new Set(SEA_PROJECTS.map((project) => project.slug)).size).toBe(
      SEA_PROJECTS.length,
    );
    expect(new Set(SEA_PROJECTS.map((project) => project.image)).size).toBe(
      SEA_PROJECTS.length,
    );

    for (const project of SEA_PROJECTS) {
      expect(getProject(project.slug)).toBe(project);
    }
  });

  it("uses the cover and two empty slots for projects without a custom gallery", () => {
    for (const project of SEA_PROJECTS) {
      if (project.gallery) continue;

      const gallery = getProjectGallery(project);

      expect(gallery.map((slot) => slot.image)).toEqual([
        project.image,
        null,
        null,
      ]);
      expect(new Set(gallery.map((slot) => slot.id)).size).toBe(3);
    }
  });

  it("replaces Manjunatha Constructions with Brindavan Enclave and shows its three images in order", () => {
    expect(getProject("manjunatha-constructions")).toBeUndefined();

    const project = getProject("rega-prime");
    expect(project).toMatchObject({
      title: "Brindavan Enclave",
      category: "architecture",
      image: regaPrimeOne,
    });
    expect(getProject("brindavan-enclave")).toBe(project);

    const gallery = getProjectGallery(project!);

    expect(gallery.map((slot) => slot.image)).toEqual([
      regaPrimeOne,
      regaPrimeTwo,
      regaPrimeThree,
    ]);
    expect(gallery.map((slot) => slot.id)).toEqual([
      "rega-prime-01",
      "rega-prime-02",
      "rega-prime-03",
    ]);
  });

  it("shows the Gangadhar Estate sunset view in slots one and three and the front view in slot two", () => {
    const project = getProject("gangadhar-estate");
    expect(project).toBeDefined();

    const gallery = getProjectGallery(project!);

    expect(gallery.map((slot) => slot.image)).toEqual([
      gangadharSunset,
      gangadharFrontView,
      gangadharSunset,
    ]);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(3);
  });

  it("shows four distinct Krishna Sindhura Hospital gallery images with the cover first", () => {
    const project = getProject("krishna-sindhura-hospital");
    expect(project).toBeDefined();

    const gallery = getProjectGallery(project!);

    expect(gallery).toHaveLength(4);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(4);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(4);
  });

  it("shows six distinct Mantralayam gallery images and removes Ramko Heights", () => {
    expect(getProject("ramko-heights")).toBeUndefined();

    const project = getProject("mantralayam");
    expect(project).toMatchObject({
      title: "UVB Conventions",
      caption: "Where Architectural Character Meets the Energy of Urban Life",
      category: "architecture",
    });
    expect(getProject("uvb-conventions")).toBe(project);

    const gallery = getProjectGallery(project!);

    expect(gallery).toHaveLength(6);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(6);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(6);
  });

  it("shows eight distinct Siddhashila gallery images under architecture category", () => {
    const project = getProject("kishore-jain-kms-infra");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Siddhashila",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(8);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(8);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(8);
  });

  it("returns adjacent projects and wraps between Rega Prime and Kishore Jain Duplex", () => {
    expect(getAdjacentProjects("gangadhar-estate").next?.slug).toBe(
      "kishore-jain-kms-infra",
    );
    expect(getAdjacentProjects("kishore-jain-kms-infra").next?.slug).toBe(
      "sravya-residence",
    );
    expect(getAdjacentProjects("sravya-residence").next?.slug).toBe(
      "mallikarjun-reddy-residence",
    );
    expect(getAdjacentProjects("mallikarjun-reddy-residence").next?.slug).toBe(
      "chandramouli-architecture",
    );
    expect(getAdjacentProjects("chandramouli-architecture").next?.slug).toBe(
      "matysa-villa-architecture",
    );
    expect(getAdjacentProjects("matysa-villa-architecture").next?.slug).toBe(
      "evergreen-nunna",
    );
    expect(getAdjacentProjects("evergreen-nunna").next?.slug).toBe(
      "usha-guru",
    );
    expect(getAdjacentProjects("usha-guru").next?.slug).toBe(
      "avani-architecture",
    );
    expect(getAdjacentProjects("avani-architecture").next?.slug).toBe(
      "naksthravnam",
    );
    expect(getAdjacentProjects("naksthravnam").next?.slug).toBe("laiton-crafts");
    expect(getAdjacentProjects("laiton-crafts").next?.slug).toBe("mallikarjun-reddy-landscape");
    expect(getAdjacentProjects("mallikarjun-reddy-landscape").next?.slug).toBe("matysa-villa-landscape");
    expect(getAdjacentProjects("matysa-villa-landscape").next?.slug).toBe("evergreen-nunna-landscape");
    expect(getAdjacentProjects("evergreen-nunna-landscape").next?.slug).toBe("avani");
    expect(getAdjacentProjects("avani").next?.slug).toBe("chandramouli");
    expect(getAdjacentProjects("chandramouli").next?.slug).toBe("kishore-jain-duplex");
    expect(getAdjacentProjects("kishore-jain-duplex").next?.slug).toBe("mallikarjun-reddy-interior");
    expect(getAdjacentProjects("mallikarjun-reddy-interior").next?.slug).toBe("matysa-villa");
    expect(getAdjacentProjects("matysa-villa").next?.slug).toBe("srinidhi-weekend-homes");
    expect(getAdjacentProjects("srinidhi-weekend-homes").next?.slug).toBe("manjunath-interiors");
    expect(getAdjacentProjects("manjunath-interiors").next?.slug).toBe("pavani-residence");
    expect(getAdjacentProjects("pavani-residence").next?.slug).toBe("sweet-stories");
    expect(getAdjacentProjects("sweet-stories").next?.slug).toBe("kanakadurga-enterprises");
    expect(getAdjacentProjects("kanakadurga-enterprises").next?.slug).toBe("rega-prime");
    expect(getAdjacentProjects("rega-prime").previous?.slug).toBe(
      "kanakadurga-enterprises",
    );
    expect(getAdjacentProjects("kanakadurga-enterprises").previous?.slug).toBe(
      "sweet-stories",
    );
    expect(getAdjacentProjects("sweet-stories").previous?.slug).toBe(
      "pavani-residence",
    );
    expect(getAdjacentProjects("pavani-residence").previous?.slug).toBe(
      "manjunath-interiors",
    );
    expect(getAdjacentProjects("manjunath-interiors").previous?.slug).toBe(
      "srinidhi-weekend-homes",
    );
    expect(getAdjacentProjects("srinidhi-weekend-homes").previous?.slug).toBe(
      "matysa-villa",
    );
    expect(getAdjacentProjects("matysa-villa").previous?.slug).toBe(
      "mallikarjun-reddy-interior",
    );
    expect(getAdjacentProjects("sravya-residence").previous?.slug).toBe(
      "kishore-jain-kms-infra",
    );
    expect(getAdjacentProjects("mallikarjun-reddy-residence").previous?.slug).toBe(
      "sravya-residence",
    );
    expect(getAdjacentProjects("chandramouli-architecture").previous?.slug).toBe(
      "mallikarjun-reddy-residence",
    );
    expect(getAdjacentProjects("matysa-villa-architecture").previous?.slug).toBe(
      "chandramouli-architecture",
    );
    expect(getAdjacentProjects("evergreen-nunna").previous?.slug).toBe(
      "matysa-villa-architecture",
    );
    expect(getAdjacentProjects("naksthravnam").previous?.slug).toBe(
      "avani-architecture",
    );
    expect(getAdjacentProjects("avani-architecture").previous?.slug).toBe(
      "usha-guru",
    );
    expect(getAdjacentProjects("usha-guru").previous?.slug).toBe(
      "evergreen-nunna",
    );
    expect(getAdjacentProjects("chandramouli").previous?.slug).toBe(
      "avani",
    );
    expect(getAdjacentProjects("avani").previous?.slug).toBe(
      "evergreen-nunna-landscape",
    );
    expect(getAdjacentProjects("evergreen-nunna-landscape").previous?.slug).toBe(
      "matysa-villa-landscape",
    );
    expect(getAdjacentProjects("matysa-villa-landscape").previous?.slug).toBe(
      "mallikarjun-reddy-landscape",
    );
    expect(getAdjacentProjects("mallikarjun-reddy-landscape").previous?.slug).toBe(
      "laiton-crafts",
    );
    expect(getAdjacentProjects("laiton-crafts").previous?.slug).toBe(
      "naksthravnam",
    );
    expect(getAdjacentProjects("rega-prime").next?.slug).toBe("mantralayam");
    expect(getAdjacentProjects("mantralayam").previous?.slug).toBe(
      "rega-prime",
    );
    expect(getProject("mantralayam")?.architectureStyle).toBe("Modern");
    expect(getProject("evergreen-nunna")?.architectureStyle).toBe("Modern");
  });

  it("shows seven distinct Naksthravnam gallery images under landscape category", () => {
    const project = getProject("naksthravnam");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Naksthravnam",
      category: "landscape",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(7);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(7);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(7);
  });

  it("shows twelve distinct Laiton Crafts gallery images under landscape category", () => {
    const project = getProject("laiton-crafts");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Laiton Crafts",
      category: "landscape",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(12);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(12);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(12);
  });

  it("shows nine distinct Kishore Jain Duplex gallery images under interior category", () => {
    const project = getProject("kishore-jain-duplex");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Kishore Jain Duplex",
      category: "interior",
      location: "Vijayawada",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(9);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(9);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(9);
  });

  it("shows six distinct Chandramouli gallery images under architecture category", () => {
    const project = getProject("chandramouli-architecture");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Chandramouli Residence",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(6);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(6);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(6);
  });

  it("shows ten distinct Chandramouli gallery images under interior category", () => {
    const project = getProject("chandramouli");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Chandramouli",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(10);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(10);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(10);
  });

  it("shows four distinct Sravya Residence gallery images under architecture category", () => {
    const project = getProject("sravya-residence");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Sravya Residence",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(4);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(4);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(4);
  });

  it("shows three distinct Mallikarjun Reddy Residence gallery images under architecture category", () => {
    const project = getProject("mallikarjun-reddy-residence");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Mallikarjun Reddy Residence",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(3);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(3);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(3);
  });

  it("shows five distinct Mallikarjun Reddy Residence gallery images under interior category", () => {
    const project = getProject("mallikarjun-reddy-interior");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Mallikarjun Reddy Residence",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(5);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(5);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(5);
  });

  it("shows four distinct Mallikarjun Reddy Residence gallery images under landscape category", () => {
    const project = getProject("mallikarjun-reddy-landscape");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Mallikarjun Reddy Residence",
      category: "landscape",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(4);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(4);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(4);
  });

  it("shows two distinct Verdant House gallery images under architecture category", () => {
    const project = getProject("matysa-villa-architecture");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Verdant House",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(2);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(2);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(2);
  });

  it("shows six distinct Vanya Estates gallery images under architecture category", () => {
    const project = getProject("evergreen-nunna");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Vanya Estates",
      category: "architecture",
    });
    expect(getProject("vanya-estates")).toBe(project);

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(6);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(6);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(6);
  });

  it("shows three distinct Verdant House gallery images under landscape category", () => {
    const project = getProject("matysa-villa-landscape");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Verdant House",
      category: "landscape",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(3);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(3);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(3);
  });

  it("shows ten distinct Vanya Estates gallery images under landscape category", () => {
    const project = getProject("evergreen-nunna-landscape");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Vanya Estates",
      category: "landscape",
    });
    expect(getProject("vanya-estates-landscape")).toBe(project);

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(10);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(10);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(10);
  });

  it("shows five distinct Verdant House gallery images under interior category", () => {
    const project = getProject("matysa-villa");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Verdant House",
      category: "interior",
    });
    expect(project?.categories).toBeUndefined();

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(5);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(5);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(5);
  });

  it("shows ten distinct AVANI gallery images under landscape category", () => {
    const project = getProject("avani");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "AVANI",
      category: "landscape",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(10);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(10);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(10);
  });

  it("shows twenty-two distinct interior AVANI gallery images under interior category", () => {
    const project = getProject("srinidhi-weekend-homes");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "AVANI",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(22);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(22);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(22);
  });

  it("shows eight distinct Manjunath Interiors gallery images under interior category", () => {
    const project = getProject("manjunath-interiors");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Manjunath Interiors",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(8);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(8);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(8);
  });

  it("shows eleven distinct Pavani Residence gallery images under interior category", () => {
    const project = getProject("pavani-residence");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Pavani Residence",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(11);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(11);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(11);
  });

  it("shows twelve distinct Sweet Stories gallery images under interior category", () => {
    const project = getProject("sweet-stories");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Sweet Stories",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(12);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(12);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(12);
  });

  it("shows nine distinct Kanakadurga Enterprises gallery images under interior category", () => {
    const project = getProject("kanakadurga-enterprises");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Kanakadurga Enterprises",
      category: "interior",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(9);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(9);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(9);
  });

  it("returns undefined for an unknown project", () => {
    expect(getProject("unknown")).toBeUndefined();
  });

  it("shows four distinct Usha Guru gallery images under architecture category", () => {
    const project = getProject("usha-guru");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "Usha Guru",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(4);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(4);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(4);
  });

  it("shows four distinct AVANI gallery images under architecture category", () => {
    const project = getProject("avani-architecture");
    expect(project).toBeDefined();
    expect(project).toMatchObject({
      title: "AVANI",
      category: "architecture",
    });

    const gallery = getProjectGallery(project!);
    expect(gallery).toHaveLength(4);
    expect(gallery[0]?.image).toBe(project?.image);
    expect(gallery.every((slot) => slot.image !== null)).toBe(true);
    expect(new Set(gallery.map((slot) => slot.image)).size).toBe(4);
    expect(new Set(gallery.map((slot) => slot.id)).size).toBe(4);
  });

  it("lists all twelve architecture projects including AVANI, Usha Guru, Evergreen Nunna, Chandramouli Architecture, Matysa Villa Architecture, Sravya Residence and Mallikarjun Reddy Residence and excluding interior Chandramouli, Matysa Villa and Sarika Estate", () => {
    const archProjects = getProjectsByCategory("architecture");
    expect(archProjects).toHaveLength(12);
    expect(archProjects.map((p) => p.slug)).toContain("avani-architecture");
    expect(archProjects.map((p) => p.slug)).toContain("usha-guru");
    expect(archProjects.map((p) => p.slug)).toContain("evergreen-nunna");
    expect(archProjects.map((p) => p.slug)).toContain("chandramouli-architecture");
    expect(archProjects.map((p) => p.slug)).toContain("matysa-villa-architecture");
    expect(archProjects.map((p) => p.slug)).not.toContain("chandramouli");
    expect(archProjects.map((p) => p.slug)).not.toContain("matysa-villa");
    expect(archProjects.map((p) => p.slug)).toContain("sravya-residence");
    expect(archProjects.map((p) => p.slug)).toContain("mallikarjun-reddy-residence");
    expect(archProjects.map((p) => p.slug)).not.toContain("sarika-estate");
    expect(getProjectsByCategory()).toHaveLength(28);
  });

  it("lists Naksthravnam, Laiton Crafts, Mallikarjun Reddy Landscape, Matysa Villa Landscape, Evergreen Nunna Landscape and AVANI under landscape, Chandramouli and Srinidhi Weekend Homes under interior, and returns empty list for BIM", () => {
    const landscapeProjects = getProjectsByCategory("landscape");
    expect(landscapeProjects).toHaveLength(6);
    expect(landscapeProjects.map((p) => p.slug)).toEqual([
      "naksthravnam",
      "laiton-crafts",
      "mallikarjun-reddy-landscape",
      "matysa-villa-landscape",
      "evergreen-nunna-landscape",
      "avani",
    ]);
    expect(landscapeProjects.map((p) => p.slug)).not.toContain("matysa-villa");
    expect(getProjectsByCategory("interior")).toHaveLength(9);
    expect(getProjectsByCategory("interior")[0]?.slug).toBe("chandramouli");
    expect(getProjectsByCategory("interior")[1]?.slug).toBe("kishore-jain-duplex");
    expect(getProjectsByCategory("interior")[2]?.slug).toBe("mallikarjun-reddy-interior");
    expect(getProjectsByCategory("interior")[3]?.slug).toBe("matysa-villa");
    expect(getProjectsByCategory("interior")[4]?.slug).toBe("srinidhi-weekend-homes");
    expect(getProjectsByCategory("interior")[5]?.slug).toBe("manjunath-interiors");
    expect(getProjectsByCategory("interior")[6]?.slug).toBe("pavani-residence");
    expect(getProjectsByCategory("interior")[7]?.slug).toBe("sweet-stories");
    expect(getProjectsByCategory("interior")[8]?.slug).toBe("kanakadurga-enterprises");
    expect(getProjectsByCategory("bim")).toEqual([]);
  });

  it("attaches distinct floor plans to the five interior projects that have floor plan assets", () => {
    const slugsWithFloorPlan = [
      "chandramouli",
      "kishore-jain-duplex",
      "mallikarjun-reddy-interior",
      "matysa-villa",
      "pavani-residence",
    ];
    const floorPlans = slugsWithFloorPlan.map((slug) => {
      const project = getProject(slug);
      expect(project?.floorPlan?.image).toBeTruthy();
      expect(project?.floorPlan?.alt.length).toBeGreaterThan(10);
      return project?.floorPlan?.image;
    });
    expect(new Set(floorPlans).size).toBe(5);
    expect(getProject("chandramouli")?.floorPlans).toHaveLength(1);
    expect(getProject("chandramouli")?.floorPlans?.[0]?.image).toBeTruthy();
    expect(getProject("sweet-stories")?.floorPlan).toBeUndefined();
    expect(getProject("manjunath-interiors")?.floorPlan).toBeUndefined();
    expect(getProject("srinidhi-weekend-homes")?.floorPlan).toBeUndefined();
    expect(getProject("kanakadurga-enterprises")?.floorPlan).toBeUndefined();
  });

  it("defines the custom headings for all project category pages", () => {
    expect(SEA_PROJECT_CATEGORY_HEADINGS.architecture).toBe("Architecture that inspires, design that endures");
    expect(SEA_PROJECT_CATEGORY_HEADINGS.interior).toBe("Crafted from the Inside Out");
    expect(SEA_PROJECT_CATEGORY_HEADINGS.landscape).toBe("Outdoor Spaces, Shaped by Design");
    expect(SEA_PROJECT_CATEGORY_HEADINGS.bim).toBe("The Models Behind the Build");
  });

  it("splits project category page headings into exactly two lines", () => {
    for (const category of ["architecture", "interior", "landscape", "bim"] as const) {
      const lines = SEA_PROJECT_CATEGORY_HEADING_LINES[category];
      expect(lines).toHaveLength(2);
      expect(lines[0].trim().length).toBeGreaterThan(0);
      expect(lines[1].trim().length).toBeGreaterThan(0);
    }
    expect(SEA_PROJECT_CATEGORY_HEADING_LINES.interior).toEqual(["Crafted from", "the Inside Out"]);
    expect(SEA_PROJECT_CATEGORY_HEADING_LINES.landscape).toEqual(["Outdoor Spaces,", "Shaped by Design"]);
    expect(SEA_PROJECT_CATEGORY_HEADING_LINES.bim).toEqual(["The Models", "Behind the Build"]);
    expect(SEA_PROJECT_CATEGORY_HEADING_LINES.architecture).toEqual(["Architecture that inspires,", "design that endures"]);
  });

  it("divides every active project's details content into two paragraphs", () => {
    const activeProjects = (["architecture", "interior", "landscape"] as const).flatMap((category) =>
      getProjectsByCategory(category),
    );
    expect(activeProjects).toHaveLength(27);
    for (const project of activeProjects) {
      const paragraphs = project.description
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
      expect(paragraphs, `${project.category}/${project.slug} paragraph count`).toHaveLength(2);
    }
  });
});