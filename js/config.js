/**
 * BAWSIS Site Configuration — Single Source of Truth for Copy, Navigation & Media
 * All UI sections render from window.SITE_CONFIG (zero hardcoded copy in HTML/JS).
 * Note: Only public SUPABASE_ANON_KEY may ever be placed here; never a service role key.
 */
window.SITE_CONFIG = {
  siteUrl: "",
  supabaseUrl: "",
  supabaseAnonKey: "",

  organization: {
    name: "Bangladeshi Academic Women's Society in Sweden",
    shortName: "BAWSIS",
    tagline: "Empowering Bangladeshi academic women across Sweden through community, mentorship, and scholarship.",
    foundedYear: 2025,
    anniversaryLabel: "1st Anniversary 2026",
    logoPath: "assets/branding/logo.svg",
    logoAlt: "BAWSIS — Bangladeshi Academic Women's Society in Sweden emblem"
  },

  navigation: [
    { label: "Home", href: "#hero" },
    { label: "About", href: "#about" },
    { label: "Future Vision", href: "#future-roadmap" },
    { label: "1st Anniversary", href: "#activities" },
    { label: "Contact", href: "#site-footer" }
  ],

  hero: {
    badge: "Official Association • Sweden",
    headline: "Bangladeshi Academic Women's Society in Sweden",
    subheadline:
      "A collective of Bangladeshi researchers, educators, and graduate scholars in Sweden fostering academic excellence, mutual support, and cultural connection.",
    primaryCta: {
      label: "Explore 1st Anniversary",
      href: "#activities"
    },
    secondaryCta: {
      label: "Our Mission",
      href: "#about"
    },
    highlights: [
      { value: "1st", label: "Anniversary Celebrated in 2026" },
      { value: "Sweden-Wide", label: "Academic & Research Network" },
      { value: "Open", label: "Expandable Community Platform" }
    ]
  },

  about: {
    eyebrow: "About BAWSIS",
    heading: "Building a Trusted Academic Home in Sweden",
    subtitle:
      "Connecting Bangladeshi women across Swedish universities and research institutions to share knowledge, celebrate milestones, and support one another.",
    missionTitle: "Our Mission",
    missionText:
      "Bangladeshi Academic Women's Society in Sweden (BAWSIS) brings together students, doctoral candidates, postdoctoral fellows, lecturers, and researchers from Bangladesh across Sweden. We aim to build a welcoming, credible network that nurtures academic growth, professional mentorship, and lifelong solidarity.",
    pillars: [
      {
        title: "Academic Solidarity",
        description:
          "Creating a supportive peer network for Bangladeshi women navigating higher education, doctoral research, and academic careers in Sweden."
      },
      {
        title: "Mentorship & Guidance",
        description:
          "Sharing practical insights on university life, funding opportunities, research publishing, and career transitions across disciplines."
      },
      {
        title: "Community & Heritage",
        description:
          "Celebrating our shared Bangladeshi cultural roots while building lasting friendships and visibility within Swedish academia."
      }
    ]
  },

  roadmap: {
    eyebrow: "Looking Ahead",
    heading: "Future Expansion & Initiatives",
    subtitle:
      "This official portal is designed to grow alongside our society. Upcoming modules will expand our community offerings step by step.",
    items: [
      {
        phase: "Upcoming",
        title: "Member Directory & Registration",
        description:
          "A dedicated portal for Bangladeshi academic women across Sweden to connect by university, discipline, and research interest."
      },
      {
        phase: "Upcoming",
        title: "Mentorship & Peer Circles",
        description:
          "Structured pairings between incoming graduate students and experienced researchers for academic and career guidance."
      },
      {
        phase: "Planned",
        title: "Seminars & Annual Symposium",
        description:
          "Public talks, research showcases, and interdisciplinary workshops spotlighting work led by BAWSIS members."
      },
      {
        phase: "Planned",
        title: "Resource & Opportunity Hub",
        description:
          "Curated guides covering Swedish academic fellowships, grant calls, relocation advice, and collaborative projects."
      }
    ]
  },

  activities: {
    eyebrow: "1-Year Milestone",
    heading: "1st Anniversary 2026 Showcase",
    subtitle:
      "Highlights from our inaugural anniversary gathering celebrating one year of community, reflection, and shared aspirations.",
    featuredEvent: {
      title: "BAWSIS 1st Anniversary Gathering",
      date: "2026",
      location: "Sweden",
      summary:
        "Members gathered to mark the first anniversary of the Bangladeshi Academic Women's Society in Sweden with speeches, reflections, and a celebratory cake-cutting ceremony."
    },
    photos: [
      {
        src: "assets/events/anniversary-2026/photos/cake-cutting.jpeg",
        alt: "BAWSIS members gathered around the table for the 1st Anniversary 2026 cake-cutting ceremony",
        caption: "1st Anniversary 2026 cake-cutting celebration"
      },
      {
        src: "assets/events/anniversary-2026/photos/speaker-01.jpeg",
        alt: "Speaker addressing attendees in front of the BAWSIS 1st Anniversary 2026 banner",
        caption: "Opening remarks in front of the 1st Anniversary banner"
      },
      {
        src: "assets/events/anniversary-2026/photos/speaker-02.jpeg",
        alt: "Member delivering a speech at the microphone during the BAWSIS 1st Anniversary event",
        caption: "Reflections on our first year together"
      },
      {
        src: "assets/events/anniversary-2026/photos/speaker-03.jpeg",
        alt: "Speaker sharing community highlights at the BAWSIS 1st Anniversary 2026 gathering",
        caption: "Sharing stories and aspirations for the years ahead"
      },
      {
        src: "assets/events/anniversary-2026/photos/gathering-01.jpeg",
        alt: "Seated attendees listening during the BAWSIS 1st Anniversary 2026 program",
        caption: "Members gathered for the anniversary program"
      },
      {
        src: "assets/events/anniversary-2026/photos/gathering-02.jpeg",
        alt: "Attendees conversing and enjoying the BAWSIS 1st Anniversary venue",
        caption: "Community conversation and fellowship"
      },
      {
        src: "assets/events/anniversary-2026/photos/gathering-03.jpeg",
        alt: "Audience members at the BAWSIS 1st Anniversary 2026 celebration",
        caption: "Celebrating milestones together"
      },
      {
        src: "assets/events/anniversary-2026/photos/gathering-04.jpeg",
        alt: "Group of attendees seated together during the BAWSIS 1st Anniversary event",
        caption: "Warm moments from the 1st Anniversary gathering"
      }
    ],
    videos: [
      {
        src: "assets/events/anniversary-2026/videos/speech-clip.mp4",
        poster: "assets/events/anniversary-2026/photos/speaker-01.jpeg",
        title: "Anniversary Address & Reflections",
        caption: "Recorded speech and recitation from the BAWSIS 1st Anniversary 2026 celebration."
      },
      {
        src: "assets/events/anniversary-2026/videos/celebration-clip.mp4",
        poster: "assets/events/anniversary-2026/photos/cake-cutting.jpeg",
        title: "1st Anniversary Cake Celebration",
        caption: "Group celebration clip marking one year of BAWSIS."
      }
    ]
  },

  contact: {
    eyebrow: "Connect With Us",
    heading: "Get in Touch with BAWSIS",
    subtitle:
      "For membership inquiries, academic collaborations, or community updates, reach out through our official channels.",
    email: "contact@bawsis-placeholder.org",
    emailNote: "Official society email placeholder — to be confirmed by BAWSIS committee.",
    location: "Sweden",
    socials: [
      { label: "LinkedIn", href: "#site-footer", placeholder: true },
      { label: "Facebook", href: "#site-footer", placeholder: true }
    ],
    qrSection: {
      title: "Share Official Website",
      description: "Scan or download the QR code to visit and share the official BAWSIS website.",
      downloadLabel: "Download QR PNG",
      downloadFilename: "bawsis-website-qr.png"
    },
    copyright: "© 2026 Bangladeshi Academic Women's Society in Sweden (BAWSIS). All rights reserved."
  }
};
