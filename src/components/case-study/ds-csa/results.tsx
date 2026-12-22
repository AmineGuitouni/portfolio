"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { EASE, Glow, Reveal, SectionHeading, serif } from "@/components/home/shared";
import { ACCENT, DOMAINS, FINAL, RUNS, STOCK, signed, type Run } from "./data";

const X = { min: 28, max: 38, ticks: [28, 30, 32, 34, 36, 38] };
const Y = { min: 52, max: 64, ticks: [52, 55, 58, 61, 64] };
const left = (v: number) => ((v - X.min) / (X.max - X.min)) * 100;
const top = (v: number) => (1 - (v - Y.min) / (Y.max - Y.min)) * 100;

/** Every model we trained: small-object accuracy across, large-object accuracy up. */
function TradeOff() {
  const [active, setActive] = useState<Run>(FINAL);
  return (
    <figure className="flex flex-col rounded-[1.75rem] border border-black/[0.07] bg-white p-5 md:p-8">
      <figcaption>
        <h3 className="text-xl font-semibold tracking-tight">Only one model improved both</h3>
        <p className="mt-1 text-sm text-[#55554F]">Each dot is a version of the model. Up is better at large objects, right is better at small ones.</p>
      </figcaption>

      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-[#55554F]" aria-label="Legend">
        <li className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: ACCENT }} /> Final model</li>
        <li className="flex items-center gap-2"><span className="size-3 rounded-full bg-[#111]" /> Stock YOLO26n</li>
        <li className="flex items-center gap-2"><span className="size-3 rounded-full border-2 border-[#A9A59A]" /> Other versions we tried</li>
      </ul>

      <div className="mt-6 grid flex-1 grid-cols-[auto_1fr] gap-x-2">
        <div className="relative w-6 text-right text-xs tabular-nums text-[#8A8A85]" aria-hidden>
          {Y.ticks.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: `${top(t)}%` }}>{t}</span>
          ))}
        </div>
        <div className="relative min-h-[320px]">
          {Y.ticks.map((t) => (
            <span key={t} className="absolute inset-x-0 h-px bg-black/[0.06]" style={{ top: `${top(t)}%` }} />
          ))}
          {/* Better than stock at both */}
          <div className="absolute right-0 top-0 rounded-bl-lg bg-[#D91E63]/[0.07]" style={{ left: `${left(STOCK.small)}%`, height: `${top(STOCK.large)}%` }}>
            <span className="absolute left-2.5 top-1.5 text-xs font-medium text-[#55554F] md:text-[13px]">Better than stock at both</span>
          </div>
          {RUNS.map((run, i) => {
            const final = run === FINAL;
            const stock = run === STOCK;
            const on = run === active;
            return (
              <motion.button
                key={run.id}
                type="button"
                aria-label={`${run.name}: small ${run.small.toFixed(1)}, large ${run.large.toFixed(1)}`}
                onPointerEnter={() => setActive(run)}
                onFocus={() => setActive(run)}
                onClick={() => setActive(run)}
                className="absolute -ml-4 -mt-4 flex size-8 items-center justify-center rounded-full"
                style={{ left: `${left(run.small)}%`, top: `${top(run.large)}%`, zIndex: on || final ? 2 : 1 }}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.1 + i * 0.045 }}
              >
                <span
                  className={`rounded-full ring-2 ring-white transition-transform duration-200 ${final ? "size-[18px]" : "size-3"} ${on ? "scale-[1.35]" : ""}`}
                  style={final ? { background: ACCENT } : stock ? { background: "#111" } : { background: "#fff", border: `2px solid ${on ? "#55554F" : "#A9A59A"}` }}
                />
              </motion.button>
            );
          })}
          <span className="pointer-events-none absolute -translate-x-full -translate-y-1/2 text-xs font-medium" style={{ left: `calc(${left(STOCK.small)}% - 13px)`, top: `${top(STOCK.large)}%` }}>Stock</span>
          <span className="pointer-events-none absolute -translate-x-1/2 text-xs font-semibold" style={{ left: `${left(FINAL.small)}%`, top: `calc(${top(FINAL.large)}% + 16px)` }}>Final</span>
        </div>
        <span />
        <div className="relative mt-2 h-4 text-xs tabular-nums text-[#8A8A85]" aria-hidden>
          {X.ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${left(t)}%` }}>{t}</span>
          ))}
        </div>
      </div>

      <div className="mt-5 grid min-h-[4.5rem] grid-cols-[1fr_auto_auto] items-center gap-x-6 rounded-2xl bg-[#F3F2EE] px-4 py-3 text-sm" aria-live="polite">
        <p className="font-medium leading-snug">{active.name}</p>
        <p><span className="block text-xs text-[#6B6B65]">Small</span><span className="font-semibold tabular-nums">{active.small.toFixed(1)}</span></p>
        <p><span className="block text-xs text-[#6B6B65]">Large</span><span className="font-semibold tabular-nums">{active.large.toFixed(1)}</span></p>
      </div>
    </figure>
  );
}

/** Small-object accuracy, before and after, for each kind of photo. */
function Domains() {
  return (
    <figure className="rounded-[1.75rem] border border-black/[0.07] bg-white p-5 md:p-8">
      <figcaption>
        <h3 className="text-xl font-semibold tracking-tight">Drone photos gain the most</h3>
        <p className="mt-1 text-sm text-[#55554F]">Accuracy on small objects, by where the photo was taken.</p>
      </figcaption>
      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-[#55554F]" aria-label="Legend">
        <li className="flex items-center gap-2"><span className="size-3 rounded-[3px] bg-[#111]" /> Stock</li>
        <li className="flex items-center gap-2"><span className="size-3 rounded-[3px]" style={{ background: ACCENT }} /> Final</li>
      </ul>
      <div className="mt-6 space-y-6">
        {DOMAINS.map((d) => (
          <div key={d.set}>
            <p className="flex items-baseline justify-between text-sm">
              <span className="font-medium">{d.name} <span className="font-normal text-[#8A8A85]">{d.set}</span></span>
              <span className="text-[#55554F]">{signed(d.final - d.stock)}</span>
            </p>
            <div className="mt-2 space-y-0.5">
              {[{ v: d.stock, c: "#111" }, { v: d.final, c: ACCENT }].map((bar, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <div className="h-4 flex-1">
                    <motion.div
                      className="h-full origin-left rounded-r"
                      style={{ width: `${(bar.v / 60) * 100}%`, background: bar.c }}
                      initial={{ scaleX: 0.2, opacity: 0 }}
                      whileInView={{ scaleX: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: EASE, delay: i * 0.08 }}
                    />
                  </div>
                  <span className="w-9 text-right text-sm font-semibold tabular-nums">{bar.v.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}

const COSTS = [
  { label: "Speed on an A100", from: `${Math.round(STOCK.fps)}`, to: `${Math.round(FINAL.fps)} FPS` },
  { label: "Compute per photo", from: STOCK.gflops.toFixed(1), to: `${FINAL.gflops.toFixed(1)} GFLOPs` },
  { label: "Parameters", from: STOCK.params.toFixed(1), to: `${FINAL.params.toFixed(1)}M` },
  { label: "Accuracy on medium objects", from: STOCK.medium.toFixed(1), to: FINAL.medium.toFixed(1) },
];

function Costs() {
  return (
    <div className="rounded-[1.75rem] border border-black/[0.07] bg-white p-5 md:p-8">
      <h3 className="text-xl font-semibold tracking-tight">What it costs</h3>
      <dl className="mt-4">
        {COSTS.map((c) => (
          <div key={c.label} className="flex items-baseline justify-between gap-4 border-t border-black/[0.06] py-2.5 text-sm">
            <dt className="text-[#55554F]">{c.label}</dt>
            <dd className="whitespace-nowrap tabular-nums">
              <span className="text-[#6B6B65]">{c.from} →</span> <span className="font-semibold">{c.to}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const BROKEN = [
  { label: "Broken run, without NMS", value: 12.4, fill: "#FF5C93" },
  { label: "Same weights, with NMS", value: 40.2, fill: "rgba(255,255,255,0.45)" },
  { label: "Fixed and retrained, without NMS", value: 39.9, fill: "#fff" },
];

/** Round 3A: four models that looked ruined and were not. */
function BrokenRun() {
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-[#111] p-6 text-white md:p-12">
      <Glow color={ACCENT} size={320} blur={100} opacity={0.35} seconds={14} className="-right-24 -top-28" />
      <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16">
        <div>
          <h3 className="text-3xl font-semibold leading-[1.05] tracking-[-0.035em] md:text-5xl">
            <Reveal>
              The round that <span className={serif} style={{ color: "#FF5C93" }}>scored 12</span>
            </Reveal>
          </h3>
          <p className="mt-5 max-w-lg leading-relaxed text-white/70">
            Four models in a row scored about 12 where we expected 40. But with NMS, a filter that removes overlapping boxes, the same weights scored 40.2. So the models had learned to see. They were reporting each object several times.
          </p>
          <p className="mt-4 max-w-lg leading-relaxed text-white/70">
            Our custom label assigner had dropped one setting, <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[13px] text-white">topk2 = 1</code>, the one that lets each object claim a single box. We put it back, tightened the size limit for the fine level from 96 to 64 px, and trained again.
          </p>
        </div>
        <ul className="space-y-5">
          {BROKEN.map((b, i) => (
            <li key={b.label}>
              <p className="flex items-baseline justify-between text-sm">
                <span className="text-white/70">{b.label}</span>
                <span className="font-semibold tabular-nums">{b.value.toFixed(1)}</span>
              </p>
              <div className="mt-2 h-3">
                <motion.div
                  className="h-full origin-left rounded-r"
                  style={{ width: `${(b.value / 45) * 100}%`, background: b.fill }}
                  initial={{ scaleX: 0.2, opacity: 0 }}
                  whileInView={{ scaleX: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.12 }}
                />
              </div>
            </li>
          ))}
          <li className="text-xs text-white/50">Overall accuracy (mAP50-95) on the same test photos</li>
        </ul>
      </div>
    </div>
  );
}

export default function Results() {
  return (
    <section id="results" className="px-4 pt-24 md:px-8 md:pt-36">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="03" label="The results" accent={ACCENT} aside="Helping a detector see small things usually makes it worse at large ones. That trade-off was the real problem to solve.">
          Better at small, <span className={serif}>no worse at large.</span>
        </SectionHeading>

        <div className="mt-12 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
          <TradeOff />
          <div className="grid gap-4">
            <Domains />
            <Costs />
          </div>
        </div>

        <details className="group mt-4 rounded-[1.25rem] border border-black/[0.07] bg-white px-5 py-3.5 text-sm md:px-8">
          <summary className="cursor-pointer font-medium marker:text-[#8A8A85]">All eleven models as a table</summary>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[620px] tabular-nums">
              <thead>
                <tr className="text-right text-xs text-[#6B6B65]">
                  <th className="py-2 text-left font-normal">Model</th>
                  <th className="font-normal">Small</th>
                  <th className="font-normal">Medium</th>
                  <th className="font-normal">Large</th>
                  <th className="font-normal">FPS</th>
                  <th className="font-normal">Params</th>
                </tr>
              </thead>
              <tbody>
                {RUNS.map((r) => (
                  <tr key={r.id} className={`border-t border-black/[0.06] text-right ${r === FINAL ? "font-semibold" : ""}`}>
                    <td className="py-2 text-left">{r.name}</td>
                    <td>{r.small.toFixed(1)}</td>
                    <td>{r.medium.toFixed(1)}</td>
                    <td>{r.large.toFixed(1)}</td>
                    <td>{Math.round(r.fps)}</td>
                    <td>{r.params.toFixed(2)}M</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

        <div className="mt-4">
          <BrokenRun />
        </div>
      </div>
    </section>
  );
}
