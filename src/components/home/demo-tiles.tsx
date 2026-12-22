"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { EASE } from "./shared";

/** Whether a demo is on screen, so its timers can stop while nobody is looking. */
function useLive() {
  const ref = useRef<HTMLDivElement>(null);
  return { ref, live: useInView(ref, { margin: "10% 0px" }) };
}

/* ───────────────────────── megashop: realtime pipeline ───────────────────────── */

const CHAT = [
  { me: false, text: "Hi! Has order #4821 shipped?" },
  { me: true, text: "Yes — it left the warehouse this morning 📦" },
  { me: false, text: "Can I add a logo print?" },
  { me: true, text: "Sure, upload the artwork and I’ll attach it." },
];

export function RealtimeTile() {
  const { ref, live } = useLive();
  const [count, setCount] = useState(1);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (!live) return;
    let reply: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      setTyping(true);
      reply = setTimeout(() => {
        setTyping(false);
        setCount((c) => (c >= CHAT.length ? 1 : c + 1));
      }, 900);
    }, 2600);
    return () => {
      clearInterval(id);
      clearTimeout(reply);
      setTyping(false);
    };
  }, [live]);

  const nodes = ["Shop", "Postgres", "Rust · Axum", "Browser"];
  return (
    <div ref={ref} className="flex h-full flex-col gap-4">
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#CFCBC2_0_6px,transparent_6px_12px)]" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="absolute left-[6%] top-1/2 h-0 w-[88%]" style={{ animation: `loop-across 1.8s ease-in-out ${i * 0.6}s infinite` }}>
            <span className="absolute -top-1 left-0 size-2 rounded-full bg-[#00B37E] shadow-[0_0_10px_#00B37E]" />
          </span>
        ))}
        {nodes.map((n) => (
          <span key={n} className="relative rounded-full border border-[#E7E5DF] bg-white px-2.5 py-1 text-[11px] font-medium shadow-sm">
            {n}
          </span>
        ))}
      </div>
      <div className="flex justify-between px-1 font-mono text-[10px] text-[#8A8A85]">
        <span>INSERT</span>
        <span>pg_notify()</span>
        <span>WebSocket fan-out</span>
      </div>
      {/* Fixed-height window: messages stack from the bottom and older ones scroll out of view,
          so new messages never change the tile's height. */}
      <div className="relative min-h-44 flex-1 overflow-hidden rounded-xl bg-[#F3F2EE] [mask-image:linear-gradient(to_bottom,transparent,black_22%)]">
        <div className="absolute inset-x-3 bottom-3 flex flex-col gap-1.5">
          <AnimatePresence initial={false} mode="popLayout">
            {CHAT.slice(0, count).slice(-3).map((m) => (
              <motion.div
                key={m.text}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className={`max-w-[80%] rounded-2xl px-3 py-1.5 text-[12px] ${m.me ? "self-end bg-[#00B37E] text-white" : "self-start bg-white"}`}
              >
                {m.text}
              </motion.div>
            ))}
          </AnimatePresence>
          <div className="h-5">
            {typing && (
              <div className="flex w-fit gap-1 rounded-full bg-white px-2.5 py-1.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-[#8A8A85]" style={{ animation: `loop-bob 0.6s ease-in-out ${i * 0.12}s infinite` }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── megatel: live supervision ───────────────────────── */

export function StreamTile() {
  const { ref, live } = useLive();
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [live]);
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  return (
    <div ref={ref} className="flex h-full flex-col gap-3">
      <div className="relative flex-1 overflow-hidden rounded-xl bg-[#14141A] p-3">
        <div className="flex items-center justify-between text-[11px] text-white/70">
          <span className="flex items-center gap-1.5 rounded bg-[#FF3B30] px-1.5 py-0.5 font-semibold text-white">
            <span className="size-1.5 rounded-full bg-white" style={{ animation: "loop-blink 1.2s ease-in-out infinite" }} /> LIVE
          </span>
          <span className="font-mono tabular-nums">{mm}:{ss} · 1080p · 84 ms</span>
        </div>
        <div className="mt-3 grid grid-cols-[1fr_2fr] gap-2">
          <div className="space-y-1.5">
            {[70, 50, 85, 40].map((w, i) => (
              <div key={i} className="h-2 rounded bg-white/10" style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="space-y-1.5 rounded bg-white/5 p-2">
            <div className="h-2 w-1/2 rounded bg-[#FF5B1F]/70" />
            <div className="h-2 w-5/6 rounded bg-white/10" />
            <div className="h-2 w-2/3 rounded bg-white/10" />
            <div className="h-6 w-full rounded bg-white/5" />
          </div>
        </div>
        <div className="absolute inset-0" style={{ animation: "loop-wander 6s ease-in-out infinite", transform: "translate(55%, 55%)" }}>
          <svg viewBox="0 0 12 12" className="size-3 drop-shadow"><path d="M1 1 L11 6 L6 7 L4 11 Z" fill="white" stroke="#111" strokeWidth="0.8" /></svg>
        </div>
      </div>
      <div className="flex h-9 items-center gap-[3px]">
        {Array.from({ length: 48 }).map((_, i) => (
          <span
            key={i}
            className="h-full w-full rounded-[2px] bg-[#FF5B1F]"
            style={{ "--a": 0.3 + ((i * 37) % 70) / 100, "--b": 0.2 + ((i * 53) % 80) / 100, animation: `loop-wave ${1.4 + (i % 5) * 0.15}s ease-in-out infinite`, transform: "scaleY(0.4)" } as React.CSSProperties}
          />
        ))}
      </div>
      <p className="font-mono text-[10px] text-[#8A8A85]">Tauri capture → H.264 + Opus → WebRTC (Pion) → HLS recording</p>
    </div>
  );
}

/* ───────────────────────── launderer: AI assistant with tool calls ───────────────────────── */

export function AssistantTile() {
  const { ref, live } = useLive();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!live) return;
    const durations = [900, 1300, 1400, 3200];
    const id = setTimeout(() => setStep((s) => (s + 1) % 4), durations[step]);
    return () => clearTimeout(id);
  }, [step, live]);

  // Every step is always rendered and only faded in, so the tile reserves its final height
  // up front instead of growing as the conversation plays out.
  const reveal = (shown: boolean) => ({ opacity: shown ? 1 : 0, y: shown ? 0 : 8 });

  return (
    <div ref={ref} className="flex h-full flex-col justify-end gap-2 text-[12px]">
      <div className="self-end rounded-2xl rounded-br-sm bg-[#111] px-3 py-2 text-white">Which stores dropped revenue this week?</div>
      <motion.div
        initial={false}
        animate={reveal(step >= 1)}
        transition={{ duration: 0.35 }}
        className="flex w-fit items-center gap-2 rounded-lg border border-[#E7E5DF] bg-white px-2.5 py-1.5 font-mono text-[11px]"
      >
        {step <= 1 ? (
          <span className="size-3 rounded-full border-2 border-[#2E6BFF] border-t-transparent" style={{ animation: "loop-spin 0.7s linear infinite" }} />
        ) : (
          <span className="text-[#00B37E]">✓</span>
        )}
        <span className="text-[#2E6BFF]">get_store_revenue</span>
        <span className="text-[#8A8A85]">({`{ range: "7d", compare: "prev" }`})</span>
      </motion.div>
      <motion.div initial={false} animate={reveal(step >= 2)} transition={{ duration: 0.35 }} className="rounded-2xl rounded-bl-sm bg-[#F3F2EE] px-3 py-2">
        <p>Two stores are down week-over-week:</p>
        <div className="mt-2 space-y-1">
          {[["Store 03 · Centre", "-18%", 82], ["Store 07 · Marina", "-9%", 91]].map(([n, d, w]) => (
            <div key={n as string} className="flex items-center gap-2">
              <span className="w-28 truncate">{n}</span>
              <span className="h-1.5 flex-1 rounded-full bg-white">
                <motion.span className="block h-full origin-left rounded-full bg-[#2E6BFF]" style={{ width: `${w}%` }} initial={false} animate={{ scaleX: step >= 2 ? 1 : 0 }} transition={{ duration: 0.8, ease: EASE }} />
              </span>
              <span className="w-10 text-right font-mono text-[#FF3B30]">{d}</span>
            </div>
          ))}
        </div>
        <motion.p initial={false} animate={{ opacity: step >= 3 ? 1 : 0 }} transition={{ duration: 0.35 }} className="mt-2 text-[#55554F]">
          Store 03 had 2 machines offline since Tuesday.
        </motion.p>
      </motion.div>
      {/* Composer, so the conversation reads as a chat window and sits on the tile's floor. */}
      <div aria-hidden className="mt-2 flex items-center gap-2 rounded-xl border border-[#E7E5DF] bg-[#FAFAF7] py-1.5 pl-3 pr-1.5 text-[#A5A5A0]">
        <span className="flex-1">Ask about your stores…</span>
        <span className="flex size-6 items-center justify-center rounded-lg bg-[#2E6BFF] text-white">↑</span>
      </div>
    </div>
  );
}

/* ───────────────────────── launderer: machine wall ───────────────────────── */

type MachineState = "free" | "wash" | "dry" | "done";
const STATE_STYLE: Record<MachineState, string> = { free: "#D9D6CC", wash: "#2E6BFF", dry: "#FF9F1C", done: "#00B37E" };

export function MachinesTile() {
  const { ref, live } = useLive();
  const [states, setStates] = useState<MachineState[]>(["wash", "free", "dry", "done", "wash", "wash", "free", "dry", "wash"]);
  useEffect(() => {
    if (!live) return;
    const order: MachineState[] = ["free", "wash", "dry", "done"];
    const id = setInterval(() => {
      setStates((s) => {
        const next = [...s];
        const i = Math.floor(Math.random() * next.length);
        next[i] = order[(order.indexOf(next[i]) + 1) % order.length];
        return next;
      });
    }, 900);
    return () => clearInterval(id);
  }, [live]);
  return (
    <div ref={ref} className="flex h-full flex-col justify-between gap-3">
      <div className="grid grid-cols-3 gap-2">
        {states.map((s, i) => (
          <div key={i} className="flex aspect-square flex-col items-center justify-center rounded-lg border border-[#E7E5DF] bg-white">
            <div className="relative size-8 rounded-full border-2 transition-colors duration-500" style={{ borderColor: STATE_STYLE[s] }}>
              {(s === "wash" || s === "dry") && (
                <span className="absolute inset-1 rounded-full border-2 border-dashed" style={{ borderColor: STATE_STYLE[s], animation: `loop-spin ${s === "wash" ? 1 : 2}s linear infinite` }} />
              )}
              {s === "done" && <span className="absolute inset-0 flex items-center justify-center text-xs text-[#00B37E]">✓</span>}
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-[#8A8A85]">
        {(Object.keys(STATE_STYLE) as MachineState[]).map((k) => (
          <span key={k} className="flex items-center gap-1"><span className="size-2 rounded-full" style={{ background: STATE_STYLE[k] }} />{k}</span>
        ))}
      </div>
    </div>
  );
}

/* ───────────────────────── count-up ───────────────────────── */

/** Counts up the first time it is seen. An invisible copy of the final number holds the width, so nothing beside it moves. */
export function CountUp({ to, suffix = "" }: { to: number; suffix?: string }) {
  const final = to.toLocaleString("en-US") + suffix;
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-US") + suffix;
      },
    });
    return () => c.stop();
  }, [inView, to, suffix]);
  return (
    <span className="inline-grid tabular-nums [&>*]:[grid-area:1/1]">
      <span className="invisible" aria-hidden>{final}</span>
      <span ref={ref} aria-hidden>0{suffix}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
