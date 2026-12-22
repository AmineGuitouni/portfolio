// Every figure here is copied from results/*.csv in github.com/OumaimaFdhila/yolo26n-ds-csa:
// the combined TACO + UAVVaste test split at 640 px, NMS-free head, seed 0. AP is COCO mAP50-95.

export const ACCENT = "#D91E63";
export const REPO = "https://github.com/OumaimaFdhila/yolo26n-ds-csa";
export const PARTNER = { name: "Oumaima Fdhila", href: "https://github.com/OumaimaFdhila" };

export type Run = { id: string; name: string; small: number; medium: number; large: number; fps: number; params: number; gflops: number };

export const STOCK: Run = { id: "stock", name: "Stock YOLO26n", small: 31.03, medium: 48.59, large: 61.52, fps: 81.4, params: 2.53, gflops: 5.9 };
export const DUAL: Run = { id: "dual", name: "Dual stem", small: 34.88, medium: 47.62, large: 58.3, fps: 70.1, params: 2.7, gflops: 16.2 };
export const FINAL: Run = { id: "final", name: "YOLO26n-DS-CSA", small: 35.5, medium: 47.35, large: 62.06, fps: 62.2, params: 2.9, gflops: 22.4 };
export const EVERYWHERE: Run = { id: "everywhere", name: "Dual stem, attention on every level", small: 35.8, medium: 45.5, large: 57.81, fps: 56.3, params: 3.01, gflops: 22.8 };

/** The eleven models whose NMS-free head worked. The four runs of round 3A are the story told in results.tsx. */
export const RUNS: Run[] = [
  STOCK,
  { id: "spd", name: "Lossless downsampling, attention, NWD loss", small: 30.41, medium: 47.15, large: 57.67, fps: 65.1, params: 2.79, gflops: 8.8 },
  { id: "p2", name: "Fourth head, in series", small: 29.16, medium: 47.74, large: 58.68, fps: 65.1, params: 2.67, gflops: 10.5 },
  { id: "p2-csa", name: "Fourth head, attention, NWD loss", small: 30.42, medium: 47.3, large: 59.82, fps: 55.1, params: 2.82, gflops: 14.0 },
  { id: "p2-par", name: "Fourth head, in parallel, attention", small: 31.37, medium: 48.37, large: 60.27, fps: 65.6, params: 2.75, gflops: 13.2 },
  { id: "hr", name: "Full-resolution stem", small: 35.65, medium: 53.21, large: 57.03, fps: 89.7, params: 2.53, gflops: 25.0 },
  { id: "hr-csa", name: "Full-resolution stem, attention", small: 36.75, medium: 52.06, large: 53.5, fps: 81.5, params: 2.64, gflops: 29.3 },
  { id: "hr-p6", name: "Full-resolution stem, extra large head, attention", small: 36.71, medium: 52.05, large: 55.06, fps: 69.5, params: 3.8, gflops: 30.3 },
  DUAL,
  EVERYWHERE,
  FINAL,
];

/** AP on small objects, by where the photo was taken. */
export const DOMAINS = [
  { name: "Street photos", set: "TACO", stock: 14.92, final: 17.0 },
  { name: "Drone photos", set: "UAVVaste", stock: 45.74, final: 51.99 },
];

export const signed = (v: number, digits = 1) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(digits)}`;
