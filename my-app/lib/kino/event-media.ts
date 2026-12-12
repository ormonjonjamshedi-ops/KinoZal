import type { Event } from "./types";

// Studio and distributor uploads for the built-in catalog. An ID entered by admin takes priority.
const catalogTrailers = {
  "Avengers: Endgame": "TcMBFSGVi1c",
  "Avengers: Doomsday": "irVNGjRFZGk",
  "Jurassic Park": "g24fYA3pXKI",
  "Avengers: Infinity War": "6ZfuNTqbHE8",
  "Spider-Man: No Way Home": "JfVOs4VSpmA",
  "Top Gun: Maverick": "giXco2jaZ_4",
  "The Batman": "mqqft2x_Aa4",
  "Dune: Part Two": "Way9Dexny3w",
  "Interstellar": "zSWdZVtXT7E",
  "Avatar": "5PSNL1qE6VY",
  "Despicable Me": "MSAuxfx4Z7g",
  "The Boss Baby": "lNzbT82eDAs",
  "Despicable Me 2": "TlbnGSMJQbQ",
  "Despicable Me 3": "6DBi41reeF0",
  "Despicable Me 4": "qQlr9-rF32A",
  "The Boss Baby: Family Business": "QPzy8Ckza08",
  "Minions": "P9-FCC6I7u0",
  "Minions: The Rise of Gru": "6DxjJzmYsXo",
  "Puss in Boots: The Last Wish": "xgZLXyqbYOc",
  "Inside Out 2": "LEjhY15eCx0",
} as const;

export function eventTrailer(event: Event) {
  if (event.category === "concert") return;
  if (event.trailerId && /^[A-Za-z0-9_-]{11}$/.test(event.trailerId)) return event.trailerId;
  if (Object.hasOwn(catalogTrailers, event.title)) return catalogTrailers[event.title as keyof typeof catalogTrailers];
}

const photoCredits = [
  { file: "Nigina_Amonkulova.jpg", author: "Parvizbek", license: "CC BY-SA 4.0" },
  { file: "Shabnam_Surayo.jpg", author: "", license: "CC BY 4.0" },
  { file: "Sadriddin_Najmiddin_new_2016.jpg", author: "Кароматулло Хаёев", license: "CC BY-SA 4.0" },
  { file: "The_Spirit_of_Tengri,_2_день,_Далер_Назаров_(3)_(cropped).jpg", author: "Nikolai Bulykin", license: "CC BY-SA 4.0" },
];

export function concertPhotoCredit(event: Event) {
  if (event.category !== "concert" || !event.artwork.startsWith("https://upload.wikimedia.org/")) return;

  let filename: string;
  try {
    filename = decodeURIComponent(new URL(event.artwork).pathname.split("/").at(-1) ?? "");
  } catch {
    return;
  }
  const credit = photoCredits.find(({ file }) => file === filename);
  if (!credit) return;

  return {
    ...credit,
    source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(credit.file)}`,
    licenseUrl: credit.license === "CC BY 4.0" ? "https://creativecommons.org/licenses/by/4.0/" : "https://creativecommons.org/licenses/by-sa/4.0/",
  };
}
