import { z } from "zod";
import { SEA_PROJECTS } from "@/lib/projects";

export const STUDIO_CONTACT = {
  email: "operations@s4eaindia.com",
  phone: "+91 7075779600",
  city: "Hyderabad, Telangana",
  address: "229B, 2nd Floor, alt.f Coworking Green Tower, Begumpet Main Road, Hyderabad, Telangana, India - 500016",
  hours: "9:30 AM to 6:30 PM",
};
export const PROJECT_TYPES = ["Residence", "Apartments", "Commercial", "Healthcare", "Institutional", "Other"] as const;
export const BUDGETS = ["To be discussed", "Below ₹50 lakh", "₹50 lakh–₹1 crore", "₹1–5 crore", "Above ₹5 crore"] as const;
export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.string().trim().email("Enter a valid email address.").max(255),
  phone: z.string().trim().regex(/^[+\d\s()-]{7,20}$/, "Enter a valid phone number."),
  location: z.string().trim().min(2, "Enter your project location.").max(150),
  type: z.enum(PROJECT_TYPES),
  budget: z.enum(BUDGETS),
  message: z.string().trim().min(10, "Tell us a little more about your project (at least 10 characters).").max(2000),
});
export type Enquiry = z.infer<typeof enquirySchema>;
export function enquiryEmail(input: unknown) {
  const data = enquirySchema.parse(input);
  const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone}\nProject location: ${data.location}\nProject type: ${data.type}\nEstimated budget: ${data.budget}\n\n${data.message}`;
  return `mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent(`Project enquiry · ${data.type}`)}&body=${encodeURIComponent(body)}`;
}
export interface StudioLocation {
  id: string;
  kind: "office" | "branch" | "project";
  name: string;
  city: string;
  address?: string;
  directionsUrl?: string;
  placeholderAddress?: string;
  latitude: number;
  longitude: number;
  slug?: string;
  image?: string;
  status?: string | undefined;
}
// Confirmed locations only: corporate office in Hyderabad, projects in Vijayawada.
export const STUDIO_LOCATIONS: StudioLocation[] = [
  { id: "head-office", kind: "office", name: "Hyderabad", city: STUDIO_CONTACT.city, directionsUrl: "https://maps.app.goo.gl/niDbnn9jyvPwicgG7", latitude: 17.4399, longitude: 78.4667 },
  ...SEA_PROJECTS.filter(project => project.location && project.location.includes("Vijayawada")).map(project => ({
    id: project.slug, kind: "project" as const, name: project.title, city: project.location ?? STUDIO_CONTACT.city,
    latitude: 16.5062, longitude: 80.648, slug: project.slug, image: project.image, status: project.status,
  })),
];
// Confirmed branch offices with client-supplied street addresses.
export const STUDIO_BRANCHES: StudioLocation[] = [
  { id: "branch-vijayawada", kind: "branch", name: "Vijayawada", city: "Vijayawada, Andhra Pradesh", address: "Flat No: 101, Sri Sai Nilayam, Chandramoulipuram, ADJ. HDFC Bank, BENZ Circle, Vijayawada, Andhra Pradesh, India- 520 010", directionsUrl: "https://maps.app.goo.gl/TCANGCHYDfFgM8m66", latitude: 16.5062, longitude: 80.648 },
  { id: "branch-bangalore", kind: "branch", name: "Bangalore", city: "Bangalore, Karnataka", address: "No. 2041, 17th Main, 2nd cross, HAL 2nd stage, Indiranagar, 80 feet road, Bangalore, Karnataka- 560038", directionsUrl: "https://maps.app.goo.gl/8AcuqasrF9h6tGeX8", latitude: 12.9716, longitude: 77.5946 },
];