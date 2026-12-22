"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionTemplate, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { LuArrowUpRight, LuExpand, LuX } from "react-icons/lu";
import { EASE, SectionHeading, serif } from "./shared";
import { certifications, type Certification } from "@/data/portfolio";

/* ───────────────────────── honeycomb geometry ───────────────────────── */

// Pointy-top hexagons, the shape most certification badges already come in. Units are SVG user
// units; everything placed over the drawing is converted to percentages of its box.
const HEX_W = 100;
const HEX_H = (HEX_W * 2) / Math.sqrt(3);
const PITCH = HEX_W + 7;
const BADGE = HEX_W * 1.212; // badge artwork is square, and its hexagon is 82.5% of that width
const REST = 0.94; // scale of a badge that isn't selected, so ribbons wider than the hexagon stay clear of each other

type Cell = { q: number; r: number; x: number; y: number };

const STEPS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

/** Cells of a honeycomb from the centre outwards, ring by ring. */
function spiral(rings: number): Cell[] {
  const cells = [[0, 0]];
  for (let ring = 1; ring <= rings; ring++) {
    let [q, r] = [0, -ring];
    for (const [dq, dr] of STEPS) {
      for (let i = 0; i < ring; i++) {
        cells.push([q, r]);
        q += dq;
        r += dr;
      }
    }
  }
  return cells.map(([q, r]) => ({ q, r, x: PITCH * (q + r / 2), y: PITCH * (Math.sqrt(3) / 2) * r }));
}

const distance = (a: Cell, b: Cell) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;

/** A hexagon with rounded corners, centred on the origin. */
const HEX_PATH = (() => {
  const corners = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    return [(HEX_H / 2) * Math.cos(angle), (HEX_H / 2) * Math.sin(angle)];
  });
  const toward = (a: number[], b: number[], t: number) => a.map((v, k) => (v + (b[k] - v) * t).toFixed(2)).join(" ");
  return corners
    .map((corner, i) => {
      const before = corners[(i + 5) % 6];
      const after = corners[(i + 1) % 6];
      return `${i ? "L" : "M"}${toward(corner, before, 0.1)}Q${toward(corner, corner, 0)} ${toward(corner, after, 0.1)}`;
    })
    .join("") + "Z";
})();

// One ring holds seven certificates; the comb grows by a ring whenever it is full, always
// keeping at least one free cell. One more ring, faded out at the edges, is only scenery.
const RINGS = (() => {
  let rings = 1;
  while (1 + 3 * rings * (rings + 1) <= certifications.length) rings++;
  return rings;
})();
const SLOTS = 1 + 3 * RINGS * (RINGS + 1);
const CELLS = spiral(RINGS + 1);
const VIEW_W = PITCH * (2 * RINGS + 1) + PITCH * 0.7;
const VIEW_H = VIEW_W * 0.95;

const pad = (n: number) => String(n).padStart(2, "0");

/* ───────────────────────── badge ───────────────────────── */

function Badge({
  cert,
  cell,
  selected,
  docked,
  px,
  py,
  onPress,
}: {
  cert: Certification;
  cell: Cell;
  selected: boolean;
  docked: boolean;
  px: MotionValue<number>;
  py: MotionValue<number>;
  onPress: () => void;
}) {
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-16, 16]), { stiffness: 90, damping: 16 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [14, -14]), { stiffness: 90, damping: 16 });
  // A band of light, clipped to the artwork. It waits outside the badge and slides in over the
  // raised edge as it tilts, stopping short of the middle so the text stays readable.
  const sheenX = useTransform(rotateY, (v) => (v < 0 ? 130 : -30) + v * 3.4);
  const sheen = useMotionTemplate`linear-gradient(115deg, transparent ${useTransform(sheenX, (v) => v - 22)}%, rgba(255,255,255,0.5) ${sheenX}%, transparent ${useTransform(sheenX, (v) => v + 22)}%)`;

  return (
    <div
      className="absolute aspect-square [perspective:900px]"
      style={{
        width: `${(BADGE / VIEW_W) * 100}%`,
        left: `${((cell.x - BADGE / 2 + VIEW_W / 2) / VIEW_W) * 100}%`,
        top: `${((cell.y - BADGE / 2 + VIEW_H / 2) / VIEW_H) * 100}%`,
        zIndex: selected ? 2 : 1,
      }}
    >
      <motion.button
        type="button"
        onClick={onPress}
        aria-label={selected ? `Open the ${cert.issuer} ${cert.title} certificate` : `Show ${cert.issuer} ${cert.title}`}
        className="block size-full rounded-[28%]"
        initial={{ opacity: 0, y: -70, scale: 1.75, rotate: -12 }}
        animate={docked ? { opacity: 1, y: 0, scale: selected ? 1.24 : REST, rotate: 0 } : undefined}
        whileTap={{ scale: selected ? 1.19 : REST - 0.04 }}
        transition={{ type: "spring", duration: 0.7, bounce: 0.22, opacity: { duration: 0.25, ease: EASE } }}
      >
        <motion.span className="relative block size-full" style={selected ? { rotateX, rotateY } : undefined}>
          <Image
            src={cert.badge}
            alt=""
            fill
            sizes="(min-width: 1024px) 260px, 46vw"
            className={`object-contain transition-[filter] duration-500 ${selected ? "[filter:drop-shadow(0_18px_22px_rgba(0,0,0,0.28))]" : "[filter:drop-shadow(0_4px_6px_rgba(0,0,0,0.12))]"}`}
          />
          {/* Not before it docks: a mask image, unlike the badge itself, would load with the page. */}
          {selected && docked && (
            <motion.span
              aria-hidden
              className="absolute inset-0"
              style={{ backgroundImage: sheen, maskImage: `url(${cert.badge})`, maskSize: "contain", WebkitMaskImage: `url(${cert.badge})`, WebkitMaskSize: "contain" }}
            />
          )}
        </motion.span>
      </motion.button>
    </div>
  );
}

