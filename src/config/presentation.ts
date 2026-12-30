/**
 * Presentation pictures (owner, 28 Dec 2026): high-quality renders of the approved 3D models, shown on the homepage and on the
 * attractions catalogue only. Product, grouped and category pages keep the photographs, and the media records are untouched.
 *
 * `catalogue` shows what the attraction looks like; `home`, for the four attractions on the homepage, is composed for impact.
 * Files are in src/assets/presentation/ (made in the external 3D workspace, product-visuals/); a picture is shown whole at its
 * own proportions, so replacing one with another shape changes its row. An attraction not listed here shows its photograph.
 */
export interface PresentationPicture {
  file: string;
  alt: string;
}

export const presentation: Record<string, { catalogue: PresentationPicture; home?: PresentationPicture }> = {
  'motion-theatre': {
    catalogue: {
      file: 'motion-theatre-catalogue.jpg',
      alt: '3D render of the Motion Theatre from above one side: rows of black motion seats on a stepped red platform with a guard rail, facing a large screen that shows a dinosaur in a forest.',
    },
    home: {
      file: 'motion-theatre-home.jpg',
      alt: '3D render of the Motion Theatre from behind the seats: black motion seats on a red stepped platform look towards a glowing screen with a roaring dinosaur.',
    },
  },
  'haunted-house': {
    catalogue: {
      file: 'haunted-house-catalogue.jpg',
      alt: '3D render of a dark Haunted House room: a white-haired figure in front of a green coffin, a skeleton in red light and a pale figure in a printed dress behind an open door.',
    },
  },
  'infinity-tunnel': {
    catalogue: {
      file: 'infinity-tunnel-catalogue.jpg',
      alt: '3D render inside the Infinity Tunnel: a straight walkway with rails on both sides leads to a red curtain, through a round tunnel covered in small glowing coloured marks.',
    },
    home: {
      file: 'infinity-tunnel-home.jpg',
      alt: '3D render from the walkway of the Infinity Tunnel as the dark tunnel turns: streaks of green, orange, pink and blue light circle the walkway and the red curtain at its end.',
    },
  },
  'jungle-safari': {
    catalogue: {
      file: 'jungle-safari-catalogue.jpg',
      alt: '3D render of the Jungle Safari path: rope barriers and large leaves line the way past a blue dinosaur, a striped dinosaur and a tiger on a rock, with birds in the trees above and an entrance sign.',
    },
    home: {
      file: 'jungle-safari-home.jpg',
      alt: '3D render of the Jungle Safari: a tiger with its mouth open stands close beside the path, with a dinosaur, a gorilla and a winding snake behind it, a toucan and a macaw above, and lit leaves and vines all around.',
    },
  },
  'mirror-maze': {
    catalogue: {
      file: 'mirror-maze-catalogue.jpg',
      alt: '3D render inside the Mirror Maze: green pointed arches repeat into the distance over a blue floor with lit lines, ending in a magenta glow.',
    },
    home: {
      file: 'mirror-maze-home.jpg',
      alt: '3D render inside the Mirror Maze in red light: two long corridors of pointed arches run side by side into the distance, with lit lines across the floor.',
    },
  },
  'ames-room': {
    catalogue: {
      file: 'ames-room-catalogue.jpg',
      alt: '3D render of the Ames Room from its viewpoint: in a room covered with overlapping blue, violet and mint panels, a person in the left corner looks tiny and a person in the right corner looks like a giant.',
    },
  },
  'beuchet-chair': {
    catalogue: {
      file: 'beuchet-chair-catalogue.jpg',
      alt: '3D render of the Beuchet Chair from its viewpoint: a person who looks tiny sits cross-legged on a red and black chair, and a person who looks like a giant stands beside it with a hand held over the small one.',
    },
  },
  'tilt-room': {
    catalogue: {
      file: 'tilt-room-catalogue.jpg',
      alt: '3D render of the Tilt Room from its viewpoint: in a room with a blue floor and a wall of coloured triangles, a guest with both hands held out seems to lean far forward without falling.',
    },
  },
  'face-swap-illusion': {
    catalogue: {
      file: 'face-swap-illusion-catalogue.jpg',
      alt: '3D render of the Face Swap Illusion as a guest at the mirrors sees it: level mirror strips show the eyes and yellow shirt of one guest, the gaps between them show the mouth and violet shirt of another, and the two make one face.',
    },
  },
  'clone-room': {
    catalogue: {
      file: 'clone-room-catalogue.jpg',
      alt: '3D render of the Clone Room from its viewpoint: one guest in an orange shirt stands in front of two mirrors and appears again and again, all around a blue table.',
    },
  },
  'kaleidoscope-illusion': {
    catalogue: {
      file: 'kaleidoscope-illusion-catalogue.jpg',
      alt: '3D render of the Kaleidoscope from its viewpoint: one guest in a teal shirt looks in through a triangle of mirrors and is repeated in triangles all around, against blue, violet and pink light.',
    },
  },
  'head-on-a-platter': {
    catalogue: {
      file: 'head-on-a-platter-catalogue.jpg',
      alt: '3D render of the Head on a Platter from its viewpoint: a guest’s head seems to rest on a golden platter on a black table, and under the table there is nothing to see but the floor and the brightly printed walls.',
    },
  },
};
