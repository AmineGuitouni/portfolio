import { fraunces } from "@/components/fonts";
import CaseNav from "../case-nav";
import Hero from "./hero";
import Spot from "./spot";
import Problem from "./problem";
import Design from "./design";
import Results from "./results";
import Outro from "./outro";
import { ACCENT } from "./data";

const CHAPTERS = [
  { id: "problem", label: "Problem" },
  { id: "design", label: "Design" },
  { id: "results", label: "Results" },
  { id: "limits", label: "Limits" },
];

export default function DsCsaCaseStudy() {
  return (
    <div
      className={`${fraunces.variable} min-h-screen overflow-x-clip bg-[#FAFAF7] text-[#111111] antialiased selection:bg-[#D91E63] selection:text-white`}
      style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}
    >
      <CaseNav name="DS-CSA" chapters={CHAPTERS} accent={ACCENT} />
      <main>
        <Hero />
        <Spot />
        <Problem />
        <Design />
        <Results />
        <Outro />
      </main>
    </div>
  );
}
