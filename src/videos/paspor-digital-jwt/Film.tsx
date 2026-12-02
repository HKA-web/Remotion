// Pembungkus tipis komposisi "Paspor Digital yang Mustahil Dipalsukan: Cara Kerja JWT" yang memanggil engine studio bersama.
import { createFilm } from "../../engine/Film";
import { World, loadKit } from "./world";
import { TOTAL, FLASH_AT, SHOTS, layersAt, dofAt } from "./story";
import { W, H } from "./format";

export const FILM_FRAMES = TOTAL;
export { W as FILM_W, H as FILM_H };
export const FilmShort = createFilm({
  W, H, TOTAL, FLASH_AT, SHOTS, layersAt, dofAt, loadKit,
  createWorld: (kit) => new World(kit),
});
