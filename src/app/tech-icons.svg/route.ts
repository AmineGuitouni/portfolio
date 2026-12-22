import type { IconType } from "react-icons";
import {
  SiAnthropic, SiApachekafka, SiApachespark, SiDocker, SiDrizzle, SiFastapi, SiFramer, SiGo,
  SiHuggingface, SiJsonwebtokens, SiLangchain, SiNextdotjs, SiNodedotjs, SiOpenai, SiPostgresql,
  SiPython, SiPytorch, SiRadixui, SiReact, SiRedis, SiRust, SiStripe, SiSupabase, SiTailwindcss,
  SiTauri, SiTypescript, SiFlutter, SiMongodb, SiExpress, SiVercel, SiVite, SiVitest, SiWebrtc, SiCloudflare, SiSocketdotio,
} from "react-icons/si";
import { TbBucket, TbBroadcast, TbPlugConnected } from "react-icons/tb";
import type { TechIconId } from "@/components/tech-icons";

const icons: Record<TechIconId, IconType> = {
  "typescript": SiTypescript,
  "next-js": SiNextdotjs,
  "react": SiReact,
  "tailwind-css": SiTailwindcss,
  "framer-motion": SiFramer,
  "radix-shadcn": SiRadixui,
  "vite": SiVite,
  "node-js": SiNodedotjs,
  "go": SiGo,
  "rust": SiRust,
  "python": SiPython,
  "fastapi": SiFastapi,
  "websockets": SiSocketdotio,
  "webrtc": SiWebrtc,
  "hls": TbBroadcast,
  "kafka": SiApachekafka,
  "spark-streaming": SiApachespark,
  "postgresql": SiPostgresql,
  "drizzle-orm": SiDrizzle,
  "supabase": SiSupabase,
  "redis": SiRedis,
  "object-storage": TbBucket,
  "llm-apis": SiOpenai,
  "langchain-rag": SiLangchain,
  "tool-calling-mcp": TbPlugConnected,
  "pytorch": SiPytorch,
  "hugging-face": SiHuggingface,
  "tauri-2": SiTauri,
  "flutter": SiFlutter,
  "docker": SiDocker,
  "auth-rbac": SiJsonwebtokens,
  "stripe": SiStripe,
  "vitest": SiVitest,
  "vercel-cloudflare": SiVercel,
  "claude": SiAnthropic,
  "cloudflare": SiCloudflare,
  "express": SiExpress,
  "mongodb": SiMongodb,
};

/** The logo sprite, drawn once at build time: one <symbol> per technology, coloured by the page. */
export const dynamic = "force-static";

export async function GET() {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const symbols = Object.entries(icons).map(([id, Icon]) =>
    renderToStaticMarkup(Icon({}) as React.ReactElement)
      .replace(/ (xmlns|height|width|style|role)="[^"]*"/g, "")
      .replace(/^<svg/, `<symbol id="${id}"`)
      .replace(/<\/svg>$/, "</symbol>"),
  );
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`, {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=3600, stale-while-revalidate=604800" },
  });
}
