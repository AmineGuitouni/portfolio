"use client";

import { motion } from "motion/react";
import { CountUp } from "@/components/home/demo-tiles";
import { EASE, Eyebrow, SectionHeading, serif } from "@/components/home/shared";
import Closing from "../closing";
import { ACCENT, PARTNER, REPO } from "./data";

const NUMBERS = [
  { value: 15, label: "models trained and tested over three rounds" },
  { value: 2272, label: "street and drone photos" },
  { value: 59, label: "more small objects found, out of 971" },
];

const LIMITS = [
  { title: "One seed on the test set", text: "The test scores come from a single training run per model. On the validation photos, a second seed showed a similar gain: +2.6 and +3.1 points." },
  { title: "A third seed cut short", text: "The third run hit a 12-hour session limit at epoch 41 of 80. Finishing all three on the test set is the next step." },
  { title: "Fast on a big GPU", text: "62 FPS is on an A100. The model does almost four times the compute of the stock one, so a phone or a drone board still has to be measured." },
];

const LINKS = [
  { label: "Code and training settings", href: REPO },
  { label: "Notebook that reruns it all", href: `${REPO}/blob/main/notebooks/YOLO26n_DS_CSA_Urban_Litter.ipynb` },
  { label: "Raw results for every model", href: `${REPO}/tree/main/results` },
];

const STACK = ["PyTorch", "Ultralytics", "Python", "pycocotools", "TACO", "UAVVaste"];

export default function Outro() {
  return (
    <>
      <section id="limits" className="px-4 pt-24 md:px-8 md:pt-36">
        <div className="mx-auto max-w-6xl">
          <SectionHeading index="04" label="The limits" accent={ACCENT} aside="A good result is only as strong as the way it was tested, so here is where this one stands.">
            What we <span className={serif}>can’t claim yet.</span>
          </SectionHeading>

          <dl className="mt-12 grid gap-px overflow-hidden rounded-[1.75rem] border border-black/[0.07] bg-black/[0.07] sm:grid-cols-3">
            {NUMBERS.map((n, i) => (
              <motion.div key={n.label} className="bg-white p-6 md:p-8" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}>
                <dt className="sr-only">{n.label}</dt>
                <dd className="text-5xl font-semibold tracking-[-0.05em] md:text-6xl">
                  <CountUp to={n.value} />
                </dd>
                <dd className="mt-2 text-sm text-[#55554F]">{n.label}</dd>
              </motion.div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <ul className="space-y-6 rounded-[1.75rem] border border-black/[0.07] bg-white p-6 md:p-8">
              {LIMITS.map((r, i) => (
                <motion.li key={r.title} className="grid gap-1 sm:grid-cols-[180px_1fr] sm:gap-6" initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}>
                  <p className="font-medium">{r.title}</p>
                  <p className="text-sm leading-relaxed text-[#55554F]">{r.text}</p>
                </motion.li>
              ))}
            </ul>
            <div className="flex flex-col rounded-[1.75rem] border border-black/[0.07] bg-white p-6 md:p-8">
              <Eyebrow>Check it yourself</Eyebrow>
              <ul className="mt-4">
                {LINKS.map((l) => (
                  <li key={l.label} className="border-b border-black/[0.06]">
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-3 text-sm font-medium">
                      {l.label}
                      <span className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {STACK.map((s) => (
                  <li key={s} className="rounded-full bg-[#F3F2EE] px-2.5 py-1 text-[12px] text-[#55554F]">{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 text-center text-[13px] text-[#6B6B65]">
            Research by Amine Guitouni and{" "}
            <a href={PARTNER.href} target="_blank" rel="noopener noreferrer" className="underline decoration-black/20 underline-offset-4 hover:decoration-[#111]">
              {PARTNER.name}
            </a>
            . Built on Ultralytics YOLO26.
          </p>
        </div>
      </section>

      <Closing slug="yolo26n-ds-csa" accent={ACCENT} pitch="Need a model" />
    </>
  );
}
