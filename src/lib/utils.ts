import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getHomeUrl(subpath = ""): string {
  const isShare = typeof window !== "undefined" && window.location.pathname.startsWith("/share-the-file");
  const base = isShare ? "/share-the-file" : (process.env["ROUTER_BASEPATH"] || "");
  const cleanSub = subpath ? (subpath.startsWith("/") ? subpath : `/${subpath}`) : "/studio.html";
  return `${base}${cleanSub}`;
}
