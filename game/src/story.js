// The room's story, clues and puzzle answers for Escape the Drowned Light.
//
// You are the relief keeper of Gullrock Light. The storm has taken the
// causeway, the lamp room door has slammed and sealed itself behind three
// locks, and the sea is coming up through the floor grates. Eight minutes
// of dry floor left. Everything you need is in the room, in plain sight.

export const TITLE = 'ESCAPE THE DROWNED LIGHT';
export const SUBTITLE = 'One room. Three locks. The sea is coming up through the floor.';

export const FLOOD_SECONDS = 480; // eight minutes before the room fills

// Lock 1 — the keypad. The clock stopped at the hour the light died, and
// the painting says so under its frame. The code is that hour, read plain.
export const KEYPAD_CODE = '742';
export const CLOCK_HOUR = 7;
export const CLOCK_MINUTE = 42;

// Lock 2 — the symbol dial. The keeper's note (in the desk drawer) and the
// red book of tides agree: moon first, then wave, then star.
export const DIAL_SYMBOLS = ['moon', 'wave', 'star', 'bell', 'gull', 'key'];
export const DIAL_TARGET = ['moon', 'wave', 'star'];

// Lock 3 — the brass padlock and chain. Its key sleeps in the desk drawer,
// and the drawer's little key is buried in the fern pot.

export const ITEMS = {
  smallKey: { name: 'Little iron key', blurb: 'Cold, and smelling of fern soil.' },
  brassKey: { name: 'Brass padlock key', blurb: 'Heavy. Stamped with a gull.' },
  note: { name: "Keeper's note", blurb: '“Moon, then wave, then star. — E.”' },
  fuse: { name: 'Spare lamp fuse', blurb: 'For a lamp that no longer matters.' },
};

export const OBJECTIVES = [
  'Find a way out before the room floods.',
  'Something small glints in the fern pot…',
  'The little key must open something. The desk drawer?',
  'Three locks on the door: keypad, dial, padlock. Work them in any order.',
  'Two locks down. One to go.',
  'The door is free. Turn the brass key and go!',
];

export const HINTS = [
  'The fern pot by the desk is hiding something small and metallic.',
  'Use the little iron key on the desk drawer — click the drawer.',
  'The red book on the shelf, TIDES, and the keeper’s note both describe the dial.',
  'The painting’s caption points at the clock. Read the stopped clock as a number.',
  'Dial: moon, wave, star. Keypad: the hour the light died. Then the brass key.',
];

export const MESSAGES = {
  intro: 'The door slammed. The sea is rising. Eight minutes of dry floor.',
  plantEmpty: 'Just wet soil and a very unbothered fern.',
  gotSmallKey: 'A little iron key, buried in the fern soil!',
  drawerLocked: 'Locked. A small keyhole — about the size of a fern-pot secret.',
  drawerOpen: 'The drawer slides open: a brass key and a folded note!',
  book: 'TIDES, verse one: “First the moon that pulls, then the wave that answers, then the star that watches.”',
  painting: '“The hour the light died.” The painted lamp still burns. The real one doesn’t.',
  clock: 'Stopped at 7:42. The second hand twitches, going nowhere.',
  window: 'The causeway is gone under white water. No boat is coming.',
  lamp: 'The great lens, dark. Whatever killed the light, it wasn’t the fuse.',
  cat: 'Mackerel the cat. Asleep. Utterly unbothered by drowning.',
  keypadWrong: 'A flat buzz. The keypad blinks red and clears itself.',
  keypadRight: 'Three green lights. Somewhere in the door, a bolt draws back.',
  dialWrong: 'The wheel grinds, shudders, and refuses to turn.',
  dialRight: 'Moon, wave, star — the wheel spins free and a second bolt clunks open.',
  padlockEarly: 'The padlock would turn, but the other bolts still hold the door.',
  padlockNoKey: 'A brass padlock on a chain. It wants its own heavy key.',
  hintCost: 'A hint costs thirty seconds of dry floor.',
  floodWarning: 'Water over your boots now. Hurry.',
};

export const WIN_LINES = [
  'Dawn, salt wind, and a door that will never seal again.',
  'You ring the fog bell twice, the way keepers do, and wait for the tide to fall.',
];

export const LOSE_LINES = [
  'The water takes the lamp room, the desk, the painting…',
  'Mackerel climbs the lens and glares at you. Fair enough.',
];
