"use client";

import { useState } from "react";
import Image from "next/image";
import { ACCENT } from "./data";
import { PAVING, PHOTO_H, PHOTO_W, PhotoCredit } from "./photos";

const PAD = 4;

/** A whole test photo to search by eye, then with the dataset's labels switched on. */
export default function Spot() {
  const [shown, setShown] = useState(false);

  return (
    <section aria-labelledby="spot-title" className="px-4 md:px-8">
      <figure className="mx-auto max-w-6xl rounded-[1.75rem] border border-black/[0.07] bg-white p-3 md:p-4">
        <div className="relative overflow-hidden rounded-2xl bg-[#85807C]" style={{ aspectRatio: `${PHOTO_W} / ${PHOTO_H}` }}>
          <Image src={PAVING.src} alt="Grey paving seen from a drone, with a few scattered bottles, bags and scraps that are hard to make out" fill sizes="(min-width: 1184px) 1120px, 100vw" className="object-cover" />
          {PAVING.labels.map(([x, y, w, h], i) => (
            <span
              key={i}
              aria-hidden
              className="absolute rounded-[3px] border-[1.5px] bg-[#D91E63]/10 shadow-[0_0_0_1px_rgba(255,255,255,0.85)] transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none md:border-2"
              style={{
                borderColor: ACCENT,
                left: `${((x - PAD) / PHOTO_W) * 100}%`,
                top: `${((y - PAD) / PHOTO_H) * 100}%`,
                width: `${((w + PAD * 2) / PHOTO_W) * 100}%`,
                height: `${((h + PAD * 2) / PHOTO_H) * 100}%`,
                opacity: shown ? 1 : 0,
                transform: shown ? "none" : "scale(1.7)",
                transitionDelay: shown ? `${i * 35}ms` : "0ms",
              }}
            />
          ))}
        </div>
        <figcaption className="flex flex-col gap-4 px-2 pb-2 pt-5 md:flex-row md:items-center md:justify-between md:px-4 md:pb-3">
          <div>
            <h2 id="spot-title" className="text-xl font-semibold tracking-tight md:text-2xl">
              There are 16 pieces of litter here. How many can you see?
            </h2>
            <p className="mt-1 text-[13px] text-[#6B6B65]">
              One of our 342 test photos. <PhotoCredit />
            </p>
          </div>
          <button type="button" aria-pressed={shown} onClick={() => setShown((s) => !s)} className="press shrink-0 self-start rounded-full bg-[#111] px-5 py-3 text-sm font-medium text-white md:self-auto">
            {shown ? "Hide them" : "Show all 16"}
          </button>
        </figcaption>
      </figure>
    </section>
  );
}
