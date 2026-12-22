"use client";

import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import Lenis from "lenis";

/**
 * Marks sections (and anything with data-sleep) that are off screen, so globals.css can pause their
 * loops. SVG <animate> loops ignore CSS and repaint the page every frame, so they are paused here.
 */
function useSleepOffScreen() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.target.toggleAttribute("data-asleep", !entry.isIntersecting));
        entries.forEach((entry) =>
          entry.target.querySelectorAll("svg").forEach((svg) => (svg.closest("[data-asleep]") ? svg.pauseAnimations() : svg.unpauseAnimations())),
        );
      },
      { rootMargin: "10% 0px" },
    );
    document.querySelectorAll("section, [data-sleep]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/**
 * Inertia scrolling for the page. For visitors who prefer reduced motion it is switched off,
 * and Motion drops its movement animations (fades stay) through the config below.
 */
export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useSleepOffScreen();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    // Lenis only needs frames while it is gliding, so the loop stops with it and an idle page
    // costs nothing. On waking, its clock is set one frame back or it would count the whole nap.
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = lenis.isScrolling === "smooth" ? requestAnimationFrame(raf) : 0;
    };
    const wake = () => {
      if (frame) return;
      frame = requestAnimationFrame((time) => {
        lenis.time = time - 1000 / 60;
        raf(time);
      });
    };
    lenis.on("virtual-scroll", wake);

    // Route in-page anchor clicks through Lenis so jumps stay smooth.
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor) return;
      const target = document.querySelector(anchor.getAttribute("href")!);
      if (!target) return;
      e.preventDefault();
      // Aim at the page position measured right now, not at the element: Lenis would add the
      // element's offset to its own idea of the scroll position, which can be a frame stale.
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      lenis.scrollTo(Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin));
      wake();
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
