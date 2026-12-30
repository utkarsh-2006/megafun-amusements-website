/** What each Haunted House scene needs in sharp form. The names are the parts of the model; the files are src/assets/haunted-house/detail/<part>.avif. */
export const SCENES = {
  Entrance: { main: ['FACADE'], also: ['WALLS'] },
  'Lantern ghost': { main: ['HOODED'], also: ['WALLS'] },
  Threshold: { main: ['THRESHOLD'], also: ['WALLS', 'CEILING'] },
  Barrel: { main: ['BARREL'], also: ['WALLS', 'WARD_A', 'WARD_PROPS'] },
  Ward: { main: ['WARD_A', 'WARD_B', 'CRAWLER'], also: ['WARD_PROPS', 'WALLS', 'CEILING'] },
  Crawler: { main: ['CRAWLER', 'WARD_A', 'WARD_B'], also: ['WARD_PROPS', 'WALLS'] },
  'Winged figure': { main: ['WINGED', 'SKEL_SIT'], also: ['WALLS', 'DOORS', 'CEILING'] },
  'Painted coffin': { main: ['COFFIN_F', 'SKELETON', 'DOORS'], also: ['WALLS', 'CEILING'] },
  Chair: { main: ['CHAIR'], also: ['WALLS'] },
  Swing: { main: ['SWING', 'COFFIN'], also: ['WALLS', 'BOUND', 'CEILING'] },
  'Bound figures': { main: ['BOUND', 'LADY'], also: ['WALLS', 'COFFIN', 'FACADE'] },
  'Exit ghost': { main: ['LADY', 'BOUND'], also: ['WALLS'] },
};
/** part name of a file: detail/ward-a.avif -> WARD_A */
export const partOf = (path) => path.split('/').pop().split('.')[0].toUpperCase().replaceAll('-', '_');
