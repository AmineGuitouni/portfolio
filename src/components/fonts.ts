import localFont from "next/font/local";

/**
 * The serif used for italic accents, shared by the homepage and the case studies. Only the italic
 * at regular weight is ever used, so the file is Fraunces cut down to that (Latin, with its optical
 * size axis kept), a seventh of the full variable family.
 */
export const fraunces = localFont({ src: "../app/fonts/FrauncesItalic.woff2", style: "italic", weight: "400", variable: "--d5-serif" });
