// ============================================
// DATA PART 2: Study Materials, Chatbot, Roadmaps, Config
// ============================================

const STUDY_MATERIALS = {
  "Quantitative Aptitude": {
    icon: "🔢",
    topics: ["Number System","Percentage","Profit & Loss","Time & Work","Time & Distance","Algebra","Geometry","DI"],
    resources: [
      { type: "book", name: "RS Aggarwal — Quantitative Aptitude", link: "#" },
      { type: "youtube", name: "Adda247 — Complete Quant", link: "https://youtube.com/@adda247" },
      { type: "youtube", name: "Khan Sir — Math Tricks", link: "https://youtube.com/@khansirofficial" },
      { type: "platform", name: "Testbook Practice", link: "https://testbook.com" }
    ]
  },
  "Reasoning Ability": {
    icon: "🧩",
    topics: ["Coding-Decoding","Blood Relations","Syllogism","Seating Arrangement","Puzzles","Series","Analogy"],
    resources: [
      { type: "book", name: "RS Aggarwal — Verbal & Non-Verbal Reasoning", link: "#" },
      { type: "youtube", name: "Exampur — Reasoning Tricks", link: "https://youtube.com/@exampur" },
      { type: "platform", name: "Gradeup Reasoning Tests", link: "https://gradeup.co" }
    ]
  },
  "English Language": {
    icon: "📝",
    topics: ["Reading Comprehension","Grammar","Vocabulary","Error Detection","Sentence Improvement","Para Jumbles"],
    resources: [
      { type: "book", name: "Wren & Martin — English Grammar", link: "#" },
      { type: "youtube", name: "Adda247 — English", link: "https://youtube.com/@adda247" },
      { type: "platform", name: "Grammarly Blog", link: "https://grammarly.com/blog" }
    ]
  },
  "General Knowledge": {
    icon: "🌍",
    topics: ["Indian History","Geography","Polity","Economy","Science","Current Affairs","Sports"],
    resources: [
      { type: "book", name: "Lucent GK — Complete Book", link: "#" },
      { type: "youtube", name: "StudyIQ — Daily Current Affairs", link: "https://youtube.com/@studyiq" },
      { type: "youtube", name: "Khan Sir — GK/GS", link: "https://youtube.com/@khansirofficial" },
      { type: "platform", name: "GKToday.in", link: "https://www.gktoday.in" }
    ]
  }
};

const PLATFORMS = [
  { name: "Sarkari Result", link: "https://www.sarkariresult.com", description: "Latest Govt job notifications", icon: "🔔" },
  { name: "FreeJobAlert", link: "https://www.freejobalert.com", description: "Free job alerts", icon: "📢" },
  { name: "Testbook", link: "https://testbook.com", description: "Mock tests & preparation", icon: "📖" },
  { name: "Adda247", link: "https://www.adda247.com", description: "Exam preparation", icon: "🎓" },
  { name: "Unacademy", link: "https://unacademy.com", description: "Online learning", icon: "🖥️" }
];

