/**
 * DESIGN LAB ONLY. Recommended presentation per attraction, from docs/ATTRACTION_CONTENT_BRIEF.md §4.
 * These are RECOMMENDATIONS awaiting the owner's and the company's confirmation, not decisions:
 * the lab shows each one with its open question. Nothing here changes a content record.
 */
export type Presentation = 'profile' | 'candidate' | 'drawing' | 'text' | 'hold';

export interface LabEntry {
  presentation: Presentation;
  /** Media ID of the lead photograph (only photographs already mapped to this product). */
  lead?: string;
  /** Lab drawing used as the entry visual (drawing entries). */
  drawing?: { name: string; source: 'lab' | 'site'; cls: 'Drawn from photographs' | 'Principle diagram'; draft: boolean };
  /** Open questions shown beside the entry (IDs from COMPANY_FACTS_TO_CONFIRM.md). */
  pending: string[];
  /** One-line reason shown in the catalogue index. */
  note: string;
}

export const lab: Record<string, LabEntry> = {
  'motion-theatre': { presentation: 'profile', lead: 'motion-theatre-auditorium', pending: ['Q-MT1'], note: 'Photographs of several installations; formats to confirm' },
  'haunted-house': { presentation: 'profile', lead: 'haunted-house-facade', pending: ['Q-HH1'], note: 'Six photographs; description to extend' },
  'jungle-safari': { presentation: 'profile', lead: 'jungle-safari-tiger', pending: ['Q-JS1'], note: 'Six photographs and a clip; description to extend' },
  'mirror-maze': { presentation: 'profile', lead: 'mirror-maze-green', pending: ['Q-ID1', 'Q-MM1'], note: 'Photographs; may also include the arch-tunnel set' },
  '9d-vr-egg-2-seater': { presentation: 'profile', lead: '9d-vr-egg-pair', pending: ['Q-EGG1'], note: 'Two photographs; still offered?' },
  'head-on-a-platter': { presentation: 'candidate', lead: 'head-on-a-platter-photo', pending: ['Q-HP1', 'Q-HP2'], note: 'One photograph; mechanism and original file to confirm' },
  'infinite-tunnel': {
    presentation: 'drawing',
    drawing: { name: 'facing-mirrors', source: 'site', cls: 'Principle diagram', draft: false },
    pending: ['Q-ID1'],
    note: 'Its photographs may show the Mirror Maze',
  },
  'ames-room': {
    presentation: 'drawing',
    drawing: { name: 'ames-room', source: 'lab', cls: 'Principle diagram', draft: true },
    pending: ['Q-AR1'],
    note: 'No photograph; principle is fixed by the illusion',
  },
  'beuchet-chair': { presentation: 'text', pending: ['Q-BC1'], note: 'Drawing A2 planned; not drafted for this review' },
  'tilt-room': { presentation: 'text', pending: ['Q-ID2'], note: 'A probable photograph awaits identification' },
  'infinite-hexagon': { presentation: 'text', pending: ['Q-ID2', 'Q-IH1'], note: 'A probable photograph awaits identification' },
  'kaleidoscope-illusion': { presentation: 'text', pending: ['Q-KA1'], note: 'Form unknown; no drawing until confirmed' },
  'infinite-room': { presentation: 'text', pending: ['Q-IR1'], note: 'Form unknown; no drawing until confirmed' },
  'face-swap-illusion': { presentation: 'text', pending: ['Q-FS1'], note: 'Mirror arrangement unknown' },
  'the-walk-vr': { presentation: 'text', pending: ['Q-WV1'], note: 'No photograph yet' },
  'hunter-shooting-simulator': { presentation: 'text', pending: ['Q-HU1'], note: 'No photograph yet' },
  '9d-vr-6-seater': { presentation: 'hold', pending: ['Q-6S'], note: 'Held until the company confirms it is offered' },
};

export const presentationLabel: Record<Presentation, string> = {
  profile: 'Profile',
  candidate: 'Profile candidate',
  drawing: 'Drawing entry',
  text: 'Text entry',
  hold: 'Held',
};

/** The lab's screens, in review order. */
export const screens = [
  { slug: '', label: 'System sheet' },
  { slug: 'home', label: 'Home' },
  { slug: 'attractions', label: 'Attractions' },
  { slug: 'attractions/motion-theatre', label: 'Motion Theatre' },
  { slug: 'attractions/9d-vr-egg', label: '9D VR Egg' },
  { slug: 'turnkey', label: 'Turnkey & Engineering' },
  { slug: 'illustrations', label: 'Illustrations (batch A)' },
] as const;
