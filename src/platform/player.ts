// `?player=2` begins a game of its own in the same browser, so several children can try the game on one phone without touching what somebody else has reached.
const who = new URLSearchParams(location.search).get('player')?.replace(/\W/g, '').slice(0, 12);

/** The name under which something of this player is saved. */
export const ofPlayer = (key: string): string => (who ? `${key}~${who}` : key);
