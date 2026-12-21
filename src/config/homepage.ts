/**
 * Homepage company content — the owner's refined draft (supplied 17 Nov 2026), used as working
 * copy. This is the ONLY place the company overview lives; other pages must not repeat these
 * paragraphs (Attractions lists products, Turnkey & Engineering lists stages/capabilities).
 *
 * Claim-aware (src/lib/claims.ts, owner 21 Dec 2026): a sentence whose claim awaits confirmation
 * is an object with the original `text`, a verified-only `visitor` rewrite (or null) and its open
 * `claims`; the homepage renders `shown()` text only. A portfolio group whose text is withheld is
 * not shown at all.
 *
 * Edit the text here. `approved` flips the preview "Awaiting owner verification" flags off; the
 * copy renders in production either way because the owner supplied it. Factual claims inside it
 * are tracked in docs/CONTENT_REVIEW.md §Claims.
 */
export const homepage = {
  approved: true,

  /** SEO — unique to the homepage. */
  seo: {
    title: 'Amusement Attractions Manufacturer & Turnkey Projects | Mega Fun Amusements',
    description:
      'Chennai-based amusement attractions manufacturer: immersive theatres, virtual reality attractions and amusement equipment, with turnkey solutions from concept to commissioning.',
  },

  /** Descriptive H1 (rendered as the hero's top line; the large hero line is a visual tagline). */
  h1: 'Amusement Attractions Manufacturer | Innovative Entertainment Solutions | Turnkey Projects',
  /** Company tagline (from the existing site). */
  tagline: 'Engineering Innovation. Creating Extraordinary Entertainment Experiences.',

  about: {
    heading: 'About Mega Fun Amusements',
    body: [
      'Mega Fun Amusements is an amusement attractions manufacturer and turnkey solutions provider based in Chennai, India. The company specialises in the design, engineering, manufacturing, installation and commissioning of amusement attractions and entertainment systems.',
      'Serving amusement parks, theme parks, shopping malls, multiplexes, Family Entertainment Centres (FECs) and other leisure destinations, we develop entertainment solutions suited to different spaces, audiences and operational requirements.',
    ],
  },

  portfolio: {
    heading: 'Our Attraction Portfolio',
    intro: 'Our product portfolio covers a diverse range of immersive and interactive entertainment experiences, including:',
    /** `categories` links a group to attraction categories (for thumbnails and links) when those are published. */
    groups: [
      {
        title: 'Immersive Theatre Systems',
        text: {
          text: "3D, 5D and 7D theatres, simulation theatres and immersive cinema experiences designed to bring audiovisual entertainment and motion-based effects together.",
          verified: true,
          visitor: "3D motion theatres and immersive cinema experiences that bring film, motion seating and in-theatre effects together.",
          claims: [{ phrase: "5D and 7D", question: "Q-MT1" }, { phrase: "simulation theatres", question: "C4" }],
        },
        categories: ['immersive-theatres'],
      },
      {
        title: 'Motion-Based Attractions',
        text: {
          text: "Hydraulic motion platforms, flying theatres and advanced motion simulation systems that create engaging, dynamic experiences.",
          verified: true,
          visitor: null,
          claims: [{ phrase: "Hydraulic motion platforms", question: "C4" }, { phrase: "flying theatres", question: "C4" }, { phrase: "motion simulation systems", question: "C4" }],
        },
        categories: [],
      },
      {
        title: 'Themed Indoor Attractions',
        text: 'Haunted houses, jungle safari experiences and other themed walkthrough attractions.',
        categories: ['themed-walkthroughs'],
      },
      {
        // Owner decision 18 Nov 2026: mirror mazes, infinite rooms and infinity tunnels are Illusion Experiences.
        title: 'Illusion Experiences',
        text: 'Mirror mazes, infinite rooms, infinity tunnels and other illusion attractions.',
        categories: ['illusion-experiences'],
      },
      {
        title: 'Virtual Reality Attractions',
        text: {
          text: "The Walk VR, 9D VR equipment, VR simulators and interactive virtual reality experiences.",
          verified: true,
          visitor: "The Walk VR and other headset-based virtual reality experiences.",
          claims: [{ phrase: "9D VR equipment", question: "Q-EGG1 / Q-6S" }, { phrase: "VR simulators", question: "C4" }],
        },
        categories: ['virtual-reality'],
      },
      {
        title: 'Interactive Entertainment Machines',
        text: {
          text: "Hunter shooting games and specialised amusement and arcade attractions that bring interactive entertainment into leisure environments.",
          verified: true,
          visitor: "Hunter shooting games and other interactive amusement equipment for leisure environments.",
          claims: [{ phrase: "arcade attractions", question: "C4" }],
        },
        categories: ['interactive-games'],
      },
    ],
  },

  engineering: {
    heading: 'Engineering Expertise & Innovation',
    body: [
      {
        text: "Engineering and product development are central to our approach to amusement attraction manufacturing. Our in-house technical capabilities encompass hydraulics, pneumatics, mechatronics, electronics, automation, control systems and animatronics.",
        verified: true,
        visitor: "Engineering and product development are central to how we approach amusement attractions, which bring together movement, audiovisual effects and interactive elements.",
        claims: [{ phrase: "in-house technical capabilities", question: "C5" }, { phrase: "hydraulics, pneumatics, mechatronics", question: "C5" }, { phrase: "attraction manufacturing", question: "C1" }],
      },
      {
        text: "Bringing these disciplines together allows us to develop attractions that integrate mechanical movement, electronic control systems, audiovisual effects and interactive elements.",
        verified: true,
        visitor: null,
        claims: [{ phrase: "these disciplines", question: "C5" }, { phrase: "electronic control systems", question: "C5 / Q-HH3" }],
      },
      {
        text: "Our in-house FRP moulding facility further supports the development and manufacture of customised attraction components, themed structures and decorative elements, providing flexibility throughout the product development process.",
        verified: true,
        visitor: null,
        claims: [{ phrase: "FRP moulding facility", question: "C6" }],
      },
    ],
  },

  turnkey: {
    heading: 'Complete Turnkey Amusement Solutions',
    body: [
      'Mega Fun Amusements supports amusement projects across the complete delivery journey, from initial concept development and attraction selection to design, engineering, manufacturing, installation, testing and commissioning.',
      'We work with customers to understand their available space, intended audience, operational requirements and project objectives, helping them identify suitable attractions and develop entertainment environments around their needs.',
    ],
  },

  closing: {
    heading: 'Creating Memorable Entertainment Experiences',
    body: [
      'We believe successful entertainment destinations bring together engaging attractions, thoughtful planning and dependable engineering.',
      'By combining attraction development, technical expertise and turnkey project capabilities, Mega Fun Amusements aims to help operators, developers and investors create distinctive entertainment spaces and memorable visitor experiences.',
    ],
  },
};
