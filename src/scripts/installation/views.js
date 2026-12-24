/** Views of the Motion Theatre installation. Angles in degrees, metres, Y up; the audience looks towards +Z.
 *  part: a component, explained by a note joined to the point `at` · hide: groups left out of the
 *  view · aside: the model stands left of its note, as it always does for a component · screen: true/false sets
 *  the projection screen, otherwise the visitor's choice stays. */
export const LIGHT_YAW = -33;
export const VIEWS = [
  { n: 'Complete installation', screen: true, v: { yaw: -131.1, pitch: 18.3, dist: 22, target: [0, .86, .45] }, t: '32 seats in two blocks on four tiers, with the projection screen in front of the audience.' },
  { n: 'From the seats', aside: true, screen: true, v: { yaw: 180, pitch: 7, dist: 14.2, target: [0, 1.38, 4.3] }, t: 'The view past the rows to the screen. Each row stands on a higher tier than the one in front, so the screen stays in sight.' },
  { n: 'Side', v: { yaw: -97, pitch: 3, dist: 19.5, target: [0, 1.4, .55] }, t: 'Four tiers, with a half-step between them on the stairs, facing the screen.' },
  { n: 'Seating only', screen: false, v: { yaw: -33, pitch: 15, dist: 14.77, target: [0, .74, -1.2] }, t: '32 seats in two blocks. Each block has four rows of four seats, with a stair aisle between the blocks.' },
  { n: 'Seats', part: true, v: { yaw: -24, pitch: 13, dist: 3.83, target: [1.095, .95, 0] }, hide: ['RAILS'], at: [1.095, 1.18, -.02], t: 'Each guest has an individual seat in black upholstery, with a shaped headrest and stitched channels in the backrest and cushion. Every seat has a lap belt, and grips on the armrests to hold when the seats move.' },
  { n: 'Lap belt', part: true, v: { yaw: 8, pitch: 40, dist: 2.13, target: [1.095, .86, .1] }, hide: ['RAILS'], at: [1.125, .87, .18], t: 'Every seat has its own lap belt, which fastens across the guest’s lap. A red button on the buckle releases it.' },
  { n: 'Hand grips', part: true, v: { yaw: 32, pitch: 26, dist: 2.13, target: [1.405, .98, .3] }, hide: ['RAILS'], at: [1.405, 1.07, .37], t: 'Ribbed grips stand at the front of the armrests, to hold when the seats move. An armrest shared by two seats carries two grips. The armrests at the ends of a row carry one.' },
  { n: 'Motion base', part: true, screen: false, v: { yaw: -22, pitch: 5, dist: 5.96, target: [1.405, .45, .1] }, hide: ['SKIRTS', 'RAILS'], at: [1.405, .3, .285], t: 'The seats move in blocks of four. Each block stands on its own motion base, so its four seats move together, in time with the action in the film. A fabric skirt normally covers the base. With the skirt taken away, three cylinders can be seen under each block.' },
  { n: 'Foot bar', part: true, v: { yaw: -30, pitch: 6, dist: 4.54, target: [1.405, .5, .5] }, hide: ['RAILS'], at: [1.405, .43, .59], t: 'A bar runs across the front of each block of four seats. It hangs from the seat frame, not from the floor, so it moves with the seats.' },
  { n: 'Safety rail', part: true, screen: false, v: { yaw: -22, pitch: 11, dist: 6.25, target: [1.405, .7, .7] }, at: [1.405, 1.09, .8], t: 'A tubular rail stands in front of the first row of each block, between the moving seats and the open floor before the screen.' },
  { n: 'Projection screen', part: true, screen: true, v: { yaw: -140, pitch: 4, dist: 12, target: [0, 1.5, 4.4] }, hide: ['RAILS'], at: [-1.3, 2.7, 4.4], t: 'The whole audience faces one large screen, and the seats move in time with the 3D film shown on it. The picture here is a still from our own illustrated jungle scene.' },
];
