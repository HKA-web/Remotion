// Definisi pembagian episode untuk Mode Seri Short (--episodes).
// Semua frame menggunakan nomor frame global dari story.ts (30 fps), sehingga seluruh aset 3D,
// cast, dan timeline tetap berada di satu proyek bersama tanpa duplikasi.
// Pilih titik potong (start/end) tepat pada jeda hening antar-kalimat di voice/words.json.

export type EpisodeDef = {
  id: string;       // misal: "part1", "part2"
  title?: string;   // catatan judul atau tema episode
  start: number;    // frame awal global (inklusif)
  end: number;      // frame akhir global (inklusif)
};

export const EPISODES: EpisodeDef[] = [
  // Contoh untuk mode seri:
  // { id: "part1", title: "Hook & Awal Mula", start: 0, end: 1850 },
  // { id: "part2", title: "Konflik & Cliffhanger", start: 1851, end: 3720 },
];
