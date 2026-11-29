/** Products DuoGen builds and runs, shown on /our-products. Add new ones here. */
export type Shot = {
  src: string;
  alt: string;
  /** How to frame it: a laptop browser, a phone, or a waiting-room TV. */
  frame: "browser" | "phone" | "tv";
  /** Address shown in the browser frame. */
  url?: string;
};

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  /** Page title for search engines; defaults to the tagline. */
  seoTitle?: string;
  category: string;
  status: "Live" | "In development";
  url: string;
  /** The "who are you?" choice that leads here. */
  persona: { title: string; description: string };
  summary: string;
  hero: Shot;
  /** Phone view floated over the hero screenshot. */
  mobile?: Shot;
  stats: { value: string; label: string }[];
  steps: { title: string; description: string; shot: Shot }[];
  /** Extra screens shown under "More screens". */
  gallery?: { caption: string; shot: Shot }[];
  highlights: { title: string; description: string }[];
  audience: string[];
  pricing?: {
    name: string; price: string; period: string; note: string; features: string[]; featured?: boolean;
    /** Button text and link; defaults to the free-trial sign-up. */
    cta?: string; href?: string; badge?: string;
  }[];
  /** Text over the closing call to action. */
  closing?: string;
  pricingNote: string;
  faqs: { question: string; answer: string }[];
  stack: string[];
  cta: string;
};

