// The night-watchman's room: story text and the chain of clues.
export const ROOM = {
  title: "THE LAST WATCH",
  subtitle: "Escape the night-watchman's room before dawn",
  intro: "The door clicked shut at midnight. Three locks, one room, " +
    "and the sun already thinking about rising.",
  win: "Cold dawn air, gulls, the first train sighing in. You are out.",
};

export const CLUES = {
  painting: "Behind the harbour painting: a brass key, taped flat. " +
    "Under it, pencilled: 'the year the light first burned — 1874'.",
  clock: "The wall clock stopped at 4:17. Its hands point like arrows: " +
    "four, then seventeen minutes of patience.",
  desk: "A logbook, last entry underlined twice: 'Safe code is the " +
    "stopped hour, then the minutes. Trust the clock, not me.'",
  rug: "Under the rug: a floor dial, three brass rings. Scratched " +
    "beside it: 'turn to the year the light first burned'.",
  window: "Through the bars, the harbour light blinks. Dawn is coming.",
};

export const CODES = {
  keypad: "0417",   // the stopped clock, from the logbook
  dial: [1, 8, 7, 4], // the year the light first burned
};

export const HINTS = [
  "Look behind things that hang flat against the wall.",
  "The logbook trusts the clock. Read the stopped hands as digits.",
  "The floor dial wants a year. The painting knows it.",
  "Key first, then keypad, then dial — the door wants all three.",
];
