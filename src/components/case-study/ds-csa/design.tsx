"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE, SectionHeading, serif } from "@/components/home/shared";
import { ACCENT, DUAL, EVERYWHERE, FINAL, STOCK, signed, type Run } from "./data";

type Step = { tab: string; run: Run; title: string; text: string; final?: boolean };

const STEPS: Step[] = [
  {
    tab: "Stock",
    run: STOCK,
    title: "The first layer throws detail away",
    text: "Stock YOLO26n skips every second pixel in its very first layer. That keeps it fast, but its finest predictions are made on 8 px cells.",
  },
  {
    tab: "Dual stem",
    run: DUAL,
    title: "Two paths from one full look",
    text: "The first layer now reads every pixel. The pretrained path still gets exactly every second one, so it loses nothing it learned. A second path keeps the detail and predicts on 4 px cells, for objects up to 64 px only. Small objects gain, but large ones suffer.",
  },
  {
    tab: "Attention",
    run: FINAL,
    final: true,
    title: "Let the detail ask for context",
    text: "A speck on its own could be anything. Cross-scale attention lets the two finest levels look at the whole scene before deciding. It starts switched off and opens up during training, so the pretrained model is never shocked. Large objects recover.",
  },
  {
    tab: "Attention everywhere",
    run: EVERYWHERE,
    title: "More of it is worse",
    text: "Adding attention to the 16 px level as well helps small objects a touch more, but costs 4.3 points on large ones. So the final model leaves that level alone.",
  },
];

const ROWS = { p5: 48, p4: 146, p3: 244, p2: 342 };
const wire = { fill: "none", stroke: "#111", strokeOpacity: 0.22, strokeWidth: 1.5 } as const;

type BoxProps = { x: number; y: number; w: number; title: string; sub: string; strong?: boolean; ghost?: boolean; compact?: boolean };

/** A labelled box centred on `y`. `ghost` marks a level the stock model doesn't have. */
function Box({ x, y, w, title, sub, strong = false, ghost = false, compact = false }: BoxProps) {
  const pad = compact ? 11 : 16;
  return (
    <g>
      <rect
        x={x}
        y={y - 30}
        width={w}
        height={60}
        rx={14}
        fill={ghost ? "none" : strong ? "#FDECF2" : "#fff"}
        stroke={strong ? ACCENT : "#111"}
        strokeOpacity={strong ? 0.7 : ghost ? 0.22 : 0.14}
        strokeWidth={1.5}
        strokeDasharray={ghost ? "4 5" : undefined}
      />
      <text x={x + pad} y={y - 3} fontSize={compact ? 13 : 15} fontWeight={600} fill={ghost ? "#8A8A85" : "#111"}>
        {title}
      </text>
      <text x={x + pad} y={y + (compact ? 14 : 16)} fontSize={compact ? 11 : 12} fill={ghost ? "#8A8A85" : "#6B6B65"}>
        {sub}
      </text>
    </g>
  );
}

const fade = (on: boolean): React.CSSProperties => ({ opacity: on ? 1 : 0, transition: "opacity 450ms ease" });

/** Attention link from the 32 px level down to the join at row `y`. */
function Ask({ y, on, bend }: { y: number; on: boolean; bend: number }) {
  return (
    <g style={fade(on)}>
      <path d={`M476 ${ROWS.p5 + 12} C ${bend} ${ROWS.p5 + 30}, ${bend} ${y - 20}, 634 ${y - 4}`} fill="none" stroke={ACCENT} strokeWidth={2.25} strokeDasharray="5 4" className="[animation:mt-dash_1.2s_linear_infinite]" />
    </g>
  );
}

const describe = (step: number) => `Diagram of the network, ${STEPS[step].tab}: ${STEPS[step].title}`;

