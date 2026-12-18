import { describe, expect, it } from "vitest";
import { enquiryEmail, enquirySchema, STUDIO_BRANCHES, STUDIO_LOCATIONS } from "@/lib/contact";

const enquiry = { name: "Test Client", email: "test@example.com", phone: "+91 9000299600", location: "Vijayawada", type: "Residence", budget: "To be discussed", message: "A new residence with a courtyard." };
describe("Contact enquiries", () => {
  it("rejects invalid email addresses", () => { expect(enquirySchema.safeParse({ ...enquiry, email: "not-an-email" }).success).toBe(false); });
  it("rejects empty project details", () => { expect(enquirySchema.safeParse({ ...enquiry, message: "" }).success).toBe(false); });
  it("encodes the validated enquiry in an email draft, without allowing extra URL parameters", () => {
    const url = enquiryEmail({ ...enquiry, message: "A courtyard &bcc=other@example.com" });
    expect(url.startsWith("mailto:operations@s4eaindia.com?")).toBe(true);
    expect(url).toContain("%26bcc%3Dother%40example.com");
    expect(url).not.toContain("&bcc=");
  });
  it("never forwards invalid input to the email app", () => { expect(() => enquiryEmail({ ...enquiry, phone: "javascript:bad" })).toThrow(); });
  it("maps only projects with a confirmed city", () => {
    expect(STUDIO_LOCATIONS.filter(location => location.kind === "project").map(location => location.id)).toEqual([
      "rega-prime",
      "gangadhar-estate",
      "kishore-jain-kms-infra",
      "evergreen-nunna",
      "avani-architecture",
      "naksthravnam",
      "laiton-crafts",
      "evergreen-nunna-landscape",
      "avani",
      "kishore-jain-duplex",
      "srinidhi-weekend-homes",
      "manjunath-interiors",
      "kanakadurga-enterprises",
    ]);
  });
  it("shows the Vijayawada branch at the client-supplied address", () => {
    const vijayawada = STUDIO_BRANCHES.find(branch => branch.id === "branch-vijayawada");
    expect(vijayawada?.address)
      .toBe("Flat No: 101, Sri Sai Nilayam, Chandramoulipuram, ADJ. HDFC Bank, BENZ Circle, Vijayawada, Andhra Pradesh, India- 520 010");
    expect(vijayawada?.directionsUrl).toBe("https://maps.app.goo.gl/TCANGCHYDfFgM8m66");
  });
  it("shows the Bangalore branch at the client-supplied address", () => {
    const bangalore = STUDIO_BRANCHES.find(branch => branch.id === "branch-bangalore");
    expect(bangalore?.city).toBe("Bangalore, Karnataka");
    expect(bangalore?.address).toBe("No. 2041, 17th Main, 2nd cross, HAL 2nd stage, Indiranagar, 80 feet road, Bangalore, Karnataka- 560038");
    expect(bangalore?.directionsUrl).toBe("https://maps.app.goo.gl/8AcuqasrF9h6tGeX8");
    expect(STUDIO_LOCATIONS.find(location => location.id === "head-office")?.directionsUrl).toBe("https://maps.app.goo.gl/niDbnn9jyvPwicgG7");
    expect(STUDIO_BRANCHES.filter(branch => branch.address).map(branch => branch.id)).toEqual(["branch-vijayawada", "branch-bangalore"]);
  });
});