export const products: Product[] = [
  {
    slug: "medqueue",
    name: "MedQueue",
    tagline: "Live OPD token status for clinics and hospitals.",
    seoTitle: "OPD Token & Queue Management Software for Clinics and Hospitals",
    category: "Healthcare · SaaS",
    status: "Live",
    url: "https://medqueue.duogen.in",
    persona: {
      title: "I run a clinic or hospital",
      description: "Doctors, reception and OPD queues",
    },
    summary:
      "MedQueue replaces the crowded OPD waiting area with a live queue on every patient's phone. Reception taps NEXT, and each patient's WhatsApp link shows the token now being served, their own number and roughly how long they'll wait, so they can wait at home instead of the corridor.",
    mobile: { src: "/products/mq-patient.webp", alt: "Patient's phone showing their token and wait time", frame: "phone" },
    hero: { src: "/products/mq-desk.webp", alt: "MedQueue reception desk with the NEXT button, now-serving token and waiting count", frame: "browser", url: "medqueue.duogen.in/desk" },
    stats: [
      { value: "1 tap", label: "to call the next patient" },
      { value: "0 apps", label: "for patients to install" },
      { value: "Live", label: "on every phone and TV" },
    ],
    steps: [
      {
        title: "Reception gives a token",
        description:
          "Type the patient's name and WhatsApp number. MedQueue issues the next token for that doctor and creates a private link for the patient.",
        shot: { src: "/products/mq-desk.webp", alt: "Reception desk: new token form and the NEXT button", frame: "browser", url: "medqueue.duogen.in/desk" },
      },
      {
        title: "Patients watch from their phone",
        description:
          "The link shows the token now being served, their own number, how many are ahead and about how long it will take. It tells them when to leave home and when to be at the clinic.",
        shot: { src: "/products/mq-patient.webp", alt: "Patient's phone: now serving 1, your token 3, about 7 minutes", frame: "phone" },
      },
      {
        title: "Tap NEXT. Everything updates.",
        description:
          "One tap calls the next patient. The desk, every patient's phone and the waiting-room TV update on their own, without patient names on the TV.",
        shot: { src: "/products/mq-tv.webp", alt: "Waiting-room TV showing now-serving numbers for each doctor", frame: "tv" },
      },
    ],
    highlights: [
      { title: "One big NEXT button", description: "Reception calls the next patient with one tap. The desk, the waiting-room TV and every patient card update on their own." },
      { title: "A WhatsApp link per patient", description: "Each token comes with a private link showing the token now being served, their place in line and when to leave home. No app to install." },
      { title: "Wait times that learn", description: "Estimates follow each doctor's real consultation pace, so patients see a time they can plan around." },
      { title: "Reports for the clinic (Pro)", description: "Today's, this week's and this month's patients at a glance: tokens, patients seen, new vs returning, no-shows, wait and consult times, by doctor and by hour. Print it or download it for Excel." },
      { title: "Patient history (Pro)", description: "Type a phone number or name and see every visit of that patient: dates, doctor, token, wait and consult time." },
      { title: "Waiting-room TV", description: "A full-screen display shows the current number for each doctor, without patient names." },
      { title: "Built for many hospitals", description: "Every hospital gets its own private account, doctors and staff. Admins invite reception staff by email." },
      { title: "Undo, breaks and no-shows", description: "Skip a no-show and bring them back later, pause for a break, or undo a mistaken tap." },
    ],
    audience: ["Clinics", "Multi-specialty hospitals", "Diagnostic centres", "Outpatient departments"],
    pricing: [
      {
        name: "Basic",
        price: "Free",
        period: "forever",
        note: "Live OPD for every clinic.",
        features: ["Live OPD tokens and the NEXT button", "WhatsApp link for every patient", "Waiting-room TV screen", "Wait times that learn", "Unlimited doctors and staff"],
        cta: "Start free",
        href: "https://medqueue.duogen.in/signup",
      },
      {
        name: "Pro",
        price: "₹499",
        period: "+ GST / month",
        note: "Everything in Basic, plus reports and patient history.",
        features: [
          "Today, this week and this month at a glance",
          "Reports for any date range, by doctor, day and hour",
          "New vs returning patients, no-shows, wait and consult times",
          "Full visit list: download for Excel or save as PDF",
          "Patient history by phone number or name",
        ],
        featured: true,
        badge: "For clinic owners",
        cta: "Start free, upgrade any time",
        href: "https://medqueue.duogen.in/signup",
      },
    ],
    pricingNote: "Start free with live OPD. Upgrade to Pro from inside MedQueue whenever you want your numbers: it raises a ticket and our team sets you up. Every token you've issued is already there.",
    closing: "Start free today. Upgrade to Pro when you want reports and patient history.",
    faqs: [
      { question: "Do patients need to install an app?", answer: "No. Each patient gets a link on WhatsApp that opens in any phone browser and updates live." },
      { question: "What do I get with Pro?", answer: "Reports on today's, this week's and this month's patients (or any dates you pick), broken down by doctor, day and hour, plus each patient's full visit history. You can print reports or download them for Excel." },
      { question: "How do I upgrade or pay?", answer: "Press Upgrade to Pro inside MedQueue. It raises a support ticket for our team, we reply there with the payment details, and Pro is switched on as soon as the payment arrives. Every new hospital also gets 14 days of Pro free." },
      { question: "If I upgrade later, do I lose old data?", answer: "No. MedQueue keeps every token on the free plan too, so your reports start from your very first day." },
      { question: "Can several receptionists work at once?", answer: "Yes. Every tap is saved as one transaction, so two desks never call the same patient." },
      { question: "Is patient data private?", answer: "Each hospital's data is separate. The TV shows only token numbers, and a patient's link shows only their own token." },
    ],
    stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Cloudflare Workers"],
    cta: "Visit MedQueue",
  },
  {
    slug: "vahan-os",
    name: "Vahan OS",
    tagline: "GST billing and jobcards for garages and service centres.",
    seoTitle: "Garage Billing & Jobcard Software for Workshops in India",
    category: "Automotive · SaaS",
    status: "Live",
    url: "https://vahan-os.duogen.in",
    persona: {
      title: "I run a garage or service centre",
      description: "Workshops, car care and two-wheeler service",
    },
    summary:
      "Vahan OS runs the front desk of a garage. Open a jobcard when a vehicle comes in, track it from complaint to delivery, and turn it into a GST-ready bill in one tap. Parts stock, customers, payments and daily collections stay in one place your whole team can use.",
    mobile: { src: "/products/vahan-mobile.webp", alt: "Vahan OS on a phone: free-trial status and today's collections", frame: "phone" },
    hero: { src: "/products/vahan-dashboard-dark.webp", alt: "Vahan OS dashboard: today's collections, outstanding bills, open jobcards and recent invoices", frame: "browser", url: "vahan-os.duogen.in/app" },
    stats: [
      { value: "14 days", label: "free trial, no card" },
      { value: "GST-ready", label: "tax invoices in seconds" },
      { value: "5 logins", label: "for your whole team" },
    ],
    steps: [
      {
        title: "Vehicle in: open a jobcard",
        description:
          "Pick or add the customer and vehicle, note the complaints, odometer, work type and insurance. Every jobcard shows on a board: open, in progress or closed, with stuck vehicles flagged.",
        shot: { src: "/products/vahan-jobcards.webp", alt: "Jobcards board with open and in-progress vehicles", frame: "browser", url: "vahan-os.duogen.in/app/jobcards" },
      },
      {
        title: "Work done: make the bill",
        description:
          "Turn the jobcard into a bill. Add parts and labour from your catalog, or create a new one without leaving the bill. GST, CGST and SGST are worked out for you, and stock goes down on its own.",
        shot: { src: "/products/vahan-invoice-doc.webp", alt: "GST tax invoice with parts, labour and tax summary", frame: "browser", url: "vahan-os.duogen.in/app/invoices" },
      },
      {
        title: "Get paid and see the numbers",
        description:
          "Send the bill on WhatsApp or print it, mark it paid by cash, UPI, card or bank, and watch today's collections, outstanding amounts and your top parts and labour.",
        shot: { src: "/products/vahan-insights.webp", alt: "Insights: collections, top parts and labour, workshop status", frame: "browser", url: "vahan-os.duogen.in/app/insights" },
      },
    ],
    gallery: [
      { caption: "Bill with parts and labour, and create a missing part without leaving it", shot: { src: "/products/vahan-invoice-form.webp", alt: "New invoice form", frame: "browser", url: "vahan-os.duogen.in/app/invoices/new" } },
      { caption: "Every bill, searchable by customer, vehicle or phone", shot: { src: "/products/vahan-invoices.webp", alt: "Invoices list", frame: "browser", url: "vahan-os.duogen.in/app/invoices" } },
      { caption: "Printable jobcard for the workshop floor", shot: { src: "/products/vahan-jobcard-doc.webp", alt: "Jobcard document", frame: "browser", url: "vahan-os.duogen.in/app/jobcards" } },
      { caption: "Parts and labour catalog with stock", shot: { src: "/products/vahan-catalog.webp", alt: "Parts and labour catalog", frame: "browser", url: "vahan-os.duogen.in/app/catalog" } },
    ],
    highlights: [
      { title: "GST and non-GST bills", description: "Tax invoices with HSN/SAC, CGST and SGST, or simple estimates. Print, save as PDF or share on WhatsApp." },
      { title: "Jobcards with a status board", description: "Complaints, odometer, work type and insurance on every jobcard, with alerts for vehicles stuck for days." },
      { title: "Parts, labour and stock", description: "A catalog of parts and labour with rates and GST. Stock goes down with each bill and comes back if a bill is cancelled." },
      { title: "Customers and vehicles", description: "Every customer's vehicles, bills and jobcards in one place. Find anyone by name, phone or vehicle number." },
      { title: "Your whole team", description: "Up to 5 logins per garage. Staff do the daily work; only the owner changes settings, plans and the team." },
      { title: "Quick PIN unlock", description: "Sign in once, then unlock with a 6-digit PIN. The app locks itself when the counter is left idle." },
    ],
    audience: ["Car garages", "Two-wheeler service centres", "Multi-brand workshops", "Car care and detailing"],
    pricing: [
      {
        name: "Billing",
        price: "₹499",
        period: "+ GST / month",
        note: "Everything to bill your customers.",
        features: ["GST & non-GST invoices", "Parts & labour catalog with stock", "Customers & vehicles", "Branches, PDF, print & WhatsApp", "5 logins"],
      },
      {
        name: "Billing + Jobcard",
        price: "₹799",
        period: "+ GST / month",
        note: "Run the whole workshop.",
        features: ["Everything in Billing", "Jobcards with complaints & status board", "Stuck-vehicle alerts & insights", "Turn a jobcard into a bill", "5 logins"],
        featured: true,
      },
    ],
    pricingNote: "Both plans start with a 14-day free trial. Change plans any time.",
    faqs: [
      { question: "How does the free trial work?", answer: "Sign up with your garage name and you can use everything in your plan for 14 days. No card is needed to start." },
      { question: "Can my staff use it?", answer: "Yes. Each garage gets 5 logins, owner included. The owner adds staff from the Team page." },
      { question: "Does it work on a phone?", answer: "Yes, it works in any phone browser, though a laptop or tablet at the counter is best for billing." },
      { question: "Can I bill without GST?", answer: "Yes. Choose a GST tax invoice or a simple non-GST bill for each customer." },
    ],
    stack: ["Next.js", "React", "TypeScript", "Neon Postgres", "Neon Auth", "Cloudflare Workers"],
    cta: "Start free trial",
  },
];

export const productBySlug = (slug: string) => products.find((p) => p.slug === slug);
