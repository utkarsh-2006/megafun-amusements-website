/**
 * Claim-aware page copy that is not part of a content record (src/lib/claims.ts). Pages render
 * `shown()` text only; reviewer mode lists what is withheld. scripts/check-claims.mjs scans the
 * builds for every open phrase here.
 *
 * Imported by tests: relative imports with .ts, erasable syntax only.
 */
import type { ClaimText } from '../lib/claims.ts';

export const pageCopy = {
  attractions: {
    /** /attractions/ introduction (owner, 21 Dec 2026: manufacturing location and installation await confirmation). */
    lead: {
      text: 'Motion theatres, themed walkthroughs, illusion attractions, virtual reality equipment and shooting simulators, manufactured in Chennai and installed at the venue.',
      verified: true,
      visitor: 'Motion theatres, themed walkthroughs, illusion attractions, virtual reality equipment and shooting simulators.',
      claims: [
        { phrase: 'manufactured in Chennai', question: 'Q-MFG1' },
        { phrase: 'installed at the venue', question: 'Q-MFG2 / C2' },
      ],
    } as ClaimText,
    seoDescription: {
      text: 'The attractions Mega Fun Amusements manufactures and supplies, grouped by format, with details for each attraction.',
      verified: true,
      visitor: 'The attractions Mega Fun Amusements supplies, grouped by format, with details for each attraction.',
      claims: [{ phrase: 'manufactures and supplies', question: 'C1' }],
    } as ClaimText,
  },
  updates: {
    /** Gallery introduction: some photographs come from venues not yet confirmed as Mega Fun installations (Q-ID2b). */
    galleryLead: {
      text: 'Installed Mega Fun attractions, grouped by type. Every photograph is shown whole; select one to view it larger.',
      verified: true,
      visitor: 'Photographs and film of our attractions, grouped by type. Every photograph is shown whole; select one to view it larger.',
      claims: [{ phrase: 'Installed Mega Fun attractions', question: 'Q-ID2b' }],
    } as ClaimText,
  },
  turnkey: {
    /** Engineering & Manufacturing film (owner, 21 Dec 2026: the company compilation, also on Home). */
    film: {
      id: 'showcase-compilation',
      /** Product names and categories seen in the film (from its frames; media record textAlternative). */
      seen: [
        { kind: 'category', id: 'illusion-experiences', note: 'Mirrored, lit arches' },
        { kind: 'attraction', id: 'haunted-house', note: 'A horror walkthrough figure' },
        { kind: 'attraction', id: 'jungle-safari', note: 'A jungle scene' },
      ] as { kind: 'category' | 'attraction'; id: string; note: string }[],
    },
    /** H1 (21 Dec 2026). The earlier H1 claimed one partner for every stage (C2). */
    title: {
      text: 'One partner from first idea to opening day',
      verified: true,
      visitor: 'Planning and developing attraction projects',
      claims: [{ phrase: 'One partner from first idea to opening day', question: 'C2' }],
    } as ClaimText,
    lead: 'We help venue owners and developers plan attraction projects: which attractions suit the space and its visitors, how they fit together, and how a project moves from the first idea to opening day.',
    seoDescription: {
      text: 'How Mega Fun Amusements delivers attraction projects, from concept and attraction selection to manufacturing, installation and commissioning.',
      verified: true,
      visitor: 'How Mega Fun Amusements helps plan attraction projects: choosing attractions, laying out the venue, and the stages from concept to opening.',
      claims: [{ phrase: 'delivers attraction projects', question: 'C2' }],
    } as ClaimText,
    planning: {
      body: 'A venue works when its attractions are chosen and placed together. We look at the space available, the audience the venue serves and how visitors will move through it, then plan a layout in which each attraction has its own zone and one clear route connects them.',
      considerations: [
        { name: 'Attractions', text: 'Which attractions suit the venue and its visitors, and how they complement one another.' },
        { name: 'Space', text: 'The floor area, height and access the site offers, and what each attraction needs around it.' },
        { name: 'Audience', text: 'Who the venue serves: ages, group sizes and how long visitors are likely to stay.' },
        { name: 'Circulation', text: 'One clear route from the entrance to every attraction, with room to queue and to leave.' },
      ],
    },
    /** How We Work lead. The earlier lead implied Mega Fun can take on any stage (C2). */
    stagesLead: {
      text: 'Six stages, in order. A project can join at any of them; the earlier we are involved, the more of the venue we can plan around the attractions.',
      verified: true,
      visitor: 'Every attraction project moves through these six stages, from the first idea to opening day. Tell us where yours stands.',
      claims: [{ phrase: 'A project can join at any of them', question: 'C2' }],
    } as ClaimText,
    /** Engineering & Manufacturing lead: in-house disciplines (C5) and FRP facility (C6) await confirmation. */
    engineeringLead: {
      text: 'In-house engineering across hydraulics, pneumatics, mechatronics, electronics, automation, control systems and animatronics, with an FRP moulding facility for attraction components.',
      verified: true,
      visitor: 'Engineering is easiest to judge in a finished attraction. This film was recorded inside several Mega Fun attractions.',
      claims: [
        { phrase: 'In-house engineering', question: 'C5' },
        { phrase: 'FRP moulding facility', question: 'C6' },
      ],
    } as ClaimText,
    /** Turnkey lead; its last clause is true only while delivery models are shown (confirmed). */
    leadLabelled:
      'For venue owners and developers who want one accountable partner for their attractions: each stage we deliver and the engineering behind it, labelled by who delivers it.',
    leadPlain: 'For venue owners and developers who want one accountable partner for their attractions: each stage we deliver and the engineering behind it.',
  },
};
