export const SITE = {
  name: "Grace Breed International Ministries",
  shortName: "Grace Breed International",
  declaration: "KINGDOM | POWER | GLORY",
  identity: "An Apostolic & Prophetic Mandate",
  tagline: "Birthing Reformers Through Prevailing Prayer & Apostolic Alignment.",
  motto: "THAT JESUS MAY BE GLORIFIED!",
  coreMandate: "ENFORCING THE WILL OF HEAVEN ON EARTH.",
  vision: "Enforcing the will of Heaven on Earth.",
  mission:
    "Birthing reformers through prevailing prayer and apostolic alignment, raising people who demonstrate the Kingdom, power and glory of Jesus Christ.",
  whoWeAre:
    "Grace Breed International Ministries is an apostolic and prophetic ministry committed to birthing reformers through prevailing prayer and apostolic alignment.",
  email: "gracebreedinternational@gmail.com",
  address: "Ebenizer Plaza, after Elrufia Park, Area 1, Abuja, Nigeria.",
  youtube: "https://www.youtube.com/live/z7y-nwpOQD4?si=vKmWrMAFBg9w0N-8",
  logo: "/images/grace-breed-transparent.png",
  logoLarge: "/images/grace-breed-logo.png",
  shareImage: "/images/choir-1.jpg",
  eventFlyer: "/images/grace-breed-official.jpg",
} as const

export type MinistryExpression = {
  slug: string
  number: string
  name: string
  schedule: string
  accent: string
  summary: string
  description: string
  image: string
  registration?: "adullam"
}

export const MINISTRY_EXPRESSIONS: MinistryExpression[] = [
  {
    slug: "prophetic-prayer-force",
    number: "01",
    name: "Prophetic Prayer Force",
    schedule: "Monday to Friday · 6:00 AM – 7:00 AM",
    accent: "PRAYER · PROPHETIC",
    summary: "A daily morning altar of prevailing prayer and prophetic alignment.",
    description:
      "Prophetic Prayer Force gathers believers every weekday morning to seek the face of God, pray the will of Heaven into the earth and receive prophetic direction for the season. It is the daily prayer engine of the ministry.",
    image: "/images/choir-1.jpg",
  },
  {
    slug: "threshold-encounter",
    number: "02",
    name: "Threshold Encounter",
    schedule: "Sundays · 5:00 PM",
    accent: "PRAYER · ENCOUNTER · TRANSFORMATION",
    summary: "A Sunday encounter at the threshold of a new week.",
    description:
      "Threshold Encounter is a Sunday gathering of prayer, encounter and transformation. We come before God at the threshold of a new week, asking Him to move in power and shape us for His purposes.",
    image: "/images/choir-2.jpg",
  },
  {
    slug: "anagkazo-watchers-night",
    number: "03",
    name: "Anagkazo Watchers' Night",
    schedule: "Every third Friday",
    accent: "COMPEL · CONTEND · CONTEST",
    summary: "A monthly night of compelling prayer, holy contention and prophetic contest.",
    description:
      "Anagkazo Watchers' Night is a monthly gathering of watchmen who compel the purposes of God in prayer, contend for the faith and contest every resistance to the will of Heaven. The name Anagkazo speaks of a holy compulsion in prayer.",
    image: "/images/members.jpg",
  },
  {
    slug: "annual-prayer-boot-camp",
    number: "04",
    name: "Annual Prayer Boot Camp",
    schedule: "Every April",
    accent: "TRAINING · PRAYER · REFORM",
    summary: "An annual intensive for prayer warriors, intercessors and reformers.",
    description:
      "The Annual Prayer Boot Camp is our April gathering for focused prayer training, apostolic teaching and spiritual formation. It equips believers to pray with understanding, endurance and Kingdom authority.",
    image: "/images/choir-1.jpg",
  },
  {
    slug: "adullam-prayer-retreat",
    number: "05",
    name: "Adullam Prayer Retreat",
    schedule: "Every December",
    accent: "PRAY · PRESS · PREVAIL",
    summary: "A December retreat for prayer, pressing and prevailing in God's presence.",
    description:
      "Adullam Prayer Retreat is our December gathering for extended prayer, consecration and apostolic alignment. In 2026 we gather for the ADULLAM 12 HOURS PRAYER RETREAT under the theme ADULLAM: PRAY | PRESS | PREVAIL.",
    image: "/images/members.jpg",
    registration: "adullam",
  },
  {
    slug: "outreach-kingdom-impact",
    number: "06",
    name: "Outreach & Kingdom Impact",
    schedule: "Seasonal · Announced by the ministry",
    accent: "SERVICE · COMPASSION · KINGDOM",
    summary: "Practical service and Kingdom impact in communities.",
    description:
      "Outreach & Kingdom Impact expresses the ministry's call to serve people beyond the walls of the church through compassion, practical support and community transformation.",
    image: "/images/members.jpg",
  },
  {
    slug: "media-digital-ministry",
    number: "07",
    name: "Media & Digital Ministry",
    schedule: "Online · Ongoing",
    accent: "BROADCAST · DISCIPLESHIP · REACH",
    summary: "Carrying the apostolic message through media and digital platforms.",
    description:
      "Media & Digital Ministry extends the reach of Grace Breed International through video, digital discipleship and online broadcasts, helping people encounter the ministry and grow in Christ wherever they are.",
    image: "/images/choir-2.jpg",
  },
]

