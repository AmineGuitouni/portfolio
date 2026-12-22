"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { EASE, SectionHeading, serif } from "@/components/home/shared";
import { ACCENT } from "./data";
import { PhotoCredit } from "./photos";

/** Side of the crop shown, in pixels of the 640 px input image. */
const CROP = 160;

/** Four of the photo's labels, moved to the crop's own coordinates. */
const OBJECTS = [
  { name: "Paper scrap", x: 7.3, y: 141.9, w: 17.6, h: 13.6, label: "right" },
  { name: "Carton", x: 119.8, y: 130.9, w: 18.5, h: 16.2, label: "above" },
  { name: "Glass bottle", x: 63.8, y: 33.7, w: 32.1, h: 22, label: "right" },
  { name: "Paper bag", x: 23.1, y: 75.3, w: 70.7, h: 60.4, label: "right" },
] as const;

const TAG = {
  above: "bottom-full left-1/2 mb-1.5 -translate-x-1/2",
  right: "left-full top-1/2 ml-1.5 -translate-y-1/2",
};

const LEVELS = [
  { stride: 1, label: "Image", title: "What the camera sees", text: "Part of a real test photo, enlarged so you can see the pixels the model is given. The litter is easy to spot." },
  { stride: 4, label: "4 px", title: "Our extra level", text: "One cell per 4 pixels. The scrap and the carton are rough, but still there. This is the level we added." },
  { stride: 8, label: "8 px", title: "Where the stock model starts", text: "YOLO26n makes its finest predictions here. The scrap and the carton are down to a pale smudge about two cells wide." },
  { stride: 16, label: "16 px", title: "Nearly gone", text: "The small pieces blend into the ground around them. Only the bag keeps a shape." },
  { stride: 32, label: "32 px", title: "Only the big picture", text: "The last level sees the whole scene but no detail. It is what makes the model good at large objects." },
];

/** Reads the crop's pixels. */
async function load(): Promise<ImageData> {
  const image = new Image();
  image.src = "/work/ds-csa/bottles-crop.webp";
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = CROP;
  const g = canvas.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(image, 0, 0);
  return g.getImageData(0, 0, CROP, CROP);
}

/** Averages the picture over cells of `stride` pixels. */
function pool({ data }: ImageData, stride: number): ImageData {
  const n = CROP / stride;
  const out = new ImageData(n, n);
  for (let cy = 0; cy < n; cy++) {
    for (let cx = 0; cx < n; cx++) {
      const sum = [0, 0, 0];
      for (let y = cy * stride; y < (cy + 1) * stride; y++) {
        for (let x = cx * stride; x < (cx + 1) * stride; x++) {
          for (let c = 0; c < 3; c++) sum[c] += data[(y * CROP + x) * 4 + c];
        }
      }
      const o = (cy * n + cx) * 4;
      for (let c = 0; c < 3; c++) out.data[o + c] = sum[c] / stride ** 2;
      out.data[o + 3] = 255;
    }
  }
  return out;
}

