/* Images are served as static files from /public so they are cached by the
   CDN and never base64-inlined into the HTML document. This keeps the initial
   HTML payload small and lets the browser fetch/lazy-load them in parallel. */
export const IMG = {
  heroWorship: "/images/hero-worship.jpg",
  pastor: "/images/pastor.jpg",
  community: "/images/community.jpg",
  churchBuilding: "/images/church-building.jpg",
};

export const CHURCH = {
  name: "Penuel Pentecostal Church",
  shortName: "Penuel PC",
  tagline: "We meet God face to face",
  verse: "For there I saw God face to face, and yet my life was spared.",
  verseRef: "Genesis 32:30 (KJV)",
  established: 1998,
  address: "24 Grace Avenue, City Centre · P.O. Box 112",
  phone: "+254 700 123 456",
  email: "hello@penuelchurch.org",
  prayerEmail: "prayer@penuelchurch.org",
};

export const TICKER = [
  "Come as you are",
  "Bring the kids",
  "We pray for each other by name",
  "Nobody here has it all figured out",
  "You're welcome, honestly",
];

export const SERVICES = [
  {
    day: "Sunday",
    time: "08:00",
    name: "Prayer & Bible Study",
    desc: "A quiet start before the building fills up. We read a passage, talk about what it means, and pray. Usually about forty of us.",
  },
  {
    day: "Sunday",
    time: "10:00",
    name: "Main Service & Communion",
    desc: "Singing, prayer, a sermon you can actually follow, and communion. Around ninety minutes. Nobody minds if the babies are loud.",
    featured: true,
  },
  {
    day: "Wednesday",
    time: "19:00",
    name: "Midweek Prayer",
    desc: "Bring whatever you're carrying — a job hunt, a diagnosis, a child you're worried about. We pray with you, not just for you.",
  },
  {
    day: "Friday",
    time: "19:30",
    name: "Youth Night",
    desc: "The young people run this one themselves. Loud music, hard questions, and food afterwards. Ages 15 to 30.",
  },
];

export const STATS = [
  { value: 27, suffix: "", label: "Years since the first meeting" },
  { value: 12, suffix: "", label: "Congregations in the region" },
  { value: 2000, suffix: "+", label: "People who call this home" },
];

export const DOCTRINES = [
  {
    icon: "book",
    title: "The Bible",
    text: "We take the Bible as God's word — trustworthy, and the thing we measure everything else against, including ourselves.",
    verse: "All Scripture is given by inspiration of God. — 2 Timothy 3:16",
  },
  {
    icon: "cross",
    title: "One God, Three Persons",
    text: "Father, Son, and Holy Spirit. One God, not three. We don't pretend to fully understand it, but we believe it and we worship Him.",
    verse: "…baptizing them in the name of the Father and of the Son and of the Holy Ghost. — Matthew 28:19",
  },
  {
    icon: "heart",
    title: "Saved by Grace",
    text: "You can't earn your way in. Nobody here did. Salvation is a gift from God through faith in what Jesus already finished.",
    verse: "For by grace are ye saved through faith; and that not of yourselves. — Ephesians 2:8",
  },
  {
    icon: "dove",
    title: "Baptism in the Holy Spirit",
    text: "We believe every believer can be filled with the Holy Spirit, and that speaking in tongues often follows. It's a gift, never a test of who's more spiritual.",
    verse: "And they were all filled with the Holy Ghost, and began to speak with other tongues. — Acts 2:4",
  },
  {
    icon: "flame",
    title: "The Gifts of the Spirit",
    text: "Prophecy, healing, tongues, wisdom — we believe God still gives these, and that they're for building up the church, not showing off.",
    verse: "But the manifestation of the Spirit is given to every man to profit withal. — 1 Corinthians 12:7",
  },
  {
    icon: "people",
    title: "The Church & Communion",
    text: "The church is people, not a building. We gather every Sunday and share the bread and cup to remember what Jesus did.",
    verse: "Do this in remembrance of me. — Luke 22:19",
  },
  {
    icon: "hands",
    title: "Healing",
    text: "We pray for the sick and we believe God heals. We also sit with people He hasn't healed yet, and we keep praying.",
    verse: "With his stripes we are healed. — 1 Peter 2:24",
  },
  {
    icon: "sun",
    title: "Jesus Is Coming Back",
    text: "He said He would return, and we believe Him. It changes how we spend our time and who we bother to love.",
    verse: "…and the dead in Christ shall rise first. — 1 Thessalonians 4:16",
  },
  {
    icon: "star",
    title: "Life After This",
    text: "Death isn't the end of the story for anyone who belongs to Christ. That hope is why we can bury our people singing.",
    verse: "I am the resurrection, and the life. — John 11:25",
  },
];

