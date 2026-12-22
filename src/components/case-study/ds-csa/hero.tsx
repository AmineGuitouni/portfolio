"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { EASE, Glow, Magnetic, serif } from "@/components/home/shared";
import { ACCENT, PARTNER, REPO } from "./data";
import { PHOTO_H, PHOTO_W } from "./photos";

const link = "underline decoration-black/20 underline-offset-4 transition-colors hover:decoration-[#111]";

const META: { k: string; v: React.ReactNode }[] = [
  {
    k: "Research with",
    v: (
      <a href={PARTNER.href} target="_blank" rel="noopener noreferrer" className={link}>
        {PARTNER.name} ↗
      </a>
    ),
  },
  { k: "Released", v: "December 2026 · open source, MIT" },
  { k: "Photos", v: "TACO from the street, UAVVaste from drones" },
  { k: "Model", v: "2.9M parameters · 62 FPS on an A100" },
];

function Rise({ children, delay }: { children: React.ReactNode; delay: number }) {
  return (
    <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
      <span className="enter-rise block" style={{ "--d": `${delay}s` } as React.CSSProperties}>
        {children}
      </span>
    </span>
  );
}

/** A bottle in a test photo, one image pixel per CSS pixel, with a detection box closing in on it. */
const BOTTLE = { x: 370, y: 187, w: 13, h: 21 };

function ActualSize() {
  const corner = "absolute size-[7px] border-white";
  return (
    <figure className="flex items-center gap-5 lg:flex-col lg:items-start lg:gap-4">
      <div className="relative h-32 w-36 shrink-0 overflow-hidden rounded-2xl bg-[#85807C] lg:h-48 lg:w-[17rem]">
        <Image
          src="/work/ds-csa/paving-640.webp"
          alt="A small blue bottle lying on grey paving"
          width={PHOTO_W}
          height={PHOTO_H}
          unoptimized
          priority
          className="absolute max-w-none"
          style={{ left: `calc(50% - ${BOTTLE.x}px)`, top: `calc(50% - ${BOTTLE.y}px)` }}
        />
        <motion.span
          aria-hidden
          className="absolute left-1/2 top-1/2 drop-shadow-[0_0_1px_rgba(0,0,0,0.7)]"
          style={{ width: BOTTLE.w + 14, height: BOTTLE.h + 14, x: "-50%", y: "-50%" }}
          initial={{ scale: 3.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
        >
          <span className={`${corner} left-0 top-0 border-l-2 border-t-2`} />
          <span className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
          <span className={`${corner} bottom-0 left-0 border-b-2 border-l-2`} />
          <span className={`${corner} bottom-0 right-0 border-b-2 border-r-2`} />
        </motion.span>
      </div>
      <figcaption className="max-w-[17rem] text-sm leading-snug text-[#55554F]">
        <span className="font-medium text-[#111]">Actual size.</span> A bottle in one of our test photos, as the detector gets it. Half the objects are about this big or smaller.
      </figcaption>
    </figure>
  );
}

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden px-4 pb-12 pt-36 md:px-8 md:pb-16 md:pt-44">
      <Glow color={ACCENT} size={416} blur={110} opacity={0.12} seconds={16} className="-right-32 -top-24" />

      <div className="relative mx-auto max-w-6xl">
        <p className="enter-up flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#8A8A85]">
          <span style={{ color: ACCENT }}>Research</span>
          <span className="h-px w-8 bg-black/15" />
          Computer vision
        </p>

        <h1 className="mt-6 whitespace-nowrap text-[clamp(2.4rem,9.6vw,8.25rem)] font-semibold leading-[0.9] tracking-[-0.06em]">
          <Rise delay={0.05}>YOLO26n-DS-CSA</Rise>
        </h1>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-16">
          <div>
            <p className="max-w-3xl text-[clamp(1.6rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.035em]">
              <Rise delay={0.1}>Teaching a real-time detector</Rise>
              <Rise delay={0.16}>
                to see litter{" "}
                <span className={serif} style={{ color: ACCENT }}>
                  17 pixels wide.
                </span>
              </Rise>
            </p>
            <div className="enter-up mt-10" style={{ "--d": "0.2s" } as React.CSSProperties}>
              <p className="max-w-xl text-lg leading-relaxed text-[#55554F]">
                Bottle caps and cigarette butts fade out inside a fast detector before it ever looks for them. Oumaima Fdhila and I reworked the front of YOLO26n so that detail survives, and kept it just as good at large objects.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Magnetic strength={0.15}>
                  <a href="#problem" className="press group inline-flex items-center gap-2 rounded-full bg-[#111] py-2 pl-5 pr-2 text-sm font-medium text-white">
                    Watch one disappear
                    <span className="flex size-7 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-y-0.5">↓</span>
                  </a>
                </Magnetic>
                <a href={REPO} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#55554F] underline decoration-black/20 underline-offset-4 transition-colors hover:text-[#111] hover:decoration-[#111]">
                  Code and results on GitHub ↗
                </a>
              </div>
            </div>
          </div>
          <div className="enter-up lg:pt-2" style={{ "--d": "0.24s" } as React.CSSProperties}>
            <ActualSize />
          </div>
        </div>

        <dl className="mt-14 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-black/[0.08] pt-6 lg:grid-cols-4">
          {META.map((m, i) => (
            <div key={m.k} className="enter-up" style={{ "--d": `${0.28 + i * 0.04}s` } as React.CSSProperties}>
              <dt className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#8A8A85]">{m.k}</dt>
              <dd className="mt-1 text-sm font-medium leading-snug">{m.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
