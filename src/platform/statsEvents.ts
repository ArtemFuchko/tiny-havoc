// Everything the statistics may tell about a play. The server in `stats/` takes exactly these events and fields (`stats/events.go`), nothing else.
// No numbers of a device, and of what a player types only his nickname, that goes with them everywhere but on CrazyGames (`garage/nick`). Where a golden animal waits is a secret, so it is never told either.
export interface Drive { n: number; track: string; mode: string; car: string } // n: which race of this player it is
export interface Events {
  load: { ms: number; reload: boolean; back: boolean }; // loading has begun; `back`: nothing was loaded, the player has come back to an open page
  ready: { ms: number; mb: number; size: number }; // the menu is there; megabytes that came over the network, and with those the browser still had
  pulse: { s: number; metre?: number }; // seconds of play since the last one, and how far the car is
  race: Drive & { since: number }; // a race begins, after so many seconds of play
  finish: Drive & { place: number; hits: number; s: number };
  leave: Drive & { metre: number; way: number; s: number }; // before the finish; `way` in percent of the race
  tap: { button: 'next' | 'again' | 'menu' }; // after a race
  medal: Drive & { goal: string };
  world: { id: string }; // has just been opened
  gift: { n: number };
  buy: { what: 'sticker' | 'garage' | 'thing' | 'roof' | 'shop' | 'brush'; id: string; price: number };
  open: { place: string }; // a place of the menu, once in every play
  video: { step: 'asked' | 'watched' | 'broken off'; prize: string };
  duel: { step: 'opened' | 'won' | 'lost' | 'sent' }; // with a friend, over a link
  photo: { step: 'taken' | 'sent' }; // of the own car
  picture: { fps: number; slow: number; quality: string; pixels: number }; // of one race; `slow` is the percentage of frames below 32 in a second
  error: { text: string; at: string };
}