export const TIMELINE = [
  {
    year: "1998",
    title: "A prayer in a sitting room",
    text: "Penuel began with a small group of believers meeting in a rented house on Grace Avenue. They prayed, opened the Bible, sang together, and trusted God for the next Sunday.",
  },
  {
    year: "2003",
    title: "A first home for worship",
    text: "The church raised its first simple meeting hall, a modest place that quickly became full of songs, children, testimonies, and neighbours finding their way in.",
  },
  {
    year: "2009",
    title: "Young people found their voice",
    text: "Friday nights became a space for young people to worship freely, ask honest questions, and discover that faith belongs to their generation too.",
  },
  {
    year: "2014",
    title: "Love moved beyond the walls",
    text: "The first outreach trip carried food, prayer, and basic health support into nearby communities. That year also began our small but steady education support fund.",
  },
  {
    year: "2019",
    title: "New congregations grew",
    text: "Families who had been part of Penuel began gathering in new places. What started as home prayers became worshipping communities with their own local life.",
  },
  {
    year: "2024",
    title: "A larger table",
    text: "The new sanctuary gave us more room for worship, teaching, weddings, funerals, exams, and community care. It is a larger room, but still the same family table.",
  },
];

export const LEADERSHIP = [
  {
    name: "Pastor Emmanuel Okafor",
    role: "Senior Pastor",
    note: "Has been preaching for thirty-eight years and still writes his sermons by hand. Available most afternoons if you want to talk.",
    initials: "EO",
    photo: IMG.pastor,
  },
  {
    name: "Pastor Grace Adeyemi",
    role: "Worship & Women's Fellowship",
    note: "Leads the choir and the women's group. Will absolutely put you on the singing rota if you let her.",
    initials: "GA",
  },
  {
    name: "Pastor Samuel Mensah",
    role: "Youth",
    note: "Runs Friday nights and the annual camp. Believes no question about faith is too rude to ask out loud.",
    initials: "SM",
  },
  {
    name: "Elder Daniel Kimaro",
    role: "Outreach & Missions",
    note: "Plans the outreach trips and keeps the van running. Knows every road in the district by memory.",
    initials: "DK",
  },
  {
    name: "Sister Ruth Njeri",
    role: "Education & Scholarships",
    note: "Looks after the school fees fund and the children's classes. Keeps records nobody can argue with.",
    initials: "RN",
  },
  {
    name: "Elder Peter Banda",
    role: "Media",
    note: "Records every sermon and gets it on air Sunday mornings. Also fixes the microphones, which is the harder job.",
    initials: "PB",
  },
];

export const MINISTRIES = [
  {
    icon: "note",
    title: "The Choir",
    tag: "Sundays · 10:00 AM",
    desc: "About forty voices and a band. There's no audition — if you can hold a tune, or you're willing to learn, come to Thursday practice at 6.",
  },
  {
    icon: "flame",
    title: "Youth · Friday Nights",
    tag: "Fridays · 7:30 PM",
    desc: "Ages 15 to 30. Music, Bible study, camps, and long conversations that run past closing time. Run by the young people themselves.",
  },
  {
    icon: "people",
    title: "Children's Church",
    tag: "Sundays · during service",
    desc: "Classes for ages 0 to 14 with vetted, trained volunteers. Songs, stories, and a lot of glue. Parents collect from the same door they dropped off at.",
  },
  {
    icon: "leaf",
    title: "Women's Fellowship",
    tag: "Second Saturday · 9:00 AM",
    desc: "Prayer, Bible study, and honest conversation over tea. There's a quiet support circle for new mothers, widows, and anyone going through it.",
  },
  {
    icon: "shield",
    title: "Men's Fellowship",
    tag: "Fourth Saturday · 7:00 AM",
    desc: "An early start, deliberately. Prayer, a passage, and men talking straight about work, money, marriage, and faith.",
  },
  {
    icon: "hands",
    title: "Prayer Team",
    tag: "Wednesdays · 7:00 PM",
    desc: "The people who pray for this church by name every week. If you want someone to pray with you privately, they'll make time.",
  },
  {
    icon: "radio",
    title: "Radio & Recordings",
    tag: "Sundays · 11:00 AM on air",
    desc: "Sunday's sermon goes out on local radio and into the archive. Free to listen to, free to share, no sign-up.",
  },
  {
    icon: "globe",
    title: "Outreach & New Believers",
    tag: "Ongoing",
    desc: "Home visits, hospital visits, and a nine-month class for anyone new to the faith who wants to start at the beginning.",
  },
];

