// Two photos from the UAVVaste test split, with the dataset's own labels: [x, y, width, height] in
// pixels of the 640 px wide image the detector is given. These are not model output.

type Label = readonly [x: number, y: number, w: number, h: number];

export const PHOTO_W = 640;
export const PHOTO_H = 284;

/** BATCH_s05_img_11210.jpg */
export const BOTTLES = {
  src: "/work/ds-csa/bottles.webp",
  labels: [
    [4.4, 213.7, 27.7, 20.2], [12.2, 137.3, 36.1, 10.1], [15, 140.5, 26.9, 22.5], [27.7, 163.3, 29.1, 20.6], [43.3, 265.9, 17.6, 13.6], [47.1, 49, 23.4, 15.4],
    [50.3, 140.8, 46.2, 28.3], [56.9, 45, 34.4, 23.4], [59.1, 199.3, 70.7, 60.4], [61.8, 23.4, 27.7, 27.7], [68.7, 139.6, 26.9, 13.1], [73.6, 163, 30.9, 24.6],
    [80.3, 59.5, 18.8, 10.5], [82, 124.6, 35.2, 15.4], [99.8, 157.7, 32.1, 22], [120.9, 151.5, 18.8, 16.8], [155.8, 254.9, 18.5, 16.2], [355.1, 55.1, 27.2, 26],
  ] as Label[],
};

/** batch_s02_img_47.jpg */
export const PAVING = {
  src: "/work/ds-csa/paving.webp",
  labels: [
    [13.6, 88.3, 9.6, 5.2], [18.5, 85.1, 3, 1.7], [22, 76.8, 8.7, 8.4], [22.9, 83.4, 4.4, 7.5], [26, 80.3, 6.5, 5.2], [37, 89.2, 9.2, 6.1], [45.9, 83.4, 6.5, 9.2], [73.6, 113.9, 9.6, 7],
    [94, 22.9, 17.6, 17.6], [212, 147.1, 9.6, 15.4], [283.5, 0, 6.5, 13.6], [332.6, 15.9, 10.1, 13.1], [363.4, 176.2, 12.7, 21.1], [556.1, 83.4, 23.7, 13.6], [628.5, 23.7, 8.7, 7.9], [633.7, 157.7, 5.6, 8.7],
  ] as Label[],
};

const link = "underline decoration-black/20 underline-offset-2 transition-colors hover:text-[#111] hover:decoration-[#111]";

/** The attribution the dataset's licence asks for. */
export function PhotoCredit() {
  return (
    <>
      Photo:{" "}
      <a href="https://zenodo.org/records/8214061" target="_blank" rel="noopener noreferrer" className={link}>
        UAVVaste
      </a>{" "}
      (Kraft et al., 2021),{" "}
      <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className={link}>
        CC BY 4.0
      </a>
      , resized and cropped.
    </>
  );
}
