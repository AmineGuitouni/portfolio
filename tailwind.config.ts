import type { Config } from "tailwindcss";
import { fontFamily } from "tailwindcss/defaultTheme";

export default {
  // Touch screens fire :hover on tap and leave it stuck there; only apply it where it is real.
  future: { hoverOnlyWhenSupported: true },
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // The system fallbacks have the same letter width, so nothing moves when Geist Mono arrives.
        mono: ["var(--font-geist-mono)", ...fontFamily.mono],
      },
    },
  },
  plugins: [],
} satisfies Config;
