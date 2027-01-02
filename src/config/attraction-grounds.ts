/**
 * Grounds (owner, 2 Jan 2027, "On its ground"): the background colour each approved 3D figure stands on.
 * A product page's opening, and an illusion's band on a grouped page, take this colour, so title, text
 * and figure read as one picture. Every product with a page and every group member needs an entry
 * (tests/attraction-grounds.test.ts).
 *
 * Read the colour from the edge of the figure's own render; never pick one for decoration.
 */
export interface Ground {
  colour: string;
  /** The ground is dark: text on it is light. */
  dark?: boolean;
  /** A pale studio backdrop that is not one flat colour: its edges blend into the ground. */
  blend?: boolean;
}

export const attractionGrounds: Record<string, Ground> = {
  // Product pages
  'motion-theatre': { colour: '#dfe1e6', blend: true },
  'haunted-house': { colour: '#0a1420', dark: true },
  'jungle-safari': { colour: '#060b11', dark: true },
  'infinity-tunnel': { colour: '#e7ecee', blend: true },
  'mirror-maze': { colour: '#060818', dark: true },
  // Bands on the grouped pages: a tint of the figure's own background
  'ames-room': { colour: '#dfe3f4' },
  'beuchet-chair': { colour: '#e9ebef' },
  'tilt-room': { colour: '#f1ead2' },
  'face-swap-illusion': { colour: '#e6e8ee' },
  'clone-room': { colour: '#e2e6ee' },
  'kaleidoscope-illusion': { colour: '#e9e4f0' },
  'head-on-a-platter': { colour: '#ece7e2' },
};

export const groundOf = (slug: string): Ground => attractionGrounds[slug] ?? { colour: 'var(--color-paper)' };
