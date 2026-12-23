export type Stage = "Applied" | "Screening" | "Interview" | "Offer" | "Hired";
export const stages: Stage[] = [
  "Applied",
  "Screening",
  "Interview",
  "Offer",
  "Hired",
];
export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary: string;
  status: string;
  description: string;
  skills: string[];
  createdAt: string;
};
export type Candidate = {
  id: string;
  name: string;
  email: string;
  title: string;
  company: string;
  location: string;
  skills: string[];
  color: string;
  applicationId: string;
  jobId: string;
  stage: Stage;
  score: number;
  appliedAt: string;
};
export type Interview = {
  id: string;
  candidateId: string;
  candidateName: string;
  jobTitle: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  interviewer: string;
  meetingUrl: string;
};
export const jobs: Job[] = [
  {
    id: "job-1",
    title: "Senior Product Designer",
    department: "Design",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$140k – $180k",
    status: "Open",
    description:
      "Shape thoughtful experiences used by thousands of teams. Partner with product and engineering to take complex workflows from discovery to beautifully crafted interfaces.",
    skills: ["Figma", "Product Design", "Design Systems", "Prototyping"],
    createdAt: "2026-12-01",
  },
  {
    id: "job-2",
    title: "Frontend Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    salary: "$150k – $200k",
    status: "Open",
    description:
      "Build fast, accessible interfaces with React and TypeScript. Own features from architecture to release and help define our frontend engineering practices.",
    skills: ["React", "TypeScript", "Next.js", "CSS"],
    createdAt: "2026-12-05",
  },
  {
    id: "job-3",
    title: "Product Marketing Manager",
    department: "Marketing",
    location: "New York, NY",
    type: "Full-time",
    salary: "$120k – $160k",
    status: "Open",
    description:
      "Tell the story of our product. Develop positioning, lead launches, and partner with sales to connect our platform to the people who need it.",
    skills: ["Strategy", "Copywriting", "Analytics", "Go-to-market"],
    createdAt: "2026-12-08",
  },
  {
    id: "job-4",
    title: "Senior Backend Engineer",
    department: "Engineering",
    location: "Remote",
    type: "Full-time",
    salary: "$160k – $210k",
    status: "Open",
    description:
      "Design reliable services and scalable data models. Bring a thoughtful approach to API design, observability, and engineering quality.",
    skills: ["Node.js", "PostgreSQL", "TypeScript", "AWS"],
    createdAt: "2026-12-10",
  },
  {
    id: "job-5",
    title: "Customer Success Lead",
    department: "Operations",
    location: "Austin, TX",
    type: "Full-time",
    salary: "$100k – $135k",
    status: "Draft",
    description:
      "Help our customers grow. Build relationships, lead onboarding, and turn feedback into a better product experience.",
    skills: ["Communication", "Strategy", "CRM"],
    createdAt: "2026-12-15",
  },
];
export const candidates: Candidate[] = [
  {
    id: "can-1",
    name: "Olivia Rhye",
    email: "olivia@example.com",
    title: "Senior Product Designer",
    company: "Linear",
    location: "San Francisco",
    skills: ["Figma", "Product Design", "Design Systems"],
    color: "peach",
    applicationId: "app-1",
    jobId: "job-1",
    stage: "Interview",
    score: 98,
    appliedAt: "2026-12-21",
  },
  {
    id: "can-2",
    name: "Phoenix Baker",
    email: "phoenix@example.com",
    title: "Frontend Engineer",
    company: "Vercel",
    location: "Remote",
    skills: ["React", "TypeScript", "Next.js"],
    color: "lavender",
    applicationId: "app-2",
    jobId: "job-2",
    stage: "Screening",
    score: 96,
    appliedAt: "2026-11-20",
  },
  {
    id: "can-3",
    name: "Lana Steiner",
    email: "lana@example.com",
    title: "Product Designer",
    company: "Figma",
    location: "New York",
    skills: ["Figma", "Prototyping", "Product Design"],
    color: "pink",
    applicationId: "app-3",
    jobId: "job-1",
    stage: "Offer",
    score: 94,
    appliedAt: "2026-10-18",
  },
  {
    id: "can-4",
    name: "Demi Wilkinson",
    email: "demi@example.com",
    title: "Marketing Manager",
    company: "Notion",
    location: "Brooklyn",
    skills: ["Strategy", "Analytics", "Go-to-market"],
    color: "blue",
    applicationId: "app-4",
    jobId: "job-3",
    stage: "Applied",
    score: 92,
    appliedAt: "2026-12-22",
  },
  {
    id: "can-5",
    name: "Drew Cano",
    email: "drew@example.com",
    title: "Backend Engineer",
    company: "Stripe",
    location: "Remote",
    skills: ["Node.js", "PostgreSQL", "AWS"],
    color: "green",
    applicationId: "app-5",
    jobId: "job-4",
    stage: "Interview",
    score: 95,
    appliedAt: "2026-09-19",
  },
  {
    id: "can-6",
    name: "Natali Craig",
    email: "natali@example.com",
    title: "Frontend Developer",
    company: "Framer",
    location: "London",
    skills: ["React", "CSS", "TypeScript"],
    color: "yellow",
    applicationId: "app-6",
    jobId: "job-2",
    stage: "Applied",
    score: 89,
    appliedAt: "2026-12-22",
  },
  {
    id: "can-7",
    name: "Andi Lane",
    email: "andi@example.com",
    title: "Product Designer",
    company: "Webflow",
    location: "Austin",
    skills: ["Figma", "Design Systems", "Prototyping"],
    color: "lavender",
    applicationId: "app-7",
    jobId: "job-1",
    stage: "Screening",
    score: 91,
    appliedAt: "2026-08-21",
  },
  {
    id: "can-8",
    name: "Kate Morrison",
    email: "kate@example.com",
    title: "Software Engineer",
    company: "GitHub",
    location: "Seattle",
    skills: ["Node.js", "TypeScript", "PostgreSQL"],
    color: "peach",
    applicationId: "app-8",
    jobId: "job-4",
    stage: "Hired",
    score: 97,
    appliedAt: "2026-07-12",
  },
];
export function initialInterviews(): Interview[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: "int-1",
      candidateId: "can-1",
      candidateName: "Olivia Rhye",
      jobTitle: "Senior Product Designer",
      title: "Portfolio review",
      date: today,
      time: "10:30",
      duration: "45",
      interviewer: "Alex Morgan",
      meetingUrl: "",
    },
    {
      id: "int-2",
      candidateId: "can-5",
      candidateName: "Drew Cano",
      jobTitle: "Senior Backend Engineer",
      title: "Technical interview",
      date: today,
      time: "13:00",
      duration: "60",
      interviewer: "Sarah Chen",
      meetingUrl: "",
    },
    {
      id: "int-3",
      candidateId: "can-2",
      candidateName: "Phoenix Baker",
      jobTitle: "Frontend Engineer",
      title: "Culture conversation",
      date: today,
      time: "15:30",
      duration: "30",
      interviewer: "Alex Morgan",
      meetingUrl: "",
    },
  ];
}
export function initials(name: string) {
  return name
    .split(" ")
    .map((x) => x[0])
    .slice(0, 2)
    .join("");
}
export function skillMatch(required: string[], actual: string[]) {
  if (!required.length) return 0;
  return Math.round(
    (required.filter((s) =>
      actual.some((a) => a.toLowerCase() === s.toLowerCase()),
    ).length /
      required.length) *
      100,
  );
}

export function hiringSeries(
  candidates: Pick<Candidate, "appliedAt">[],
  interviews: Pick<Interview, "date">[],
  period: string,
  now = new Date(),
) {
  const monthMode = period === "Last 6 months";
  return Array.from({ length: monthMode ? 6 : 4 }, (_, i) => {
    const start = monthMode
      ? new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29 + i * 7);
    const end = monthMode
      ? new Date(start.getFullYear(), start.getMonth() + 1, 1)
      : new Date(
          start.getFullYear(),
          start.getMonth(),
          start.getDate() + (i === 3 ? 9 : 7),
        );
    const within = (value: string) => {
      const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
      return (
        date >= start &&
        date < end &&
        date < new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      );
    };
    return {
      label: monthMode
        ? start.toLocaleDateString("en-US", { month: "short" })
        : start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      applications: candidates.filter((c) => within(c.appliedAt)).length,
      interviews: interviews.filter((x) => within(x.date)).length,
    };
  });
}
