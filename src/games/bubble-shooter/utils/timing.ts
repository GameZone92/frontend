/*
 * A throw of the axe, in ms. The store paces the round with these, and the
 * board, the croc and the sounds time themselves to them.
 *
 * The croc turns to face the bubble and brings the axe up (ready), pulls it
 * back over its shoulder (windup, easing out) and throws it: the axe leaves
 * its hands (release), flies at the bubble spinning (strike) and sticks in it
 * (hit), quivering, while the croc watches (stick); then the result comes in
 * (impact).
 *
 * It always throws from where it stands, feet planted: it never jumps, steps
 * or climbs to hit a bubble, beside it or above it. Only its arms and upper
 * body move. Then it settles back into its idle pose.
 *
 * After a pop the bubble bursts and the axe flies back into its hand
 * (AXE_RETURN_MS); once the burst is over (burst) the croc walks into the
 * hole, whether it is beside it or above it (move): never a jump. After a
 * miss the bubble knocks the axe off and it falls away, and a new one flies
 * into its hand (miss), or, on its third miss in a row, it gets angry first
 * (ANGRY_MS).
 *
 * An angry croc throws at the fast pace until it calms down, even while it is
 * breathing fire.
 */
export interface Pace {
  ready: number;
  windup: number;
  /** The axe's flight, from leaving its hands (ready + windup) to sticking in the bubble. */
  strike: number;
  /** The axe stuck in the bubble, before the result. */
  stick: number;
  /** From the throw starting to the axe sticking in the bubble: ready + windup + strike. */
  hit: number;
  /** From the throw starting to the result: hit + stick. */
  impact: number;
  /** A popped bubble's burst: its squash (bs-burst-out) and its ring of dots (bs-drop, 0.46s) in skin.css. */
  burst: number;
  /** Then it walks into the hole, beside it or above it: four short waddling steps. */
  move: number;
  /** From impact until the next chop can go, after a pop: the burst, the walk and a moment to settle. */
  land: number;
  /** After a miss: startled, then a new axe flies into its hand, until the next chop can go. */
  miss: number;
}

function pace(p: Omit<Pace, 'hit' | 'impact' | 'land'>): Pace {
  const hit = p.ready + p.windup + p.strike;
  return { ...p, hit, impact: hit + p.stick, land: p.burst + p.move + 120 };
}

export const NORMAL_PACE = pace({ ready: 300, windup: 240, strike: 160, stick: 320, burst: 460, move: 800, miss: 1000 });
/** Angry: a quicker, harder throw (the walk after a pop is brisker, but still waits for the burst). */
export const FAST_PACE = pace({ ready: 150, windup: 120, strike: 100, stick: 160, burst: 460, move: 560, miss: 620 });

export const paceOf = (fast: boolean): Pace => (fast ? FAST_PACE : NORMAL_PACE);

/** After a miss, the new axe's flight into the croc's hand, ending as the croc is ready again (the rebound sound plays as it lands). */
export const AXE_IN_MS = 280;
/** After a pop, the thrown axe flies back out of the bursting bubble into the croc's hand in this long. */
export const AXE_RETURN_MS = 280;

/**
 * The fit of fury that opens its anger, once it has got over its third miss
 * in a row: it rears back as its jaws open wide, breathes fire and closes them
 * to a growl. Its new axe flies in as it starts, and it can chop right through it.
 */
export const FURY_MS = 2200;
/**
 * How long the croc stays angry, from the fit of fury on: red face, then a
 * growl with its teeth bared, shaking with rage, and chopping at the fast pace.
 * Then it calms down and its misses count from 0 again.
 */
export const ANGRY_MS = 5000;
/** Calming down after it: the red fades from its face and the walls, its brows lift and its jaws close. */
export const CALM_MS = 600;

/**
 * The croc's celebration with the gift, once it is in the gift's hole: its axe
 * gives way to the gift held to its chest, it tosses the gift up over its head
 * and catches it, then hugs it until the new map (bs-jackpot-cheer in skin.css
 * and the croc's toss, raise and jaws run on this clock).
 */
export const CELEBRATE_MS = 3200;
/** The celebration's clock starts this long after the impact: as the croc reaches the gift's hole, after the burst and the walk. */
export const CELEBRATE_AT = NORMAL_PACE.burst + NORMAL_PACE.move;
/**
 * When the game resets to a new map, the croc comes in from the top of the game
 * and glides down to its starting gap, axe in hand, in this long (slowing as it
 * nears it, landing with a squash). Nothing can be thrown until it is there.
 */
export const CROC_ENTER_MS = 1100;
/**
 * The jackpot, before the next map: the gift bursts, the croc walks into its
 * hole and celebrates, and the win popup stays up long enough to read.
 */
export const JACKPOT_MS = 4800;
/** At the jackpot the bigwin sound follows the burst's bom by this much, once the burst has gone off. */
export const BIGWIN_SOUND_AFTER_MS = 550;
/**
 * A mystery reward's win popup (the stage's result card, in the middle of the
 * game) stays this long, or until the next chop starts; the jackpot's stays
 * for the whole jackpot.
 */
export const MYSTERY_POPUP_MS = 3000;
/** On a pop: the win sound follows the burst's bom by this much, so the two don't land on top of each other. */
export const WIN_SOUND_AFTER_MS = 260;
