/** Products DuoGen builds and runs, shown on /our-projects. Add new ones here. */
export type Project = {
  slug: string;
  name: string;
  tagline: string;
  category: string;
  status: "Live" | "In development";
  url?: string;
  summary: string;
  highlights: { title: string; description: string }[];
  audience: string[];
  stack: string[];
};

export const projects: Project[] = [
  {
    slug: "medqueue",
    name: "MedQueue",
    tagline: "Live OPD token status for clinics and hospitals.",
    category: "Healthcare · SaaS",
    status: "Live",
    url: "https://medqueue.duogen.in",
    summary:
      "MedQueue replaces the crowded OPD waiting area with a live queue on every patient's phone. Reception taps NEXT, and each patient's WhatsApp link shows the token now being served, their own number and roughly how long they'll wait, so they can wait at home instead of the corridor.",
    highlights: [
      {
        title: "One big NEXT button",
        description: "Reception calls the next patient with one tap. The desk, the waiting-room TV and every patient card update on their own.",
      },
      {
        title: "A WhatsApp link per patient",
        description: "Each token comes with a private link showing the token now being served, their place in line and when to leave home. No app to install.",
      },
      {
        title: "Wait times that learn",
        description: "Estimates follow each doctor's real consultation pace, so patients see a time they can plan around.",
      },
      {
        title: "Built for many hospitals",
        description: "Every hospital gets its own private account, doctors and staff. Admins invite reception staff by email.",
      },
      {
        title: "Waiting-room TV",
        description: "A full-screen display shows the current number for each doctor, without patient names.",
      },
      {
        title: "Undo, breaks and no-shows",
        description: "Skip a no-show and bring them back later, pause for a break, or undo a mistaken tap.",
      },
    ],
    audience: ["Clinics", "Multi-specialty hospitals", "Diagnostic centres", "Outpatient departments"],
    stack: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "Cloudflare Workers"],
  },
];