const CHATBOT_INTENTS = [
  { patterns: ["hello","hi","hey","namaste"], response: "Hello! 👋 I can help you find government jobs. Try:\n• \"What jobs for B.Tech?\"\n• \"I am 10th pass\"\n• \"Tell me about SSC CGL\"\n• \"How to prepare for banking?\"" },
  { patterns: ["10th","tenth","matric","10th pass"], response: null, action: "filter", filterParams: { qualification: "10th" } },
  { patterns: ["inter","12th","intermediate","+2"], response: null, action: "filter", filterParams: { qualification: "12th" } },
  { patterns: ["degree","graduate","graduation"], response: null, action: "filter", filterParams: { qualification: "degree" } },
  { patterns: ["b.tech","btech","engineering"], response: null, action: "filter", filterParams: { qualification: "b.tech" } },
  { patterns: ["b.sc","bsc","science"], response: null, action: "filter", filterParams: { qualification: "b.sc" } },
  { patterns: ["b.com","bcom","commerce"], response: null, action: "filter", filterParams: { qualification: "b.com" } },
  { patterns: ["banking","bank","ibps","sbi"], response: "🏦 **Banking Exams:**\n• IBPS PO (Degree, 20-30)\n• IBPS Clerk (Degree, 20-28)\n• SBI PO (Degree, 21-30)\n• RBI Grade B (Degree, 21-30)\n\nFocus on Quant, Reasoning & Current Affairs!" },
  { patterns: ["ssc","staff selection"], response: "📋 **SSC Exams:**\n• MTS (10th, 18-25)\n• CHSL (12th, 18-27)\n• CGL (Degree, 18-32)\n• JE (B.Tech, 18-32)\n\nRS Aggarwal books are gold!" },
  { patterns: ["railway","rrb","train"], response: "🚂 **Railway Exams:**\n• Group D (10th, 18-33)\n• NTPC (12th+, 18-33)\n• ALP (12th+ITI, 18-30)\n\nLargest vacancies in India!" },
  { patterns: ["defence","army","navy","nda","cds"], response: "🎖️ **Defence:**\n• NDA — 12th PCM, Male (16.5-19.5)\n• CDS — Degree (19-25)\n• AFCAT — Degree/B.Tech (20-26)\n• Navy SSR — 12th PCM, Male (17-20)\n\nPhysical fitness is essential!" },
  { patterns: ["upsc","ias","ips","civil services"], response: "👑 **UPSC CSE:**\nMost prestigious exam!\n• Degree required, age 21-32\n• IAS, IPS, IFS, IRS\n• Salary: ₹56K – ₹2.5L\n\nNeeds 1-2 years preparation. Start with NCERT!" },
  { patterns: ["salary","pay","kitna milega"], response: "💰 **Salaries:**\n• SSC MTS: ₹18-22K\n• SSC CGL: ₹35-65K\n• Banking PO: ₹42-58K\n• UPSC IAS: ₹56K-2.5L\n• RBI Grade B: ₹65-85K\n\nPlus DA, HRA, Pension!" },
  { patterns: ["prepare","study","tips","strategy"], response: "📖 **Preparation Strategy:**\n1. Know syllabus & cutoff\n2. RS Aggarwal (Quant/Reasoning)\n3. Lucent GK\n4. Previous year papers\n5. Daily mock tests\n6. Current affairs (StudyIQ YouTube)\n\nConsistency > Intensity!" },
  { patterns: ["age","age limit","relaxation"], response: "📋 **Age Relaxation:**\n• General: No relaxation\n• OBC: +3 years\n• SC/ST: +5 years\n• PwD: +10 years\n• Defence: Usually no relaxation" },
  { patterns: ["thank","thanks"], response: "You're welcome! 😊 All the best! 🇮🇳\nConsistency beats intensity. Never give up!" },
  { patterns: ["help","what can you do"], response: "🤖 I help with:\n1. Find jobs by qualification\n2. Exam details\n3. Preparation tips\n4. Salary info\n5. Age limits\n\nJust type your question!" }
];