function Diagram({ step }: { step: number }) {
  const fine = step >= 1;
  const attention = step >= 2;
  const rows = [
    { y: ROWS.p5, cells: "32 px cells", grid: "20 × 20, whole scene", head: "Large objects" },
    { y: ROWS.p4, cells: "16 px cells", grid: "40 × 40", head: "Medium objects" },
    { y: ROWS.p3, cells: "8 px cells", grid: "80 × 80", head: "Small objects" },
  ];
  return (
    <svg viewBox="0 0 1000 384" className="hidden h-auto w-full lg:block" role="img" aria-label={describe(step)}>
      {/* Input and first layer */}
      <path d={`M110 ${ROWS.p3} H150`} {...wire} />
      <Box x={2} y={ROWS.p3} w={108} title="Photo" sub="640 × 640" />
      <path d={`M296 ${ROWS.p3} H330`} {...wire} />
      <Box x={150} y={ROWS.p3} w={146} title="First layer" sub={fine ? "reads every pixel" : "skips every 2nd pixel"} strong={fine} />

      {/* Pretrained path */}
      <path d={`M404 ${ROWS.p3 - 30} V${ROWS.p4 + 30} M404 ${ROWS.p4 - 30} V${ROWS.p5 + 30}`} {...wire} />
      {rows.map((r) => (
        <g key={r.cells}>
          <path d={`M478 ${r.y} H770`} {...wire} />
          <Box x={330} y={r.y} w={148} title={r.cells} sub={r.grid} />
          <Box x={770} y={r.y} w={228} title={r.head} sub={`predicted on ${r.cells}`} />
        </g>
      ))}

      {/* Coarse-to-fine pass */}
      <path d={`M648 ${ROWS.p5} V${ROWS.p3}`} {...wire} />

      {/* Fine path */}
      <g style={fade(!fine)}>
        <Box x={330} y={ROWS.p2} w={148} title="4 px cells" sub="not used by stock" ghost />
      </g>
      <g style={fade(fine)}>
        <path d={`M223 ${ROWS.p3 + 30} V${ROWS.p2 - 14} Q223 ${ROWS.p2} 237 ${ROWS.p2} H330 M478 ${ROWS.p2} H770`} fill="none" stroke={ACCENT} strokeWidth={2} />
        <path d={`M648 ${ROWS.p3} V${ROWS.p2}`} {...wire} />
        <Box x={330} y={ROWS.p2} w={148} title="4 px cells" sub="160 × 160" strong />
        <Box x={770} y={ROWS.p2} w={228} title="Tiny objects" sub="up to 64 px, on 4 px cells" strong />
        <circle cx={648} cy={ROWS.p2} r={7} fill="#fff" stroke={ACCENT} strokeWidth={2} />
      </g>

      <Ask y={ROWS.p4} on={step === 3} bend={530} />
      <Ask y={ROWS.p3} on={attention} bend={545} />
      <Ask y={ROWS.p2} on={attention} bend={520} />
      {[ROWS.p4, ROWS.p3].map((y) => (
        <circle key={y} cx={648} cy={y} r={7} fill="#fff" stroke="#111" strokeOpacity={0.35} strokeWidth={2} />
      ))}
    </svg>
  );
}

const DOWN = { p2: 132, p3: 216, p4: 300, p5: 384 };

/** The same network for narrow screens, read from top to bottom. */
function TallDiagram({ step }: { step: number }) {
  const fine = step >= 1;
  const rows = [
    { y: DOWN.p3, cells: "8 px cells", grid: "80 × 80", head: "Small objects" },
    { y: DOWN.p4, cells: "16 px cells", grid: "40 × 40", head: "Medium objects" },
    { y: DOWN.p5, cells: "32 px cells", grid: "whole scene", head: "Large objects" },
  ];
  const asks = [
    { on: step >= 2, d: `M136 ${DOWN.p5 - 14} C 160 ${DOWN.p5 - 40}, 138 ${DOWN.p2 + 70}, 179 ${DOWN.p2 + 8}` },
    { on: step >= 2, d: `M136 ${DOWN.p5 - 9} C 172 ${DOWN.p5 - 36}, 152 ${DOWN.p3 + 56}, 180 ${DOWN.p3 + 8}` },
    { on: step === 3, d: `M136 ${DOWN.p5 - 4} C 172 ${DOWN.p5 - 14}, 168 ${DOWN.p4 + 34}, 181 ${DOWN.p4 + 8}` },
  ];
  return (
    <svg viewBox="0 0 332 416" className="mx-auto block h-auto w-full max-w-[400px] lg:hidden" role="img" aria-label={describe(step)}>
      {/* Input and first layer */}
      <path d="M88 32 H112" {...wire} />
      <Box x={1} y={32} w={87} title="Photo" sub="640 × 640" compact />
      <path d={`M128 62 V71 Q128 81 118 81 H18 Q8 81 8 91 V${DOWN.p3 - 10} Q8 ${DOWN.p3} 18 ${DOWN.p3} H24`} {...wire} />
      <Box x={112} y={32} w={150} title="First layer" sub={fine ? "reads every pixel" : "skips every 2nd pixel"} strong={fine} compact />

      {/* Pretrained path and the coarse-to-fine pass */}
      <path d={`M80 ${DOWN.p3 + 30} V${DOWN.p4 - 30} M80 ${DOWN.p4 + 30} V${DOWN.p5 - 30} M184 ${DOWN.p5} V${DOWN.p3}`} {...wire} />
      {rows.map((r) => (
        <g key={r.cells}>
          <path d={`M136 ${r.y} H210`} {...wire} />
          <Box x={24} y={r.y} w={112} title={r.cells} sub={r.grid} compact />
          <Box x={210} y={r.y} w={121} title={r.head} sub={`on ${r.cells}`} compact />
        </g>
      ))}

      {/* Fine path */}
      <g style={fade(!fine)}>
        <Box x={24} y={DOWN.p2} w={112} title="4 px cells" sub="not used" ghost compact />
      </g>
      <g style={fade(fine)}>
        <path d={`M184 ${DOWN.p3} V${DOWN.p2}`} {...wire} />
        <path d={`M128 62 V${DOWN.p2 - 20} M136 ${DOWN.p2} H210`} fill="none" stroke={ACCENT} strokeWidth={2} />
        <Box x={24} y={DOWN.p2} w={112} title="4 px cells" sub="160 × 160" strong compact />
        <Box x={210} y={DOWN.p2} w={121} title="Tiny objects" sub="up to 64 px" strong compact />
      </g>

      {asks.map((a) => (
        <path key={a.d} d={a.d} style={fade(a.on)} fill="none" stroke={ACCENT} strokeWidth={2} strokeDasharray="5 4" className="[animation:mt-dash_1.2s_linear_infinite]" />
      ))}
      {[DOWN.p4, DOWN.p3].map((y) => (
        <circle key={y} cx={184} cy={y} r={6} fill="#fff" stroke="#111" strokeOpacity={0.35} strokeWidth={2} />
      ))}
      <circle cx={184} cy={DOWN.p2} r={6} fill="#fff" stroke={ACCENT} strokeWidth={2} style={fade(fine)} />
    </svg>
  );
}