export default function Problem() {
  const [level, setLevel] = useState(0);
  const touched = useRef(false);
  const view = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLCanvasElement | null)[]>([]);
  const near = useInView(view, { once: true, margin: "40% 0px" });
  const seen = useInView(view, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!near) return;
    load().then((image) =>
      LEVELS.forEach(({ stride }, i) => {
        const canvas = layers.current[i];
        if (!canvas) return; // left the page while the photo was loading
        canvas.width = canvas.height = CROP / stride;
        canvas.getContext("2d")!.putImageData(pool(image, stride), 0, 0);
      }),
    );
  }, [near]);

  // Shown once by itself, down to where the stock model starts, then it is the visitor's.
  useEffect(() => {
    if (!seen) return;
    const steps = [1, 2].map((to) => setTimeout(() => !touched.current && setLevel(to), 200 + to * 1100));
    return () => steps.forEach(clearTimeout);
  }, [seen]);

  const { stride, title, text } = LEVELS[level];

  return (
    <section id="problem" className="px-4 pt-24 md:px-8 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="01" label="The problem" accent={ACCENT} aside="A detector shrinks the photo step by step to run fast. Pick a step to see what is left of the litter.">
          Small things <span className={serif}>vanish early.</span>
        </SectionHeading>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
          <div ref={view} className="overflow-hidden rounded-[1.75rem] border border-black/[0.07] bg-white p-3 md:p-4">
            <div
              role="img"
              aria-label={`A paper bag, bottles and smaller litter on the ground, seen ${stride === 1 ? "at full detail" : `with one cell for every ${stride} pixels`}`}
              className="relative aspect-square overflow-hidden rounded-2xl bg-[#6B625C]"
            >
              {LEVELS.map(({ stride: s }, i) => (
                <canvas
                  key={s}
                  ref={(el) => {
                    layers.current[i] = el;
                  }}
                  className="absolute inset-0 size-full transition-[clip-path] duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] [image-rendering:pixelated] motion-reduce:transition-none"
                  style={{ clipPath: i <= level ? "inset(0 0 0 0)" : "inset(0 100% 0 0)" }}
                />
              ))}
              {OBJECTS.map((o) => {
                const pad = 3;
                return (
                  <div
                    key={o.name}
                    className="absolute rounded-[3px] border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
                    style={{ left: `${((o.x - pad) / CROP) * 100}%`, top: `${((o.y - pad) / CROP) * 100}%`, width: `${((o.w + pad * 2) / CROP) * 100}%`, height: `${((o.h + pad * 2) / CROP) * 100}%` }}
                  >
                    <span className={`absolute whitespace-nowrap rounded-md bg-[#111]/80 px-1.5 py-0.5 text-[10px] font-medium text-white md:text-xs ${TAG[o.label]}`}>{o.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col rounded-[1.75rem] border border-black/[0.07] bg-white p-5 md:p-8">
            <div role="group" aria-label="Pixels per cell" className="grid grid-cols-5 gap-1 rounded-2xl bg-[#F3F2EE] p-1">
              {LEVELS.map((l, i) => (
                <button
                  key={l.stride}
                  type="button"
                  aria-pressed={i === level}
                  onClick={() => {
                    touched.current = true;
                    setLevel(i);
                  }}
                  className={`press relative rounded-xl px-1 py-2.5 text-[13px] font-medium md:text-sm ${i === level ? "text-white" : "text-[#55554F] hover:text-[#111]"}`}
                >
                  {i === level && <motion.span layoutId="ds-csa-level" className="absolute inset-0 rounded-xl bg-[#111]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  <span className="relative">{l.label}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#8A8A85]">Pixels of the photo covered by one cell</p>

            <div className="mb-6 mt-7 min-h-[9.5rem] md:min-h-[8.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={level} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={{ duration: 0.3, ease: EASE }}>
                  <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 leading-relaxed text-[#55554F]">{text}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            <table className="mt-auto w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[#8A8A85]">
                  <th className="pb-2 font-normal">Object</th>
                  <th className="pb-2 text-right font-normal">Longest side</th>
                  <th className="pb-2 text-right font-normal">{stride === 1 ? "Pixels across" : "Cells across"}</th>
                </tr>
              </thead>
              <tbody>
                {OBJECTS.map((o) => {
                  const side = Math.max(o.w, o.h);
                  const cells = side / stride;
                  return (
                    <tr key={o.name} className="border-t border-black/[0.06]">
                      <td className="py-2.5 font-medium">{o.name}</td>
                      <td className="py-2.5 text-right tabular-nums text-[#55554F]">{Math.round(side)} px</td>
                      <td className={`py-2.5 text-right font-semibold tabular-nums ${cells < 1 ? "text-[#8A8A85]" : ""}`}>{stride === 1 ? Math.round(cells) : cells.toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-4 text-[13px] text-[#8A8A85]">The photo is averaged live in your browser, and the boxes are the dataset’s labels. A real network keeps many learned channels per cell rather than a colour, but it has the same number of cells to work with. <PhotoCredit /></p>
      </div>
    </section>
  );
}