/* ───────────────────────── honeycomb ───────────────────────── */

function Comb({ active, onSelect, onOpen }: { active: number; onSelect: (index: number) => void; onOpen: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const docked = useInView(stage, { once: true, amount: 0.45 });
  // Each ripple is a fresh set of elements, so its CSS animation starts from the beginning.
  const [ripple, setRipple] = useState(0);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const { accent } = certifications[active];

  // The first ripple leaves as the badge lands.
  useEffect(() => {
    if (!docked) return;
    const id = setTimeout(() => setRipple(1), 330);
    return () => clearTimeout(id);
  }, [docked]);

  return (
    <div
      ref={stage}
      className="relative mx-auto w-full max-w-[600px]"
      style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width - 0.5);
        py.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
    >
      <svg
        aria-hidden
        viewBox={`${-VIEW_W / 2} ${-VIEW_H / 2} ${VIEW_W} ${VIEW_H}`}
        className="absolute inset-0 size-full [mask-image:radial-gradient(closest-side,black_80%,transparent)]"
      >
        {CELLS.map((cell, i) => {
          const isNext = i === certifications.length;
          const isSlot = i < SLOTS;
          return (
            <g key={`${cell.q},${cell.r}`} transform={`translate(${cell.x} ${cell.y})`}>
              {/* Lights up at once under the cursor and cools down slowly, so the cursor leaves a trail. */}
              <path
                d={HEX_PATH}
                className={`transition-[fill] duration-1000 ease-out hover:fill-[#FFDCCF] hover:duration-0 ${isSlot ? "fill-white" : "fill-transparent"}`}
                stroke={isNext ? "#FF6A3D" : "rgba(17,17,17,0.13)"}
                strokeWidth={isNext ? 1.1 : 0.8}
                strokeDasharray={isNext ? "4 3.5" : undefined}
              />
              {isNext ? (
                <text textAnchor="middle" y={3} className="pointer-events-none fill-[#C8431B] text-[11px] font-medium">
                  Up next
                </text>
              ) : (
                isSlot && (
                  <text textAnchor="middle" y={2.8} className="pointer-events-none fill-[#B9B5AA] font-mono text-[9px]">
                    {pad(i + 1)}
                  </text>
                )
              )}
            </g>
          );
        })}
        {ripple > 0 && (
          <g key={ripple} className="pointer-events-none">
            {CELLS.map((cell) => {
              const d = distance(cell, CELLS[active]);
              return (
                <path
                  key={`${cell.q},${cell.r}`}
                  d={HEX_PATH}
                  transform={`translate(${cell.x} ${cell.y})`}
                  fill={accent}
                  opacity={0}
                  style={{ "--peak": 0.5 / (d + 0.6), animation: `cert-ripple 900ms ease-out ${d * 130}ms both` } as React.CSSProperties}
                />
              );
            })}
          </g>
        )}
      </svg>

      {certifications.map((cert, i) => (
        <Badge
          key={cert.id}
          cert={cert}
          cell={CELLS[i]}
          selected={i === active}
          docked={docked}
          px={px}
          py={py}
          onPress={() => {
            setRipple((n) => n + 1);
            if (i === active) onOpen();
            else onSelect(i);
          }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── details ───────────────────────── */

const DAY = 86_400_000;
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** From issue to expiry, with a marker at today. Today is only known in the browser, so it appears after mounting. */
function Validity({ cert }: { cert: Certification }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setNow(Date.now()), 0);
    return () => clearTimeout(id);
  }, []);

  const from = Date.parse(cert.issued);
  if (!cert.expires) return <p className="text-sm text-[#55554F]">Issued {date.format(from)} · does not expire</p>;

  const to = Date.parse(cert.expires);
  const used = now === null ? 0 : Math.min(1, Math.max(0, (now - from) / (to - from)));
  const days = now === null ? null : Math.ceil((to - now) / DAY);
  const left = days === null ? " " : days <= 0 ? "Expired" : days > 60 ? `Valid for ${Math.round(days / 30.44)} more months` : `Valid for ${days} more ${days === 1 ? "day" : "days"}`;

  return (
    <div>
      <p className="text-sm font-medium" style={{ color: days !== null && days <= 0 ? "#B42318" : cert.ink }}>
        {left}
      </p>
      <div className="relative mt-3 h-1.5 rounded-full" style={{ background: `${cert.accent}33` }}>
        <motion.div
          className="absolute inset-0 origin-right rounded-full"
          style={{ background: cert.accent }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 - used }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: EASE, delay: 0.2 }}
        />
      </div>
      <dl className="mt-2.5 flex justify-between text-xs text-[#6F6F69]">
        <div>
          <dt className="inline">Issued </dt>
          <dd className="inline font-medium text-[#111]">{date.format(from)}</dd>
        </div>
        <div>
          <dt className="inline">Valid through </dt>
          <dd className="inline font-medium text-[#111]">{date.format(to)}</dd>
        </div>
      </dl>
    </div>
  );
}

function VerifyLink({ cert, className = "" }: { cert: Certification; className?: string }) {
  return (
    <a
      href={cert.verifyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#111] px-4 py-2.5 text-sm font-medium text-white press hover:scale-[1.03] ${className}`}
    >
      Verify with {cert.issuer} <LuArrowUpRight className="size-4" />
    </a>
  );
}

function Details({ cert, onOpen }: { cert: Certification; onOpen: () => void }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-black/[0.06] bg-white shadow-[0_30px_60px_-44px_rgba(0,0,0,0.35)]">
      {/* The certificate itself, resting on the card and lifting towards the cursor */}
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open the ${cert.issuer} ${cert.title} certificate`}
        className="group relative block h-44 w-full overflow-hidden sm:h-56"
        style={{ background: `color-mix(in srgb, ${cert.accent} 16%, #F3F2EE)` }}
      >
        <span className="absolute left-1/2 top-7 block w-[78%] -translate-x-1/2 -rotate-2 overflow-hidden rounded-lg bg-white shadow-[0_18px_40px_-16px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-2.5 group-hover:rotate-0">
          <Image src={cert.certificate.src} width={cert.certificate.width} height={cert.certificate.height} sizes="(min-width: 1024px) 380px, 78vw" alt="" className="block h-auto w-full" />
        </span>
        <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur">
          <LuExpand className="size-3.5" /> View certificate
        </span>
      </button>

      <div className="p-6 md:p-7">
        <p className="text-sm font-medium" style={{ color: cert.ink }}>
          {cert.issuer} {cert.level}
        </p>
        <h3 className="mt-1.5 text-balance text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">{cert.title}</h3>
        <div className="mt-6">
          <Validity cert={cert} />
        </div>
        <VerifyLink cert={cert} className="mt-6" />
      </div>
    </div>
  );
}

/** The full certificate over the page. A native dialog, so focus and Escape are handled by the browser. */
function Certificate({ cert, onClose }: { cert: Certification; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // A layout effect, so that on the way out close() runs while the dialog is still in the page:
  // that is what hands focus back to the button that opened it.
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    // Keep the page still behind the dialog, for native scrolling and for Lenis alike.
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = overflow;
      el.close();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      data-lenis-prevent
      aria-label={`${cert.issuer} ${cert.level}: ${cert.title}`}
      className="m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-transparent"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <motion.div
        className="flex size-full flex-col items-center justify-center gap-4 bg-[#111]/75 p-4 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: EASE }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          className="overflow-hidden rounded-xl bg-white shadow-2xl"
          // As large as fits: the column, the window's height, or 1040px
          style={{ width: `min(100%, 1040px, calc(80dvh * ${cert.certificate.width / cert.certificate.height}))` }}
          initial={{ scale: 0.95, y: 16 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.97, y: 8 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <Image
            src={cert.certificate.src}
            width={cert.certificate.width}
            height={cert.certificate.height}
            sizes="(min-width: 1100px) 1040px, 95vw"
            alt={`${cert.issuer} ${cert.level} certificate, ${cert.title}, issued ${date.format(Date.parse(cert.issued))}`}
            className="block h-auto w-full"
          />
        </motion.div>
        <div className="flex flex-wrap justify-center gap-2">
          <VerifyLink cert={cert} className="ring-1 ring-white/25" />
          <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#111] press hover:scale-[1.03]">
            <LuX className="size-4" /> Close
          </button>
        </div>
      </motion.div>
    </dialog>
  );
}

/* ───────────────────────── section ───────────────────────── */

export default function Certifications() {
  const [active, setActive] = useState(certifications.length - 1);
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const cert = certifications[active];

  return (
    <section id="certifications" className="scroll-mt-24 border-t border-black/5 px-4 py-24 md:px-8">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="04" label="Certifications" aside="Each one links to the issuer’s own record, so you can check it yourself. The empty cells are for the ones on the way.">
          Certified, <span className={`${serif} whitespace-nowrap`}>and counting.</span>
        </SectionHeading>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
          <Comb active={active} onSelect={setActive} onOpen={show} />
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={cert.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2, ease: EASE }}>
                <Details cert={cert} onOpen={show} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
      <AnimatePresence>{open && <Certificate key={cert.id} cert={cert} onClose={() => setOpen(false)} />}</AnimatePresence>
    </section>
  );
}