export const GOVERNING_CONVICTIONS = [
  {
    title: "The will of Heaven is enforced through prayer",
    scripture: "Matthew 6:10",
    reference: "Matthew 6:10",
    text: "Thy kingdom come. Thy will be done in earth, as it is in heaven.",
    application:
      "We are called to pray Heaven's agenda into the earth until God's will is established in families, cities and nations.",
  },
  {
    title: "God answers when we call",
    scripture: "Jeremiah 33:3",
    reference: "Jeremiah 33:3",
    text: "Call unto me, and I will answer thee, and shew thee great and mighty things, which thou knowest not.",
    application:
      "Prevailing prayer is not empty religious activity. We call on a God who answers and reveals hidden things.",
  },
  {
    title: "The Spirit of God is the source of divine intelligence",
    scripture: "Job 32:8",
    reference: "Job 32:8",
    text: "But there is a spirit in man: and the inspiration of the Almighty giveth them understanding.",
    application:
      "We do not rely on human wisdom alone. The inspiration of the Almighty gives us understanding for every season.",
  },
  {
    title: "Watchmen must not keep silent",
    scripture: "Isaiah 62:6-7",
    reference: "Isaiah 62:6-7",
    text: "I have set watchmen upon thy walls, O Jerusalem, which shall never hold their peace day nor night...",
    application:
      "We raise watchmen who keep the altar of prayer burning and give God no rest until His purposes are established.",
  },
  {
    title: "Christ gave ministry gifts to mature the saints",
    scripture: "Ephesians 4:11-13",
    reference: "Ephesians 4:11-13",
    text: "And he gave some, apostles; and some, prophets; and some, evangelists; and some, pastors and teachers...",
    application:
      "Apostolic alignment equips believers for the work of ministry and builds the body of Christ into maturity.",
  },
  {
    title: "The earth will be filled with the knowledge of God's glory",
    scripture: "Habakkuk 2:14",
    reference: "Habakkuk 2:14",
    text: "For the earth shall be filled with the knowledge of the glory of the LORD, as the waters cover the sea.",
    application:
      "Our mandate is bigger than one gathering. We labour for a generation that carries the knowledge of God's glory into every sphere.",
  },
] as const

export const ADULLAM_EVENT = {
  slug: "adullam-12-hours-prayer-retreat",
  path: "/events/adullam-12-hours-prayer-retreat",
  title: "ADULLAM 12 HOURS PRAYER RETREAT",
  shortTitle: "Adullam 12 Hours Prayer Retreat",
  theme: "ADULLAM: PRAY | PRESS | PREVAIL",
  startDate: "2026-12-11",
  endDate: "2026-12-12",
  dateLabel: "Friday, 11 December 2026",
  overnightLabel: "6:00 PM Friday, 11 December 2026 — 6:00 AM Saturday, 12 December 2026",
  timeLabel: "6:00 PM – 6:00 AM",
  venue: "National Stadium, Gymnasium",
  address: "National Stadium, Gymnasium, Abuja, Nigeria.",
  city: "Abuja",
  country: "Nigeria",
  timezone: "Africa/Lagos",
  image: SITE.eventFlyer,
  description:
    "Twelve hours of prevailing prayer, apostolic alignment and consecration under the theme ADULLAM: PRAY | PRESS | PREVAIL. Join Grace Breed International Ministries at the National Stadium, Gymnasium, Abuja.",
  registrationOpen: true,
} as const

export const NAV_LINKS = [
  ["Home", "/"],
  ["About", "/about"],
  ["Our Mandate", "/about#mandate"],
  ["Seven Expressions", "/about#expressions"],
  ["Programmes", "/programs"],
  ["Events", "/events"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const

export function isAdullamProgram(slug: string) {
  return slug === "adullam-prayer-retreat"
}

export function expressionForSlug(slug: string) {
  return MINISTRY_EXPRESSIONS.find((expression) => expression.slug === slug)
}
