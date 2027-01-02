/**
 * BAWSIS Site Configuration — Single Source of Truth for Copy, Navigation & Media
 * Official Skatteverket Registration: Org. nr. 802558-3322 (Ideell förening)
 * All UI sections across all 4 pages render exclusively from window.SITE_CONFIG.
 * Note: Only public SUPABASE_ANON_KEY may ever be placed here; never a service role key.
 */
window.SITE_CONFIG = {
  siteUrl: "",
  supabaseUrl: "",
  supabaseAnonKey: "",

  organization: {
    name: "Bangladeshi Academic Women Support and Innovation Society",
    shortName: "BAWSIS",
    subtitle: "Sweden · Registered Non-Profit Association",
    tagline:
      "Supporting, empowering, and uniting Bangladeshi academic and educated women across Sweden.",
    orgNumber: "802558-3322",
    legalForm: "Ideell förening (Non-Profit Voluntary Association)",
    registryAuthority: "Skatteverket, Sweden",
    registeredDate: "2026-10-07",
    location: "Sollentuna, Stockholm, Sweden",
    founder: {
      name: "Jakia Parvin",
      role: "Founder, BAWSIS",
      photo: "assets/events/anniversary-2026/updates%20pics/1000355021.jpeg",
      photoAlt: "Jakia Parvin, Founder of BAWSIS, speaking at the inaugural gathering in Sweden",
      quote:
        "When Bangladeshi women in Sweden stand together in friendship, knowledge, and dignity, we build a stronger home for every generation that follows.",
      bio:
        "Founded by Jakia Parvin in Sollentuna, Stockholm, BAWSIS brings together Bangladeshi academic and educated women across Sweden in a non-profit, non-political, and non-religious fellowship dedicated to mutual support, lifelong learning, and innovation."
    },
    logoPath: "assets/branding/logo-emblem.jpg",
    logoAlt: "BAWSIS — Bangladeshi Academic Women Support and Innovation Society official emblem"
  },

  navigation: [
    { label: "Home", href: "index.html", pageId: "home" },
    { label: "About", href: "about.html", pageId: "about" },
    { label: "Activities", href: "activities.html", pageId: "activities" },
    { label: "Support & Donate", href: "donate.html", pageId: "donate" },
    { label: "Contact", href: "contact.html", pageId: "contact" }
  ],

  hero: {
    kicker: "Registered Association in Sweden · Org. nr. 802558-3322",
    headline: "Bangladeshi Academic Women Support and Innovation Society",
    subheadline:
      "A non-profit, non-political, and non-religious voluntary association uniting Bangladeshi academic and educated women in Sweden through solidarity, lifelong learning, cultural heritage, and innovation.",
    primaryCta: {
      label: "Read Our Charter & Vision",
      href: "about.html"
    },
    secondaryCta: {
      label: "Explore Activities",
      href: "activities.html"
    },
    leadPhoto: {
      src: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0009.jpeg",
      alt: "United Bangladeshi women of BAWSIS celebrating together at the inaugural community gathering in Sweden",
      caption: "United in fellowship — BAWSIS members gathered in Stockholm, Sweden."
    },
    unityNote: "Free membership · Open to all women who share our values"
  },

  homeManifesto: {
    kicker: "Strength in Unity",
    quote:
      "The purpose of BAWSIS is to support, empower, and connect women—particularly Bangladeshi academic and educated women living in Sweden.",
    attribution: "Articles of Association (Stadgar), Section 3 — Registered with Skatteverket",
    facts: [
      { label: "Status", value: "Non-Profit · Non-Political · Non-Religious" },
      { label: "Membership", value: "Free of Charge — Zero Annual Fees" },
      { label: "Registry", value: "Org. nr. 802558-3322 · Sollentuna, Stockholm" }
    ]
  },

  homeSpotlight: {
    kicker: "From the Archive",
    heading: "Community Gatherings & Milestones",
    subtitle:
      "As our society grows across Sweden, this archive documents our seminars, cultural exchanges, health initiatives, and community milestones.",
    entryLabel: "Archive Entry 01",
    entryTitle: "Inaugural 1st Anniversary Gathering",
    entryMeta: "2026 · Stockholm, Sweden · 6 Photographs · 2 Recordings",
    entrySummary:
      "Members, scholars, and families came together to celebrate BAWSIS's first year with speeches led by founder Jakia Parvin, shared reflections, and a celebratory cake-cutting ceremony.",
    ctaLabel: "View Full Archive",
    ctaHref: "activities.html",
    previewPhotos: [
      {
        src: "assets/events/anniversary-2026/updates%20pics/1000355066.jpeg",
        alt: "BAWSIS members standing together with raised hands celebrating unity and their first year"
      },
      {
        src: "assets/events/anniversary-2026/updates%20pics/1000355021.jpeg",
        alt: "Founder Jakia Parvin addressing members in front of the BAWSIS banner"
      }
    ],
    futureNote:
      "Upcoming seminars, mentorship circles, and community workshops will be published here."
  },

  about: {
    eyebrow: "About BAWSIS",
    heading: "A Trusted Home for Bangladeshi Women in Sweden",
    subtitle:
      "Grounded in equality, dignity, and Bangladeshi cultural heritage, BAWSIS fosters academic growth, personal wellbeing, and active participation in Swedish society.",
    missionTitle: "Our Official Purpose",
    missionText:
      "Registered in Sweden as an Ideell förening (Org. nr. 802558-3322), BAWSIS is a non-profit, non-political, and non-religious voluntary association. We bring together Bangladeshi academic and educated women across Sweden to build lasting solidarity, share knowledge, encourage innovation, and celebrate our cultural roots while thriving in Swedish society.",
    pillars: [
      {
        title: "Female Unity & Solidarity",
        description:
          "Creating a welcoming, dignified space for networking, friendship, trust, and mutual support among Bangladeshi women across Sweden."
      },
      {
        title: "Education, Skills & Innovation",
        description:
          "Supporting lifelong learning, personal development, creativity, and confidence across academic, research, and professional pathways."
      },
      {
        title: "Heritage, Wellbeing & Civic Life",
        description:
          "Promoting health and wellbeing, cross-cultural exchange, and active participation in Swedish society while honoring our Bangladeshi identity."
      }
    ],
    aimsHeading: "Chartered Aims (Articles of Association)",
    aimsSubtitle:
      "Formal objectives set forth in Section 3 of the BAWSIS Articles of Association (Stadgar):",
    aims: [
      "Promote women's empowerment and equal opportunities.",
      "Support education, lifelong learning, and personal development.",
      "Promote health, wellbeing, and healthy lifestyles.",
      "Encourage cultural exchange and understanding between communities.",
      "Create opportunities for networking, friendship, and mutual support.",
      "Encourage innovation, creativity, and new ideas.",
      "Support women in developing their skills, knowledge, and confidence.",
      "Organise educational, cultural, social, health, and community activities.",
      "Share information and raise awareness about issues affecting women.",
      "Encourage participation in Swedish society while respecting cultural identity and heritage."
    ],
    principlesHeading: "Guiding Principles & Membership",
    principles: [
      "Promote equality, dignity, and respect for every member.",
      "Create a welcoming, non-discriminatory, and supportive environment.",
      "Respect diverse cultures, backgrounds, and opinions.",
      "Remain strictly non-political and non-religious.",
      "Promote cooperation, friendship, trust, and mutual support."
    ],
    membershipTitle: "Free & Open Membership",
    membershipText:
      "In accordance with Section 5 of our Articles of Association, membership in BAWSIS is completely free of charge. No annual membership fee or compulsory payment is ever charged."
  },

  roadmap: {
    eyebrow: "Looking Ahead",
    heading: "Upcoming Programs & Society Growth",
    subtitle:
      "This official portal is built to grow with our community. New programs, publications, and member resources will be added continuously.",
    items: [
      {
        phase: "Upcoming",
        title: "Cultural Showcase & Women's Performing Arts",
        description:
          "A dedicated space for musicians, poets, and artists to share short reflections, musical performances, and videos celebrating women's cultural expression."
      },
      {
        phase: "Upcoming",
        title: "Employment & Career Pathways Support",
        description:
          "Peer mentoring, Swedish job-market orientation, CV workshops, and professional networking to help Bangladeshi women access meaningful employment in Sweden."
      },
      {
        phase: "Upcoming",
        title: "Member Network & Free Registration",
        description:
          "A free registration directory connecting Bangladeshi academic and educated women across Swedish cities and universities."
      },
      {
        phase: "Planned",
        title: "Seminars, Health & Innovation Forums",
        description:
          "Educational workshops, research showcases, innovation forums, and wellbeing sessions open to members and partner communities."
      }
    ]
  },

  activities: {
    eyebrow: "Activities & Archive",
    heading: "Gatherings, Seminars & Community Milestones",
    subtitle:
      "A growing chronicle of BAWSIS events, talks, cultural gatherings, and collaborative initiatives across Sweden.",
    categories: [
      { id: "all", label: "All Entries" },
      { id: "milestone", label: "Community Milestones" },
      { id: "cultural", label: "Cultural Showcase" },
      { id: "upcoming", label: "Career & Upcoming" }
    ],
    entries: [
      {
        id: "inaugural-anniversary-2026",
        index: "01",
        category: "milestone",
        categoryLabel: "Community Milestone",
        title: "Inaugural 1st Anniversary Gathering",
        date: "2026",
        location: "Stockholm, Sweden",
        summary:
          "Our inaugural anniversary gathering brought together Bangladeshi academic women, guests, and families in Sweden to reflect on our founding year, hear inspiring remarks from founder Jakia Parvin, and celebrate our unity.",
        photos: [
          {
            src: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0009.jpeg",
            alt: "BAWSIS members standing shoulder to shoulder for the inaugural anniversary cake-cutting ceremony",
            caption: "Standing united — BAWSIS members together at the anniversary cake-cutting ceremony.",
            featured: true
          },
          {
            src: "assets/events/anniversary-2026/updates%20pics/1000355066.jpeg",
            alt: "Joyful group portrait of BAWSIS women raising their hands in celebration around the cake",
            caption: "Shared joy and sisterhood celebrating one year of community in Sweden."
          },
          {
            src: "assets/events/anniversary-2026/updates%20pics/1000355021.jpeg",
            alt: "Founder Jakia Parvin delivering remarks at the microphone in front of the BAWSIS banner",
            caption: "Founder Jakia Parvin delivering the anniversary address."
          },
          {
            src: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0000.jpeg",
            alt: "Wide view of attendees seated together across the gathering hall",
            caption: "Members and guests gathered for the evening program."
          },
          {
            src: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0002.jpeg",
            alt: "BAWSIS members seated in warm conversation at the community table",
            caption: "Conversation, networking, and fellowship across disciplines."
          },
          {
            src: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0004.jpeg",
            alt: "Community guests and family members attending the BAWSIS gathering",
            caption: "Community guests and supporters joining the celebration."
          }
        ],
        videos: [
          {
            src: "assets/events/anniversary-2026/videos/speech-clip.mp4",
            poster: "assets/events/anniversary-2026/updates%20pics/1000355021.jpeg",
            title: "Anniversary Address & Reflections",
            caption: "Recorded remarks and recitation from the BAWSIS gathering in Sweden."
          },
          {
            src: "assets/events/anniversary-2026/videos/celebration-clip.mp4",
            poster: "assets/events/anniversary-2026/updates%20pics/IMG-20261231-WA0009.jpeg",
            title: "Community Cake Celebration",
            caption: "Group celebration clip marking BAWSIS's first year together."
          }
        ]
      }
    ],
    upcomingNotice: {
      kicker: "Expanding Programs · Cultural & Career",
      heading: "Cultural Showcase & Employment Support — Coming Soon",
      text:
        "We are preparing a dedicated Cultural Showcase for women musicians, writers, and performers to share short clips and reflections, alongside an Employment & Career Support track helping women navigate opportunities in Sweden.",
      ctaLabel: "Collaborate or Propose a Program",
      ctaHref: "contact.html"
    }
  },

  donate: {
    eyebrow: "Support BAWSIS · International & Swedish Giving",
    heading: "Invest in Women's Unity, Education & Innovation",
    subtitle:
      "BAWSIS is a registered Swedish non-profit association (Ideell förening, Org. nr. 802558-3322). Because membership is free of charge, voluntary donations and international sponsorships directly fund our educational seminars, cultural programs, health initiatives, and employment support.",
    transparencyNote:
      "100% Non-Profit · Registered with Skatteverket (Org. nr. 802558-3322) · Sollentuna, Stockholm, Sweden",
    paymentLinks: {
      stripeCheckoutUrl: "",
      paypalMeUrl: "",
      swishNumber: "Pending committee Swish activation"
    },
    quickPresets: {
      USD: ["1", "2", "5", "10", "25", "50"],
      EUR: ["1", "2", "5", "10", "25", "50"],
      SEK: ["10", "25", "50", "100", "250", "500"],
      BDT: ["100", "250", "500", "1000", "2500", "5000"]
    },
    tiers: [
      {
        id: "supporter",
        amount: "250 SEK",
        eurApprox: "≈ €22 / $24",
        label: "Community Supporter",
        impact: "Helps cover venue refreshments, printed guides, and welcoming materials for newcomer sessions."
      },
      {
        id: "scholar",
        amount: "500 SEK",
        eurApprox: "≈ €44 / $48",
        label: "Education & Career Ally",
        impact: "Supports free skills workshops, CV & employment clinics, and health awareness talks."
      },
      {
        id: "cultural",
        amount: "1,000 SEK",
        eurApprox: "≈ €88 / $95",
        label: "Cultural & Innovation Patron",
        impact: "Funds women's cultural showcases, musical/artistic recordings, and cross-cultural symposiums."
      },
      {
        id: "sponsor",
        amount: "Custom",
        eurApprox: "International Sponsor",
        label: "Institutional / Event Sponsor",
        impact: "Partner with BAWSIS on annual conferences, fellowships, or nationwide community initiatives."
      }
    ],
    bankTransfer: {
      heading: "Direct Bank & International Wire Transfer",
      subtitle:
        "Sponsors in Sweden and worldwide will be able to transfer directly to BAWSIS's official association bank account. Final banking credentials are being confirmed by the committee:",
      statusBadge: "Committee Bank Details Pending Confirmation",
      fields: [
        { label: "Account Holder", value: "BAWSIS — Bangladeshi Academic Women Support and Innovation Society" },
        { label: "Swedish Org. Nr.", value: "802558-3322 (Skatteverket Ideell förening)" },
        { label: "IBAN (International)", value: "SE00 0000 0000 0000 0000 0000 — To be confirmed" },
        { label: "SWIFT / BIC", value: "SWEDSESS / To be confirmed by committee" },
        { label: "Swedish Bankgiro / Swish", value: "To be published upon association bank activation" },
        { label: "Transfer Reference", value: "BAWSIS Donation + Your Name / Organization" }
      ],
      onlineNote:
        "Instant international card & Swish checkout (Stripe / Swish) will be activated directly on this page once the association's banking setup is finalized."
    },
    sponsorCta: {
      heading: "Become an International Sponsor",
      text:
        "Organizations, foundations, and individual patrons wishing to sponsor an upcoming seminar, cultural showcase, or employment initiative can contact founder Jakia Parvin and the committee directly.",
      buttonLabel: "Contact for Sponsorship",
      buttonHref: "contact.html"
    }
  },

  contact: {
    eyebrow: "Connect With BAWSIS",
    heading: "Inquiries, Membership & Collaborations",
    subtitle:
      "Whether you are a Bangladeshi woman in Sweden interested in free membership, a university partner, or a community collaborator, we welcome your message.",
    email: "contact@bawsis-placeholder.org",
    emailNote: "Official society email placeholder — to be confirmed by the BAWSIS committee.",
    location: "Sollentuna, Stockholm, Sweden",
    orgRegistration: "Registered Non-Profit Association (Ideell förening) · Org. nr. 802558-3322",
    founderLine: "Founder: Jakia Parvin",
    guidance: [
      {
        title: "Free Membership",
        detail: "Open free of charge to women who support BAWSIS's mission and principles."
      },
      {
        title: "Academic & Cultural Partnerships",
        detail: "We welcome invitations for joint seminars, talks, and cross-cultural initiatives in Sweden."
      },
      {
        title: "Community Contributions",
        detail: "Share event proposals, wellbeing workshops, or mentorship offers with our committee."
      }
    ],
    socials: [
      { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61594853261744", placeholder: false },
      { label: "LinkedIn (Upcoming)", href: "contact.html#official-channels", placeholder: true }
    ],
    qrSection: {
      title: "Share Official Website",
      description:
        "Scan or download this QR code to share the official BAWSIS website on posters, invitations, and event banners.",
      downloadLabel: "Download QR PNG",
      copyLabel: "Copy Website Link",
      copiedLabel: "Link Copied",
      downloadFilename: "bawsis-website-qr.png"
    },
    copyright:
      "© 2026–2027 BAWSIS — Bangladeshi Academic Women Support and Innovation Society. Registered in Sweden (Org. nr. 802558-3322)."
  }
};
