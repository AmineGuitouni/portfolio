import type { Metadata } from "next";
import { projects } from "@/data/portfolio";

// Each case study has its own route folder, so a visitor only downloads the one they open.
export function caseStudyMetadata(slug: string): Metadata {
  const project = projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`No project with the slug "${slug}"`);
  const title = `${project.name} — Case study · Amine Guitouni`;
  return {
    title,
    description: project.summary,
    openGraph: { title, description: project.tagline, url: `/work/${slug}`, type: "article", images: [{ url: "/meta_image.png", width: 800, height: 447 }] },
  };
}
