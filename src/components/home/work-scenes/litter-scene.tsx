"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { BOTTLES, PHOTO_H, PHOTO_W } from "@/components/case-study/ds-csa/photos";
import { Stage, useSceneClock } from "./stage";

const LOOP = 12;
const FIELD = 326; // width of the photo's window; the readout sits to its right
const SCALE = 300 / PHOTO_H;
const PINK = "#FF4F8B";

const LABELS = BOTTLES.labels.map(([x, y, w, h]) => ({ x: x * SCALE, y: y * SCALE, w: w * SCALE, h: h * SCALE })).filter((l) => l.x + l.w < FIELD);
const CARTON = LABELS[LABELS.length - 1];

// Small objects found in the whole test set, from results/*.csv
const SMALL = 971;
const FOUND = [
  { name: "Stock YOLO26n", n: 461, color: "#fff", at: 3.4 },
  { name: "With DS-CSA", n: 520, color: PINK, at: 4.4 },
];

/** A real test photo with its labels, next to how many small objects each model finds in all of them. */
export default function LitterScene() {
  const { ref, t } = useSceneClock(LOOP, 9);
  const sweep = Math.min(1, Math.max(0, (t - 0.7) / 2)) * (FIELD + 12);
  const lens = t >= 6 && t < 11.2;

  return (
    <div ref={ref}>
      <Stage className="bg-[#14151A]">
        <motion.div className="absolute inset-0 bg-[#14151A] font-sans text-white" animate={{ opacity: t >= 11.5 ? 0.35 : 1 }} transition={{ duration: 0.4 }}>
          <div className="absolute inset-y-0 left-0 overflow-hidden bg-[#6B625C]" style={{ width: FIELD }}>
            <Image
              src={BOTTLES.src}
              alt="Bottles, a paper bag and scraps on the ground, seen from a drone"
              width={1920}
              height={852}
              sizes="(min-width: 1024px) 850px, 190vw"
              className="absolute left-0 top-0 h-[300px] max-w-none"
              style={{ width: PHOTO_W * SCALE }}
            />
            {LABELS.map((l) => {
              const on = l.x < sweep;
              return (
                <span
                  key={`${l.x}-${l.y}`}
                  className="absolute rounded-[2px] border-[1.2px] border-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-300 ease-out"
                  style={{ left: l.x - 2, top: l.y - 2, width: l.w + 4, height: l.h + 4, opacity: on ? 1 : 0, transform: on ? "none" : "scale(1.4)" }}
                />
              );
            })}
            <motion.div className="absolute inset-y-0 left-0 w-px" initial={false} animate={{ x: sweep, opacity: t >= 0.7 && t < 2.7 ? 1 : 0 }} transition={{ x: { duration: 0.1, ease: "linear" }, opacity: { duration: 0.2 } }}>
              <span className="absolute inset-y-0 right-0 w-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.32))]" />
              <span className="absolute inset-y-0 right-0 w-[1.5px] bg-white" />
            </motion.div>

            {/* A closer look at one of the small ones */}
            <AnimatePresence>
              {lens && (
                <motion.div
                  className="absolute size-[104px] overflow-hidden rounded-2xl border-2 border-white shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                  style={{ left: CARTON.x + CARTON.w + 12, top: CARTON.y - 88, transformOrigin: "0% 100%" }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.18 } }}
                  transition={{ type: "spring", duration: 0.55, bounce: 0.18 }}
                >
                  <Image src="/work/ds-csa/carton.webp" alt="" width={240} height={240} className="size-full" />
                  <span className="absolute inset-x-1.5 bottom-1.5 rounded-md bg-[#14151A]/85 py-0.5 text-center text-[8px] font-medium">19 px to the model</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Readout */}
          <div className="absolute inset-y-0 right-0 flex flex-col p-4" style={{ width: 480 - FIELD }}>
            <p className="text-[9.5px] font-semibold leading-tight">Small objects found</p>
            <p className="mt-0.5 text-[7.5px] text-white/55">Across all 342 test photos</p>
            <div className="mt-4 space-y-3.5">
              {FOUND.map((m) => {
                const on = t >= m.at;
                return (
                  <div key={m.name} className="transition-opacity duration-300" style={{ opacity: on ? 1 : 0.35 }}>
                    <p className="flex items-baseline justify-between">
                      <span className="text-[8px] font-medium text-white/75">{m.name}</span>
                      <span className="text-[15px] font-semibold tabular-nums tracking-tight">{m.n}</span>
                    </p>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-full origin-left rounded-full transition-transform duration-700 ease-out" style={{ transform: `scaleX(${on ? m.n / SMALL : 0})`, background: m.color }} />
                    </div>
                  </div>
                );
              })}
              <p className="text-right text-[7.5px] text-white/55">out of {SMALL}</p>
            </div>
            <div className="mt-auto space-y-2 border-t border-white/10 pt-3 text-[8px]">
              {[
                ["Small objects", "31.0", "35.5"],
                ["Large objects", "61.5", "62.1"],
              ].map(([name, before, after]) => (
                <p key={name} className="flex items-baseline justify-between">
                  <span className="text-white/60">{name}</span>
                  <span className="tabular-nums">
                    <span className="text-white/50">{before} → </span>
                    <span className="text-[10px] font-semibold">{after}</span>
                  </span>
                </p>
              ))}
              <p className="text-[7px] leading-snug text-white/50">Accuracy (AP). Boxes are the dataset’s labels. Photo: UAVVaste, CC BY 4.0.</p>
            </div>
          </div>
        </motion.div>
      </Stage>
    </div>
  );
}