export const IMPACT = [
  { icon: "book", stat: "15,000", label: "Bibles handed out since 2014" },
  { icon: "jar", stat: "42", label: "Outreach trips, and about 28,000 meals served" },
  { icon: "heart", stat: "3,100+", label: "Free health checks at our twelve clinic days" },
  { icon: "people", stat: "60", label: "Children sponsored every term" },
  { icon: "star", stat: "95", label: "Students helped through university" },
  { icon: "sun", stat: "3", label: "Boreholes finished in villages nearby" },
];

export const SERMONS = [
  {
    day: "22",
    month: "JUN",
    title: "Wrestling All Night",
    scripture: "Genesis 32:24–30",
    preacher: "Pastor Emmanuel Okafor",
  },
  {
    day: "15",
    month: "JUN",
    title: "Filled, and Filled Again",
    scripture: "Acts 2:1–4, 38–41",
    preacher: "Elder Daniel Kimaro",
  },
  {
    day: "08",
    month: "JUN",
    title: "What Enough Feels Like",
    scripture: "Psalm 23:1–6",
    preacher: "Pastor Grace Adeyemi",
  },
];

export const EVENTS_AND_ANNOUNCEMENTS = [
  {
    day: "12",
    month: "JUL",
    title: "Annual Worship & Praise Night",
    type: "Upcoming Event",
    time: "18:00 – 21:00",
    detail: "Main Sanctuary · All congregations gathering for a night of praise and prayer.",
  },
  {
    day: "20",
    month: "JUL",
    title: "Community Outreach & Health Day",
    type: "Outreach Event",
    time: "09:00 – 15:00",
    detail: "Grace Avenue Grounds · Free health checkups, food parcel distribution, and prayer.",
  },
  {
    day: "28",
    month: "JUL",
    title: "Youth Fire Fellowship & Camp Sign-up",
    type: "Announcement",
    time: "17:30 – 20:00",
    detail: "Ages 15–30 · Register after Sunday service at the welcome desk or youth hall.",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "I came to Penuel carrying many questions about God and about my own life. During prayer, I understood that Jesus was not far from me — He was calling me. I received Him that day, and since then I have been learning to walk with Him step by step.",
    name: "NGIRIMANA Methode",
    role: "Received Jesus at Penuel",
  },
  {
    quote:
      "I came here in 2011 owing money I couldn't talk about to anyone. Nobody fixed it for me. What they did was sit with me every Wednesday until I could face it. That turned out to be the thing I actually needed.",
    name: "BATAMULIZA Jackline",
    role: "Member since 2011",
  },
];

export const VALUES = [
  {
    icon: "book",
    title: "The Word",
    verse: "\u201cYour word is a lamp unto my feet.\u201d — Psalm 119:105",
    text: "We preach through whole passages, including the awkward ones. If we say it, we should be able to show you where it comes from.",
  },
  {
    icon: "hands",
    title: "Prayer",
    verse: "\u201cPray without ceasing.\u201d — 1 Thessalonians 5:17",
    text: "We pray about everything, out loud, often badly. It's the habit that has held this church together longest.",
  },
  {
    icon: "people",
    title: "Each Other",
    verse: "\u201cAnd they continued steadfastly… in fellowship.\u201d — Acts 2:42",
    text: "We show up at hospitals, weddings, and funerals. If you go missing for three weeks, someone will call you.",
  },
  {
    icon: "flame",
    title: "Honesty",
    verse: "\u201cBe ye holy; for I am holy.\u201d — 1 Peter 1:16",
    text: "Living God's way, and admitting plainly when we don't. This is not a place where you have to pretend you're fine.",
  },
  {
    icon: "gift",
    title: "Generosity",
    verse: "\u201cGod loveth a cheerful giver.\u201d — 2 Corinthians 9:7",
    text: "Give what you can, when you can. The books are read out every quarter, down to the last shilling.",
  },
  {
    icon: "heart",
    title: "Service",
    verse: "\u201cAs I have done for you, so should ye do.\u201d — John 13:14",
    text: "Everyone stacks chairs, including the pastors. It's a small thing that says most of what we mean.",
  },
];

export const OBJECTIVES = [
  {
    text: "To help people meet Jesus and keep following Him, for the long haul, not just the first week.",
    verse: "Matthew 28:19–20",
  },
  {
    text: "To be a church that prays together, reads together, and knows each other's names.",
    verse: "Acts 2:42–47",
  },
  {
    text: "To take the good news outside these walls, to people nobody else is going to.",
    verse: "Mark 16:15",
  },
  {
    text: "To look after the sick, the grieving, the out-of-work, and the children who fall through the gaps.",
    verse: "Isaiah 61:1–2",
  },
  {
    text: "To be genuinely useful to this neighbourhood, whether or not anyone joins us on Sunday.",
    verse: "Matthew 25:35–40",
  },
];

