/** Views of the Motion Theatre installation. Angles in degrees, metres, Y up; the audience looks towards +Z.
 *  hide: groups left out of the view · screen: true/false sets the projection screen, otherwise the visitor's choice stays. */
export const LIGHT_YAW = -33;
export const VIEWS = [
  { n: 'Complete installation', screen: true, v: { yaw: -131.1, pitch: 18.3, dist: 22, target: [0, .86, .45] }, t: '32 seats in two blocks on four tiers, with the projection screen in front of the audience.' },
  { n: 'From the seats', screen: true, v: { yaw: 180, pitch: 7, dist: 14.2, target: [0, 1.38, 4.3] }, t: 'The view past the rows to the screen. Each row stands on a higher tier than the one in front.' },
  { n: 'Side', v: { yaw: -97, pitch: 3, dist: 19.5, target: [0, 1.4, .55] }, t: 'Four tiers, with a half-step between them on the stairs, facing the screen.' },
  { n: 'Screen', screen: true, v: { yaw: -140, pitch: 4, dist: 9.8, target: [0, 1.5, 4.4] }, hide: ['RAILS'], t: 'The film plays on one large screen that the whole audience faces. Here it shows a still from our own illustrated jungle scene. The front rail is hidden in this view.' },
  { n: 'Seating only', screen: false, v: { yaw: -33, pitch: 15, dist: 14.77, target: [0, .74, -1.2] }, t: '32 seats in two blocks. Each block has four rows of four seats, with a stair aisle between the blocks.' },
  { n: 'Seat', v: { yaw: -24, pitch: 13, dist: 3.83, target: [1.095, .95, 0] }, hide: ['RAILS'], at: [1.095, 1.18, -.02], t: 'Black upholstery with a shaped headrest and stitched channels in the backrest and cushion. The front rail is hidden in this view.' },
  { n: 'Armrest grips', v: { yaw: 32, pitch: 26, dist: 2.13, target: [1.405, .98, .3] }, hide: ['RAILS'], at: [1.405, 1.07, .37], t: 'A shared armrest carries two ribbed hand grips. The end armrests carry one. The front rail is hidden in this view.' },
  { n: 'Seat belt', v: { yaw: 8, pitch: 40, dist: 2.13, target: [1.095, .86, .1] }, hide: ['RAILS'], at: [1.095, .87, .12], t: 'A lap belt with a red release button on every seat. The front rail is hidden in this view.' },
  { n: 'Safety rail', screen: false, v: { yaw: -22, pitch: 11, dist: 6.25, target: [1.405, .7, .7] }, at: [1.405, 1.09, .8], t: 'A tubular rail stands in front of the first row of each block.' },
  { n: 'Foot bar', v: { yaw: -30, pitch: 6, dist: 4.54, target: [1.405, .5, .5] }, hide: ['RAILS'], at: [1.405, .43, .59], t: 'A bar runs across the front of each block. It hangs from the seat frame, so it moves with the seats. The front rail is hidden in this view.' },
  { n: 'Under the skirt', screen: false, v: { yaw: -22, pitch: 5, dist: 5.96, target: [1.405, .45, .1] }, hide: ['SKIRTS', 'RAILS'], at: [1.405, .3, .285], t: 'With the fabric skirt taken away, three cylinders stand under each block of four seats. Their internal construction is not shown.' },
];
