/**
 * The 3D figures on the grouped illusion pages: which attractions have one, and the words that go with it. Their models are in
 * src/scripts/illusions/ and src/assets/illusions/. Words explain the illusion; they state no size, angle or construction.
 */
export interface IllusionFigure {
  name: string;
  alt: string;
  /** How the figure relates to the evidence, in plain words. */
  basis: string;
  /** The button that plays the illusion. */
  play: string;
  /** The visitor may also drag at the viewpoint, to step aside by hand. */
  drag?: boolean;
  /** Keeps the message at the viewpoint clear of a face on the left of the picture. */
  aside?: boolean;
  /** The button that plays the illusion stays when the arrangement is seen from outside. */
  steps?: boolean;
  labels: { at: string; text: string; side: 'above' | 'below' }[];
}

export const figures: Record<string, IllusionFigure> = {
  'ames-room': {
    name: 'Ames Room',
    alt: '3D render of the Ames Room from its viewpoint: in a room covered with overlapping blue, violet and mint panels, a person in the left corner looks tiny and a person in the right corner looks like a giant.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Swap places',
    labels: [
      { at: 'eye', text: 'Viewpoint', side: 'below' },
      { at: 'box', text: 'The room you seem to see', side: 'above' },
    ],
  },
  'beuchet-chair': {
    name: 'Beuchet Chair',
    alt: '3D render of the Beuchet Chair from its viewpoint: a person who looks tiny sits cross-legged on a red and black chair, and a person who looks like a giant stands beside it with a hand held over the small one.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Step to the side',
    drag: true,
    aside: true,
    labels: [
      { at: 'eye', text: 'Viewpoint', side: 'below' },
      { at: 'box', text: 'The chair you seem to see', side: 'below' },
    ],
  },
  'tilt-room': {
    name: 'Tilt Room',
    alt: '3D render of the Tilt Room from its viewpoint: in a room with a blue floor and a wall of coloured triangles, a guest with both hands held out seems to lean far forward without falling.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Level the view',
    drag: true,
    labels: [
      { at: 'eye', text: 'Viewpoint', side: 'below' },
      { at: 'box', text: 'True upright', side: 'above' },
    ],
  },
  'face-swap-illusion': {
    name: 'Face Swap Illusion',
    alt: '3D render of the Face Swap Illusion as a guest at the mirrors sees it: level mirror strips show the eyes and yellow shirt of one guest, the gaps between them show the mouth and violet shirt of another, and the two make one face.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Take a step back',
    drag: true,
    steps: true,
    labels: [
      { at: 'eye', text: 'Seen in the mirrors', side: 'above' },
      { at: 'box', text: 'Seen through the gaps', side: 'above' },
    ],
  },
  'clone-room': {
    name: 'Clone Room',
    alt: '3D render of the Clone Room from its viewpoint: one guest in an orange shirt stands in front of two mirrors and appears again and again, all around a blue table.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Turn the guest',
    drag: true,
    steps: true,
    labels: [
      { at: 'eye', text: 'One guest', side: 'above' },
      { at: 'box', text: 'Two mirrors meet here', side: 'above' },
    ],
  },
  'kaleidoscope-illusion': {
    name: 'Kaleidoscope',
    alt: '3D render of the Kaleidoscope from its viewpoint: one guest in a teal shirt looks in through a triangle of mirrors and is repeated in triangles all around, against blue, violet and pink light.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Move the guest',
    drag: true,
    steps: true,
    labels: [
      { at: 'eye', text: 'One guest', side: 'above' },
      { at: 'box', text: 'Three mirrors, face to face', side: 'above' },
    ],
  },
  'head-on-a-platter': {
    name: 'Head on a Platter',
    alt: '3D render of the Head on a Platter from its viewpoint: a guest’s head seems to rest on a golden platter on a black table, and under the table there is nothing to see but the floor and the brightly printed walls.',
    basis: 'Illustrative proportions, drawn from a photograph.',
    play: 'Turn the head',
    drag: true,
    steps: true,
    labels: [
      { at: 'eye', text: 'One guest', side: 'above' },
      { at: 'box', text: 'Two mirrors', side: 'below' },
    ],
  },
};
