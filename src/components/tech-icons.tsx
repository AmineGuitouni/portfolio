/**
 * Technology logos. The artwork lives in one cached file, /tech-icons.svg, and every logo on the
 * page points into it. Inlined, the same paths were repeated in the HTML for each place a logo
 * appears. To add one: name it here, then give its id a drawing in app/tech-icons.svg/route.ts.
 */
const ids = {
  "TypeScript": "typescript",
  "Next.js": "next-js",
  "React": "react",
  "Tailwind CSS": "tailwind-css",
  "Framer Motion": "framer-motion",
  "Radix / shadcn": "radix-shadcn",
  "Vite": "vite",
  "Node.js": "node-js",
  "Go": "go",
  "Rust": "rust",
  "Python": "python",
  "FastAPI": "fastapi",
  "WebSockets": "websockets",
  "WebRTC": "webrtc",
  "HLS": "hls",
  "Kafka": "kafka",
  "Spark Streaming": "spark-streaming",
  "PostgreSQL": "postgresql",
  "Drizzle ORM": "drizzle-orm",
  "Supabase": "supabase",
  "Redis": "redis",
  "Object Storage": "object-storage",
  "LLM APIs": "llm-apis",
  "LangChain & RAG": "langchain-rag",
  "Tool calling & MCP": "tool-calling-mcp",
  "PyTorch": "pytorch",
  "Hugging Face": "hugging-face",
  "Tauri 2": "tauri-2",
  "Flutter": "flutter",
  "Docker": "docker",
  "Auth & RBAC": "auth-rbac",
  "Stripe": "stripe",
  "Vitest": "vitest",
  "Vercel & Cloudflare": "vercel-cloudflare",
  "Claude": "claude",
  "Cloudflare": "cloudflare",
  "LangChain": "langchain-rag",
  "OpenAI": "llm-apis",
  "Express": "express",
  "MongoDB": "mongodb",
} as const;

export type TechIconId = (typeof ids)[keyof typeof ids];

export function TechIcon({ name, ...props }: { name: string } & React.SVGProps<SVGSVGElement>) {
  const id = (ids as Record<string, TechIconId | undefined>)[name];
  return id ? (
    <svg aria-hidden width="1em" height="1em" {...props}>
      <use href={`/tech-icons.svg#${id}`} />
    </svg>
  ) : null;
}

/** Logos for the strip under the hero, with the label shown next to each. */
export const marqueeIcons = [
  "TypeScript", "Next.js", "React", "Rust", "Go", "Python", "PostgreSQL", "Redis", "Kafka",
  "Tauri 2", "Docker", "WebRTC", "PyTorch", "Tailwind CSS", "Supabase", "Drizzle ORM", "FastAPI",
  "LangChain & RAG", "Stripe", "Hugging Face",
].map((name) => ({ name, label: name.replace(" & RAG", "").replace(" ORM", "").replace(" 2", "") }));