const ROADMAP_TEMPLATES = {
  "10th": [
    { step: 1, age: "15-17", title: "Immediate Options", action: "Apply for Railway Group D, SSC MTS, Police Constable", icon: "🎯" },
    { step: 2, age: "17-18", title: "Continue Education", action: "Complete 12th. Choose MPC for Defence, BiPC for Medical.", icon: "📖" },
    { step: 3, age: "18+", title: "Apply Now", action: "SSC MTS, Railway Group D, FCI Watchman", icon: "📝" },
    { step: 4, age: "18-20", title: "Next Goal", action: "Complete 12th → unlock CHSL, NDA, NTPC", icon: "🚀" }
  ],
  "inter_mpc": [
    { step: 1, age: "16-19", title: "Defence NOW!", action: "NDA (if male), Navy SSR/AA. Don't miss strict age limit!", icon: "🎖️" },
    { step: 2, age: "18+", title: "SSC & Railway", action: "SSC CHSL, Railway NTPC, Railway ALP", icon: "📝" },
    { step: 3, age: "18-21", title: "Higher Education", action: "Pursue B.Tech/B.Sc → GATE for PSU jobs", icon: "🎓" },
    { step: 4, age: "21+", title: "Graduate Level", action: "SSC CGL, Banking, UPSC, CDS — all doors open!", icon: "👑" }
  ],
  "inter_bipc": [
    { step: 1, age: "17-18", title: "Current Options", action: "SSC CHSL, Railway NTPC. Consider Nursing/Pharmacy.", icon: "🎯" },
    { step: 2, age: "18-21", title: "Higher Education", action: "B.Sc Biology/Nursing/Pharmacy for specialized jobs", icon: "🎓" },
    { step: 3, age: "21+", title: "After Degree", action: "SSC CGL, Banking, UPSC, Teaching (CTET)", icon: "📝" },
    { step: 4, age: "25+", title: "Long-term", action: "UPSC / State PSC for top positions", icon: "👑" }
  ],
  "inter_mec": [
    { step: 1, age: "17-18", title: "Current Options", action: "SSC CHSL, Railway NTPC", icon: "🎯" },
    { step: 2, age: "18-21", title: "Higher Education", action: "B.Com / BBA for banking & commerce jobs", icon: "🎓" },
    { step: 3, age: "21+", title: "Banking & SSC", action: "IBPS PO/Clerk, SBI PO, SSC CGL", icon: "🏦" },
    { step: 4, age: "25+", title: "Premium Goals", action: "RBI Grade B, UPSC, State PSC", icon: "👑" }
  ],
  "degree": [
    { step: 1, age: "21+", title: "Start Applying!", action: "SSC CGL, IBPS PO/Clerk, SBI PO", icon: "🎯" },
    { step: 2, age: "21-25", title: "Defence Option", action: "CDS for Army/Navy/AF. AFCAT for Air Force.", icon: "⚔️" },
    { step: 3, age: "21-30", title: "Banking Career", action: "IBPS PO, SBI PO, RBI Grade B", icon: "🏦" },
    { step: 4, age: "21-32", title: "Ultimate Goal", action: "UPSC CSE — IAS/IPS. 1-2 years preparation.", icon: "👑" }
  ],
  "b.tech": [
    { step: 1, age: "21+", title: "Engineering Jobs", action: "SSC JE, Railway JE, State JE exams", icon: "⚙️" },
    { step: 2, age: "21+", title: "GATE Exam", action: "GATE → PSU (NTPC, BHEL, ONGC, ISRO, DRDO)", icon: "🔬" },
    { step: 3, age: "21-30", title: "General Exams", action: "SSC CGL, Banking, AFCAT", icon: "📝" },
    { step: 4, age: "21-32", title: "Top Goal", action: "UPSC CSE (IAS) or IES — most prestigious", icon: "👑" }
  ],
  "b.sc": [
    { step: 1, age: "21+", title: "Start Now", action: "SSC CGL, Banking, State PSC", icon: "🎯" },
    { step: 2, age: "21-30", title: "Teaching Career", action: "CTET/TET for govt schools. B.Ed needed.", icon: "📚" },
    { step: 3, age: "21-25", title: "Defence", action: "CDS, AFCAT (Technical Branch)", icon: "🎖️" },
    { step: 4, age: "21-32", title: "Premium Goal", action: "UPSC with Science optional — very scoring!", icon: "👑" }
  ]
};

const QUALIFICATIONS = [
  { value: "10th", label: "10th Pass (SSC/Matric)", icon: "📄" },
  { value: "12th", label: "12th / Intermediate", icon: "📃" },
  { value: "degree", label: "Degree (BA/B.Com/BBA)", icon: "🎓" },
  { value: "b.tech", label: "B.Tech / Engineering", icon: "⚙️" },
  { value: "b.sc", label: "B.Sc (Science)", icon: "🔬" },
  { value: "b.com", label: "B.Com (Commerce)", icon: "📊" }
];

const STREAMS = {
  "12th": [
    { value: "mpc", label: "MPC (Math, Physics, Chemistry)", icon: "📐" },
    { value: "bipc", label: "BiPC (Biology, Physics, Chemistry)", icon: "🧬" },
    { value: "mec", label: "MEC (Math, Economics, Commerce)", icon: "📈" },
    { value: "cec", label: "CEC (Civics, Economics, Commerce)", icon: "⚖️" },
    { value: "all", label: "Other / General", icon: "📋" }
  ]
};

const CATEGORIES = [
  { value: "General", label: "General" },
  { value: "OBC", label: "OBC" },
  { value: "SC", label: "SC" },
  { value: "ST", label: "ST" },
  { value: "EWS", label: "EWS" }
];

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" }
];
