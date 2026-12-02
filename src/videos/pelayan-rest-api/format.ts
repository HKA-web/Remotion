// Format frame video ini: 9:16 vertikal (Shorts / Reels / TikTok).
// Semua ukuran piksel look (garis tinta, lens blur, rim kartu, bloom) diskalakan oleh min(w, h) / 1080.
export type Format = "9:16" | "16:9";
export const FORMAT = "9:16" as Format;
export const W = FORMAT === "9:16" ? 1080 : 1920;
export const H = FORMAT === "9:16" ? 1920 : 1080;
export const ASPECT = W / H;
/** output px per design px: min(w, h) / 1080 */
export const pxScale = (w: number, h: number) => Math.min(w, h) / 1080;