/** One score on a fixed scale, with a tick where the stock model stands. */
function Gauge({ label, value, stock, min, max }: { label: string; value: number; stock: number; min: number; max: number }) {
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  const delta = value - stock;
  return (
    <div>
      <p className="text-sm text-[#55554F]">{label}</p>
      <p className="mt-1 flex items-baseline gap-3">
        <span className="text-4xl font-semibold tracking-[-0.04em] md:text-5xl">{value.toFixed(1)}</span>
        <span className="text-sm font-medium text-[#55554F]">{delta === 0 ? "the starting point" : `${delta > 0 ? "▲" : "▼"} ${signed(delta)} vs stock`}</span>
      </p>
      <div className="relative mt-4 h-3" aria-hidden>
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#ECEAE4]" />
        <span className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-[#111]" style={{ left: `${at(stock)}%` }} />
        <motion.span className="absolute inset-0" initial={false} animate={{ x: `${at(value)}%` }} transition={{ type: "spring", stiffness: 170, damping: 22 }}>
          <span className="absolute -left-2 top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.3)]" style={{ background: ACCENT }} />
        </motion.span>
      </div>
      <p className="mt-1.5 flex justify-between text-xs tabular-nums text-[#8A8A85]" aria-hidden>
        <span>{min}</span>
        <span>{max}</span>
      </p>
    </div>
  );
}

export default function Design() {
  const [step, setStep] = useState(0);
  const { run, title, text, final } = STEPS[step];

  return (
    <section id="design" className="px-4 pt-24 md:px-8 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="02" label="The design" accent={ACCENT} aside="Build the model up one part at a time. The scores under it are the measured results of each version.">
          Keep the detail, <span className={serif}>keep the context.</span>
        </SectionHeading>

        <div className="mt-12 rounded-[1.75rem] border border-black/[0.07] bg-white">
          <div role="group" aria-label="Version of the model" className="grid grid-cols-2 gap-1 border-b border-black/[0.06] p-3 md:flex md:p-4">
            {STEPS.map((s, i) => (
              <button
                key={s.tab}
                type="button"
                aria-pressed={i === step}
                onClick={() => setStep(i)}
                className={`press relative flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium md:px-4 ${i === step ? "text-white" : "text-[#55554F] hover:text-[#111]"}`}
              >
                {i === step && <motion.span layoutId="ds-csa-step" className="absolute inset-0 rounded-xl bg-[#111]" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative">
                  {i > 0 && <span className="mr-1 opacity-60">+</span>}
                  {s.tab}
                </span>
                {s.final && <span className={`relative rounded-full px-2 py-0.5 text-[11px] ${i === step ? "bg-white/20" : "bg-[#F3F2EE]"}`}>Final</span>}
              </button>
            ))}
          </div>

          <div className="px-4 py-8 md:px-8">
            <Diagram step={step} />
            <TallDiagram step={step} />
          </div>

          <div className="grid gap-8 border-t border-black/[0.06] p-5 md:p-8 lg:grid-cols-[1.25fr_1fr_1fr] lg:gap-12">
            <div className="lg:min-h-[13.5rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }} transition={{ duration: 0.3, ease: EASE }}>
                  <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#55554F]">{text}</p>
                  <p className="mt-4 text-[13px] text-[#8A8A85]">
                    {run.params.toFixed(2)}M parameters · {Math.round(run.fps)} FPS{final && " · the model we released"}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <Gauge label="Accuracy on small objects" value={run.small} stock={STOCK.small} min={28} max={38} />
            <Gauge label="Accuracy on large objects" value={run.large} stock={STOCK.large} min={56} max={64} />
          </div>
        </div>
        <p className="mt-4 text-[13px] text-[#8A8A85]">Accuracy is COCO average precision (AP, 0 to 100) on 342 test photos, without NMS. The black tick marks the stock model. Small means under 32 × 32 px, large means over 96 × 96 px.</p>
      </div>
    </section>
  );
}
