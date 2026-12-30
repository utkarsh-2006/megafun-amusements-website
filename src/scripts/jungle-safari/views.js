/** The nine approved views of the Jungle Safari room. Angles in degrees, metres, Y up · scene: one creature scene,
 *  explained by a note · clear: planting between the camera and the scene fades. */
// Positions are metres in the model's own axes: x right, y up, z towards the open front.
const at = (x, y, z) => [x, z, -y];
export const HOME = { yaw: -32, pitch: 33, dist: 21.6, target: [0, .45, .25] };
export const LIMITS = { minDist: 1.6, maxDist: 25, minPitch: 3, maxPitch: 82 };
export const VIEWS = [
  { n: 'Whole room', v: HOME, t: 'The whole room at once, lit as a jungle at night.' },
  { n: 'From above', v: { yaw: -8, pitch: 74, dist: 23, target: [0, .3, .1] }, t: 'The path winds from the entrance to the exit, with a scene at each turn.' },
  { n: 'Along the path', v: { yaw: -47, pitch: 8, dist: 5.2, target: at(.1, -.9, .95), fov: 46, clear: .5 }, t: 'Rope edges the path on both sides. Foliage, trees and hanging vines close in around it.' },
  { n: 'Tiger', scene: true, v: { yaw: -40, pitch: 12, dist: 4.4, target: at(2.0, -1.2, 1.15), clear: .75 }, t: 'The tiger stands on a rock ledge above the path.' },
  { n: 'Crocodile', scene: true, v: { yaw: 30, pitch: 26, dist: 5, target: at(-1.75, -3.55, .25), clear: .6 }, t: 'The crocodile lies low beside the path, near the end of the route.' },
  { n: 'Snakes', scene: true, v: { yaw: -4, pitch: 9, dist: 5.6, target: at(-1.95, 1.05, 1.15), clear: .9 }, t: 'A cobra raises its hood on a rock while a python hangs from a branch beside it.' },
  { n: 'Dinosaurs', scene: true, v: { yaw: -25, pitch: 19, dist: 7.8, target: at(2.25, 1.95, 1.1), clear: .8 }, t: 'Three dinosaurs of different sizes share the far corner of the room.' },
  { n: 'Gorilla', scene: true, v: { yaw: -16, pitch: 9, dist: 4.6, target: at(-1.7, 3.3, 1.0), clear: .8 }, t: 'The gorilla watches from a ledge against the painted jungle wall.' },
  { n: 'Birds', scene: true, v: { yaw: -30, pitch: 8, dist: 3.6, target: at(-.62, 1.03, 2.32), clear: .5 }, t: 'Jungle birds perch on branches above the path and turn their heads now and then.' },
];