export const FAITH_STATEMENT = [
  {
    head: "God",
    text: "We believe in one God who has always existed as Father, Son, and Holy Spirit — the maker of heaven and earth, and of everyone reading this. (Matthew 28:19; John 10:30)",
  },
  {
    head: "The Bible",
    text: "We believe the Bible is God's word, reliable and complete, and that it is enough to lead a person to salvation and to guide a whole life. (2 Timothy 3:16–17)",
  },
  {
    head: "People and Sin",
    text: "We believe everyone has sinned and fallen short, and that no amount of good behaviour settles that account. This includes everyone leading this church. (Romans 3:23; 6:23)",
  },
  {
    head: "Jesus",
    text: "We believe Jesus was born of a virgin, lived without sin, died on a cross in our place, rose from the dead on the third day, and is alive now. (1 Corinthians 15:3–4)",
  },
  {
    head: "Salvation",
    text: "We believe a person is saved by grace, through faith in what Jesus did — not by works, background, or effort — and is then changed by the Holy Spirit over time. (Ephesians 2:8–9)",
  },
  {
    head: "The Holy Spirit",
    text: "We believe the Holy Spirit is at work today: filling believers, giving gifts to the church, comforting, correcting, and making people new. (Acts 1:8; 2:4; 1 Corinthians 12:7–11)",
  },
  {
    head: "The Church",
    text: "We believe the church is people, gathered locally to worship, learn, share communion, and look after one another — led by a senior pastor and a council of elders. (Matthew 16:18; Acts 20:28)",
  },
  {
    head: "What Comes Next",
    text: "We believe Jesus will return, the dead will rise, and those who belong to Him will be with Him for good. That hope shapes how we live now. (Titus 2:13; John 11:25–26)",
  },
];

export const FAQS = [
  {
    q: "What should I wear?",
    a: "Whatever you own. You'll see suits and you'll see jeans on the same row. Nobody is checking, and if anyone ever makes you feel otherwise, please tell a pastor.",
  },
  {
    q: "Do I have to stand up or say anything?",
    a: "No. You can sit through the whole thing and not sing a word. Nobody will single you out, ask you to introduce yourself, or make you stand up as a visitor. We promise.",
  },
  {
    q: "What actually happens on a Sunday?",
    a: "About ninety minutes: twenty-five minutes of singing, some prayer, a thirty-minute sermon, and communion. Children go to their classes partway through. It ends by 12:30 and there's tea afterwards.",
  },
  {
    q: "Is my information kept private?",
    a: "Yes. This site has no trackers and no third-party code, so nothing about your visit is shared with anyone. Whatever you tell us in a message or in person stays with the pastoral team unless you ask us to pass it on.",
  },
  {
    q: "Can someone pray for me or my family?",
    a: "Of course. Come to Wednesday prayer, write to us, or catch any pastor after the service. You don't need to explain everything, and you don't need to be a member.",
  },
  {
    q: "How do I give, and where does the money go?",
    a: "There's a box at the back and an office open on weekdays. Every quarter the accounts are read out to the whole church — what came in, what went where. Ask any question you like about them.",
  },
];

export const VISIT_STEPS = [
  {
    step: "01",
    title: "Get here around 9:45",
    text: "That gives you time to park in the courtyard, find a seat you like, and settle before the singing starts. Sitting at the back is completely fine.",
  },
  {
    step: "02",
    title: "Do what feels natural",
    text: "Stand if people stand and you want to. Stay seated if you don't. There's no script for a first visit, and nobody is watching you.",
  },
  {
    step: "03",
    title: "Leave a number, or don't",
    text: "There's a card on the seat. Fill it in and someone will call you this week. Leave it blank and you can come back next Sunday just as anonymously.",
  },
];

export const VISIT_NOTES = [
  "Free parking in the courtyard and along Grace Avenue",
  "Nursery for under-fives — just ask at the welcome desk",
  "Sermons preached in the local language and English",
  "Done by 12:30, with tea and mandazi afterwards",
];

export const SAFETY = [
  {
    icon: "shield",
    title: "Encrypted connection",
    text: "Everything between your device and this page is encrypted.",
  },
  {
    icon: "check",
    title: "No tracking",
    text: "No analytics, no advertising cookies, no third-party scripts. None.",
  },
  {
    icon: "mail",
    title: "Messages stay with us",
    text: "What you send is read by our pastoral team and nobody else.",
  },
  {
    icon: "book",
    title: "Nothing loads from elsewhere",
    text: "Every image, font, and line of code is served from here alone.",
  },
];
