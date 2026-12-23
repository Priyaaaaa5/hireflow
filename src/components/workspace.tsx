"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  Download,
  Ellipsis,
  ExternalLink,
  GripVertical,
  LayoutDashboard,
  LayoutGrid,
  List,
  LoaderCircle,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  Workflow,
  X,
  Zap,
} from "lucide-react";
import {
  candidates as seedCandidates,
  jobs as seedJobs,
  initialInterviews,
  initials,
  stages,
  skillMatch,
  hiringSeries,
  type Candidate,
  type Interview,
  type Job,
  type Stage,
} from "@/lib/data";

type Modal = {
  type: "job" | "interview" | "candidate" | "notifications" | "help" | "resume";
  candidate?: Candidate;
} | null;
const navigation = [
  { href: "/", page: "overview", label: "Overview", icon: LayoutDashboard },
  { href: "/jobs", page: "jobs", label: "Jobs", icon: BriefcaseBusiness },
  { href: "/candidates", page: "candidates", label: "Candidates", icon: Users },
  { href: "/pipeline", page: "pipeline", label: "Pipeline", icon: Workflow },
  {
    href: "/interviews",
    page: "interviews",
    label: "Interviews",
    icon: CalendarDays,
  },
  {
    href: "/analytics",
    page: "analytics",
    label: "Analytics",
    icon: ChartNoAxesCombined,
  },
];
function localInterview(i: Interview & { startsAt?: string }): Interview {
  if (!i.startsAt) return i;
  const date = new Date(i.startsAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    ...i,
    date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}
function Avatar({
  name,
  color = "lavender",
  small = false,
}: {
  name: string;
  color?: string;
  small?: boolean;
}) {
  return (
    <span className={`avatar ${color} ${small ? "small" : ""}`}>
      {initials(name)}
    </span>
  );
}
function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span className={`badge ${tone}`}>
      <span />
      {children}
    </span>
  );
}
function Empty({ text }: { text: string }) {
  return (
    <div className="empty-state">
      <Search size={26} />
      <h3>Nothing here yet</h3>
      <p>{text}</p>
    </div>
  );
}
async function api(path: string, method = "GET", body?: unknown) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json();
  if (!res.ok)
    throw new Error(json.error || "Something went wrong. Please try again.");
  return json;
}

export default function Workspace({ page }: { page: string }) {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>(seedJobs),
    [candidates, setCandidates] = useState<Candidate[]>(seedCandidates),
    [interviews, setInterviews] = useState<Interview[]>([]);
  const [ready, setReady] = useState(false),
    [mode, setMode] = useState<"demo" | "live">("demo"),
    [user, setUser] = useState({
      name: "Alex Morgan",
      email: "alex@acme.studio",
      role: "RECRUITER",
    });
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All departments"),
    [modal, setModal] = useState<Modal>(null),
    [toast, setToast] = useState(""),
    [busy, setBusy] = useState(false),
    [mobile, setMobile] = useState(false),
    [view, setView] = useState("grid"),
    [period, setPeriod] = useState("Last 6 months"),
    [pipelineJob, setPipelineJob] = useState("All jobs"),
    [drag, setDrag] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const status = await api("/health");
        if (!active) return;
        if (status.mode === "live") {
          setMode("live");
          setJobs([]);
          setCandidates([]);
          setInterviews([]);
          const session = await api("/auth/session");
          if (!active) return;
          if (!session.user) {
            if (!["login", "register", "portal"].includes(page))
              router.replace("/login");
            setJobs((await api("/jobs")).jobs);
            setCandidates([]);
            setInterviews([]);
          } else {
            setUser(session.user);
            if (
              session.user.role === "CANDIDATE" &&
              !["portal", "settings", "login", "register"].includes(page)
            ) {
              router.replace("/portal");
              return;
            }
            const data = await api("/workspace");
            if (!active) return;
            setJobs(data.jobs);
            setCandidates(data.candidates);
            setInterviews(data.interviews.map(localInterview));
          }
        } else {
          const saved = localStorage.getItem("hireflow-workspace-v1");
          if (saved) {
            const data = JSON.parse(saved);
            setJobs(data.jobs);
            setCandidates(data.candidates);
            setInterviews(data.interviews);
          } else setInterviews(initialInterviews());
        }
      } catch {
        if (active)
          setToast(
            "Could not load the workspace. Please refresh to reconnect.",
          );
      } finally {
        if (active) setReady(true);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [page, router]);
  useEffect(() => {
    if (ready && mode === "demo")
      localStorage.setItem(
        "hireflow-workspace-v1",
        JSON.stringify({ jobs, candidates, interviews }),
      );
  }, [jobs, candidates, interviews, ready, mode]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (page !== "pipeline") return;
    const job = new URLSearchParams(window.location.search).get("job");
    if (job) queueMicrotask(() => setPipelineJob(job));
  }, [page]);
  useEffect(() => {
    if (!modal) return;
    const before = document.activeElement as HTMLElement | null;
    const dialog = document.querySelector<HTMLElement>(".modal");
    const items = () =>
      Array.from(
        dialog?.querySelectorAll<HTMLElement>(
          "button:not([disabled]),a[href],input,select,textarea",
        ) || [],
      );
    items()[0]?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const list = items();
      const first = list[0],
        last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.removeEventListener("keydown", trap);
      before?.focus();
    };
  }, [modal]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModal(null);
        setMobile(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        document.getElementById("global-search")?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const notify = (message: string) => setToast(message);
  const visibleCandidates = candidates.filter((c) =>
    `${c.name} ${c.title} ${c.skills.join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const visibleJobs = jobs.filter(
    (j) =>
      `${j.title} ${j.department}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "All departments" || j.department === filter),
  );
  const activeJobs = jobs.filter((j) => j.status === "Open");
  const displayedNavigation =
    mode === "live" && user.role === "CANDIDATE"
      ? [
          {
            href: "/portal",
            page: "portal",
            label: "Find opportunities",
            icon: BriefcaseBusiness,
          },
          {
            href: "/settings",
            page: "settings",
            label: "My profile",
            icon: Users,
          },
        ]
      : navigation;
  const stageChange = async (id: string, stage: Stage) => {
    try {
      if (mode === "live") await api(`/applications/${id}`, "PATCH", { stage });
      setCandidates((prev) =>
        prev.map((c) => (c.applicationId === id ? { ...c, stage } : c)),
      );
      notify(`Candidate moved to ${stage.toLowerCase()}`);
    } catch (e) {
      notify((e as Error).message);
    }
  };
  const exportData = () => {
    const lines = [
      ["Name", "Email", "Position", "Stage", "Match"],
      ...visibleCandidates.map((c) => [
        c.name,
        c.email,
        c.title,
        c.stage,
        String(c.score),
      ]),
    ];
    const csv = lines
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "hireflow-candidates.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Candidate report exported");
  };
  async function submitJob(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const job = {
      title: String(form.get("title")),
      department: String(form.get("department")),
      location: String(form.get("location")),
      type: String(form.get("type")),
      salary: String(form.get("salary")),
      description: String(form.get("description")),
      skills: String(form.get("skills"))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      status: String(form.get("status")),
    };
    try {
      const result =
        mode === "live"
          ? await api("/jobs", "POST", job)
          : {
              job: {
                ...job,
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
              },
            };
      setJobs((prev) => [result.job, ...prev]);
      setModal(null);
      notify(
        job.status === "Draft"
          ? "Job saved as a draft"
          : "Your job is live. Let’s find someone great.",
      );
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function submitInterview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const candidate = candidates.find(
      (c) => c.applicationId === form.get("applicationId"),
    );
    if (!candidate) {
      setBusy(false);
      return;
    }
    const interview = {
      candidateId: candidate.id,
      applicationId: candidate.applicationId,
      candidateName: candidate.name,
      jobTitle:
        jobs.find((j) => j.id === candidate.jobId)?.title || candidate.title,
      title: String(form.get("title")),
      date: String(form.get("date")),
      time: String(form.get("time")),
      startsAt: new Date(
        `${form.get("date")}T${form.get("time")}:00`,
      ).toISOString(),
      duration: String(form.get("duration")),
      interviewer: String(form.get("interviewer")),
      meetingUrl: String(form.get("meetingUrl")),
    };
    try {
      const result =
        mode === "live"
          ? await api("/interviews", "POST", interview)
          : { interview: { ...interview, id: crypto.randomUUID() } };
      setInterviews((prev) =>
        [...prev, localInterview(result.interview)].sort((a, b) =>
          (a.date + a.time).localeCompare(b.date + b.time),
        ),
      );
      setModal(null);
      notify("Interview scheduled. You’re all set.");
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const series = hiringSeries(candidates, interviews, period);
  const chartMax = Math.max(
    4,
    Math.ceil(
      Math.max(...series.map((s) => Math.max(s.applications, s.interviews))) /
        4,
    ) * 4,
  );
  const heading: Record<string, [string, string]> = {
    overview: [
      `Good morning, ${user.name.split(" ")[0]} 👋`,
      "Here’s what’s happening with your hiring today.",
    ],
    jobs: [
      "Find your next great hire.",
      "Create opportunities. Build an extraordinary team.",
    ],
    candidates: [
      "Great people, all in one place.",
      "Your next teammate could be right here.",
    ],
    pipeline: [
      "A little closer to your next hire.",
      "Keep every candidate moving in the right direction.",
    ],
    interviews: [
      "Make a great first connection.",
      "Thoughtful conversations start with a little planning.",
    ],
    analytics: [
      "Your hiring, in perspective.",
      "Turn your recruitment activity into meaningful insights.",
    ],
    settings: [
      "Make yourself at home.",
      "Manage your profile and workspace preferences.",
    ],
    portal: [
      "Your next chapter starts here.",
      "Discover opportunities that fit your skills and ambitions.",
    ],
  };
  if (!ready)
    return (
      <main className="workspace-loading" aria-label="Loading HireFlow">
        <span className="brand-mark">
          <Workflow size={24} />
        </span>
        <LoaderCircle className="spin" size={20} />
        <p>Making room for great people...</p>
      </main>
    );
  if (page === "login" || page === "register")
    return (
      <AuthPage
        register={page === "register"}
        mode={mode}
        notify={notify}
        toast={toast}
      />
    );
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="sidebar-scrim"
          aria-label="Close navigation"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={`sidebar ${mobile ? "is-open" : ""}`}>
        <Link href="/" className="brand">
          <span className="brand-mark">
            <Workflow size={23} />
          </span>
          hireflow<span className="brand-period">.</span>
        </Link>
        <button
          className="workspace-switch"
          onClick={() => {
            setModal({ type: "help" });
          }}
        >
          <span className="workspace-logo">
            a<span>✳</span>
          </span>
          <span>
            <strong>Acme Studio</strong>
            <small>
              Pro workspace <span className="tiny-dot" />
            </small>
          </span>
          <ChevronDown size={15} />
        </button>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {displayedNavigation.map((n) => (
            <Link
              key={n.page}
              href={n.href}
              className={`nav-item ${page === n.page ? "active" : ""}`}
            >
              <n.icon size={18} />
              <span>{n.label}</span>
              {n.page === "candidates" && (
                <span className="nav-count">{candidates.length}</span>
              )}
              {n.page === "interviews" && <span className="nav-indicator" />}
            </Link>
          ))}
        </nav>
        <div className="nav-label tools-label">PERSONAL</div>
        <Link
          href="/portal"
          className={`nav-item ${page === "portal" ? "active" : ""}`}
        >
          <Sparkles size={18} />
          <span>Candidate portal</span>
          <ArrowUpRight size={14} />
        </Link>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <span className="upgrade-icon">
              <Zap size={18} />
            </span>
            <strong>A little AI. A lot of potential.</strong>
            <p>Turn resumes into your next great hire.</p>
            <button onClick={() => setModal({ type: "resume" })}>
              Explore AI matching <ArrowUpRight size={14} />
            </button>
          </div>
          <button
            className="nav-item"
            onClick={() => setModal({ type: "help" })}
          >
            <CircleHelp size={18} />
            <span>Help & getting started</span>
            <ArrowUpRight size={14} />
          </button>
          <Link
            href="/settings"
            className={`nav-item ${page === "settings" ? "active" : ""}`}
          >
            <Settings2 size={18} />
            <span>Settings</span>
          </Link>
          <div className="profile">
            <Avatar name={user.name} color="green" />
            <span>
              <strong>{user.name}</strong>
              <small>
                {mode === "demo" ? "Recruiting lead" : user.role.toLowerCase()}
              </small>
            </span>
            <button
              className="icon-button"
              aria-label="Account settings"
              onClick={() => router.push("/settings")}
            >
              <Ellipsis size={19} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumbs">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>
              {page === "portal"
                ? "Candidate portal"
                : page.charAt(0).toUpperCase() + page.slice(1)}
            </strong>
          </div>
          <div className="topbar-actions">
            <label className="global-search">
              <Search size={16} />
              <input
                id="global-search"
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>
                <Command size={10} /> K
              </kbd>
            </label>
            <span className="topbar-divider" />
            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => setModal({ type: "notifications" })}
            >
              <Bell size={19} />
              <span />
            </button>
            <Avatar name={user.name} color="green" small />
          </div>
        </header>
        <main className="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">YOUR PEOPLE. YOUR POSSIBILITIES.</div>
              <h1>{heading[page]?.[0]}</h1>
              <p>{heading[page]?.[1]}</p>
            </div>
            <div className="heading-actions">
              {page === "overview" && (
                <button
                  className="button"
                  onClick={() => {
                    setPeriod(
                      period === "Last 6 months"
                        ? "Last 30 days"
                        : "Last 6 months",
                    );
                  }}
                >
                  <CalendarDays size={15} />
                  {period}
                  <ChevronDown size={13} />
                </button>
              )}
              {!["portal", "settings"].includes(page) && (
                <button
                  className="button primary"
                  onClick={() =>
                    setModal({
                      type: page === "interviews" ? "interview" : "job",
                    })
                  }
                >
                  <Plus size={17} />
                  {page === "interviews"
                    ? "Schedule interview"
                    : "Create a job"}
                </button>
              )}
            </div>
          </div>
          {mode === "demo" && (
            <div className="demo-banner">
              <span className="live-dot" />
              <span>
                <strong>Your hiring workspace, ready to explore.</strong> Demo
                data · Changes are saved in this browser.
              </span>
              <Link href="/settings">
                Connect your workspace <ArrowRight size={13} />
              </Link>
            </div>
          )}
          {(page === "overview" || page === "analytics") && (
            <>
              <section className="metrics-grid">
                {[
                  {
                    label: "Active jobs",
                    value: activeJobs.length,
                    change: "Open positions",
                    icon: BriefcaseBusiness,
                    tone: "purple",
                    data: "Across your team",
                  },
                  {
                    label: "Total candidates",
                    value: candidates.length,
                    change: `${candidates.filter((c) => c.stage === "Applied").length} new applicants`,
                    icon: Users,
                    tone: "blue",
                    data: "In your talent pool",
                  },
                  {
                    label: "Interviews scheduled",
                    value: interviews.length,
                    change: "On the calendar",
                    icon: CalendarDays,
                    tone: "orange",
                    data: "Conversations that count",
                  },
                  {
                    label: "Successful hires",
                    value: candidates.filter((c) => c.stage === "Hired").length,
                    change: "Great people, found",
                    icon: CheckCheck,
                    tone: "green",
                    data: "Your team is growing",
                  },
                ].map((m, i) => (
                  <article className="metric-card" key={m.label}>
                    <div className="metric-top">
                      <span>{m.label}</span>
                      <span className={`metric-icon ${m.tone}`}>
                        <m.icon size={17} />
                      </span>
                    </div>
                    <div className="metric-value">
                      {String(m.value).padStart(2, "0")}
                      <svg
                        className={`sparkline line-${i}`}
                        width="100"
                        height="38"
                        viewBox="0 0 100 38"
                      >
                        <path
                          d={
                            i === 0
                              ? "M1 32L15 28L26 31L40 18L52 23L66 13L78 17L99 3"
                              : i === 1
                                ? "M1 32L15 28L27 29L40 19L53 22L66 11L78 14L99 3"
                                : i === 2
                                  ? "M1 29L15 31L28 20L41 24L54 12L67 17L80 6L99 9"
                                  : "M1 32L15 32L29 24L43 24L57 15L71 15L85 5L99 5"
                          }
                        />
                      </svg>
                    </div>
                    <div className="metric-footer">
                      <span>
                        <ArrowUpRight size={12} />
                        {m.change}
                      </span>
                      <small>{m.data}</small>
                    </div>
                  </article>
                ))}
              </section>
              <div className="overview-middle">
                <section className="panel hiring-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>
                        Hiring overview <span className="info-dot">i</span>
                      </h2>
                      <p>A little perspective on your pipeline.</p>
                    </div>
                    <select
                      aria-label="Chart period"
                      value={period}
                      onChange={(e) => setPeriod(e.target.value)}
                    >
                      <option>Last 6 months</option>
                      <option>Last 30 days</option>
                    </select>
                  </div>
                  <div className="chart-legend">
                    <span>
                      <i className="legend-purple" />
                      Applications
                    </span>
                    <span>
                      <i className="legend-lilac" />
                      Interviews
                    </span>
                  </div>
                  <div className="chart">
                    <div className="chart-y">
                      {[
                        chartMax,
                        chartMax * 0.75,
                        chartMax * 0.5,
                        chartMax * 0.25,
                        0,
                      ].map((x) => (
                        <span key={x}>{x}</span>
                      ))}
                    </div>
                    <div className="chart-plot">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="grid-line" />
                      ))}
                      <div className="chart-columns">
                        {series.map(
                          ({
                            label: month,
                            applications: count,
                            interviews: intCount,
                          }) => {
                            return (
                              <div className="chart-column" key={month}>
                                <div className="bars">
                                  <div
                                    className="bar applications-bar"
                                    style={{
                                      height: `${Math.min((count / chartMax) * 100, 100)}%`,
                                    }}
                                    title={`${count} applications`}
                                  />
                                  <div
                                    className="bar interviews-bar"
                                    style={{
                                      height: `${Math.min((intCount / chartMax) * 100, 100)}%`,
                                    }}
                                    title={`${intCount} interviews`}
                                  />
                                </div>
                                <span>{month}</span>
                              </div>
                            );
                          },
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="chart-note">
                    <span className="tiny-dot" />
                    Showing recorded workspace activity for the selected period.
                  </div>
                </section>
                <section className="panel pipeline-summary">
                  <div className="panel-heading">
                    <div>
                      <h2>Recruitment funnel</h2>
                      <p>Every step is a step forward.</p>
                    </div>
                    <Link
                      href="/pipeline"
                      className="icon-button"
                      aria-label="Open pipeline"
                    >
                      <ArrowUpRight size={17} />
                    </Link>
                  </div>
                  <div className="funnel">
                    {stages.map((s, i) => {
                      const count = candidates.filter(
                        (c) => c.stage === s,
                      ).length;
                      return (
                        <div className="funnel-row" key={s}>
                          <div className="funnel-label">
                            <span>
                              <i
                                style={{
                                  background: [
                                    "#8d76ee",
                                    "#a28df2",
                                    "#b9a8f5",
                                    "#d0c4fa",
                                    "#e0d8fb",
                                  ][i],
                                }}
                              />
                              {s}
                            </span>
                            <strong>
                              {count}
                              <small>
                                {candidates.length
                                  ? Math.round(
                                      (count / candidates.length) * 100,
                                    )
                                  : 0}
                                %
                              </small>
                            </strong>
                          </div>
                          <div className="funnel-track">
                            <span
                              style={{
                                width: `${candidates.length ? (count / candidates.length) * 100 : 0}%`,
                                background: [
                                  "#8b6ce8",
                                  "#a189ee",
                                  "#b49ff2",
                                  "#c8b9f6",
                                  "#d9cef9",
                                ][i],
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="funnel-footer">
                    <span className="mini-trend">
                      <Activity size={16} />
                    </span>
                    <span>
                      <strong>
                        {candidates.length
                          ? Math.round(
                              (candidates.filter((c) => c.stage === "Hired")
                                .length /
                                candidates.length) *
                                100,
                            )
                          : 0}
                        %
                      </strong>{" "}
                      application-to-hire rate
                    </span>
                    <ArrowUpRight size={15} />
                  </div>
                </section>
              </div>
            </>
          )}
          {page === "overview" && (
            <div className="overview-bottom">
              <section className="panel candidates-panel">
                <div className="panel-heading">
                  <div className="inline-heading">
                    <h2>Top candidates</h2>
                    <span className="count-pill">AI matched</span>
                  </div>
                  <Link href="/candidates" className="text-link">
                    View all candidates <ArrowUpRight size={14} />
                  </Link>
                </div>
                <CandidateTable
                  candidates={visibleCandidates
                    .slice()
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 4)}
                  jobs={jobs}
                  onSelect={(c) =>
                    setModal({ type: "candidate", candidate: c })
                  }
                />
              </section>
              <section className="panel upcoming-panel">
                <div className="panel-heading">
                  <h2>Upcoming interviews</h2>
                  <Link
                    href="/interviews"
                    className="icon-button"
                    aria-label="View interviews"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
                <div className="today-label">
                  <span className="tiny-dot" />
                  Next on your calendar<span>{interviews.length} events</span>
                </div>
                {interviews.slice(0, 3).map((interview, i) => (
                  <button
                    className="interview-mini"
                    key={interview.id}
                    onClick={() => router.push("/interviews")}
                  >
                    <div className="interview-time">
                      {interview.time}
                      <span>{interview.duration} min</span>
                    </div>
                    <div className={`interview-mini-detail accent-${i}`}>
                      <strong>{interview.title}</strong>
                      <span>
                        {interview.candidateName}
                        <i>·</i>
                        {interview.jobTitle}
                      </span>
                      <small>
                        <Video size={11} />
                        Video interview
                        <ArrowUpRight size={11} />
                      </small>
                    </div>
                  </button>
                ))}
                {!interviews.length && (
                  <Empty text="Schedule your first interview to get started." />
                )}
                <button
                  className="schedule-link"
                  onClick={() => setModal({ type: "interview" })}
                >
                  <Plus size={14} />
                  Schedule an interview
                </button>
              </section>
            </div>
          )}
          {page === "overview" && (
            <div className="bottom-insight">
              <span className="insight-icon">
                <Sparkles size={20} />
              </span>
              <div>
                <strong>Less busywork. More human connection.</strong>
                <p>Let AI find the skills, so you can find the person.</p>
              </div>
              <button
                className="text-link"
                onClick={() => setModal({ type: "resume" })}
              >
                Try resume matching <ArrowRight size={16} />
              </button>
            </div>
          )}
          {page === "jobs" && (
            <>
              <div className="section-toolbar">
                <div className="tabs">
                  <button className="selected">
                    All jobs <span>{jobs.length}</span>
                  </button>
                </div>
                <div className="toolbar-right">
                  <select
                    aria-label="Filter by department"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option>All departments</option>
                    {[...new Set(jobs.map((j) => j.department))].map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  <button
                    aria-label="Grid view"
                    className={`icon-button ${view === "grid" ? "selected-view" : ""}`}
                    onClick={() => setView("grid")}
                  >
                    <LayoutGrid size={17} />
                  </button>
                  <button
                    aria-label="List view"
                    className={`icon-button ${view === "list" ? "selected-view" : ""}`}
                    onClick={() => setView("list")}
                  >
                    <List size={18} />
                  </button>
                </div>
              </div>
              <div
                className={`jobs-grid ${view === "list" ? "list-view" : ""}`}
              >
                {visibleJobs.map((job) => (
                  <article className="job-card" key={job.id}>
                    <div className="job-card-top">
                      <span
                        className={`job-icon ${job.department === "Design" ? "purple" : job.department === "Engineering" ? "blue" : "orange"}`}
                      >
                        <BriefcaseBusiness size={21} />
                      </span>
                      <Badge tone={job.status === "Open" ? "green" : "neutral"}>
                        {job.status}
                      </Badge>
                    </div>
                    <span className="job-department">{job.department}</span>
                    <h2>{job.title}</h2>
                    <p className="job-meta">
                      {job.location}
                      <span>·</span>
                      {job.type}
                    </p>
                    <p className="job-description">{job.description}</p>
                    <div className="skill-tags">
                      {job.skills.slice(0, 3).map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                    <div className="job-card-footer">
                      <span>
                        <Users size={14} />
                        {
                          candidates.filter((c) => c.jobId === job.id).length
                        }{" "}
                        applicants
                      </span>
                      <button
                        className="text-link"
                        onClick={() => {
                          setPipelineJob(job.id);
                          router.push(`/pipeline?job=${job.id}`);
                        }}
                      >
                        View pipeline
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                    <div className="job-salary">
                      {job.salary}
                      <span>per year</span>
                    </div>
                  </article>
                ))}
                <button
                  className="create-job-card"
                  onClick={() => setModal({ type: "job" })}
                >
                  <span>
                    <Plus size={23} />
                  </span>
                  <strong>Great teams start here</strong>
                  <p>Create a new opportunity</p>
                </button>
              </div>
              {!visibleJobs.length && (
                <Empty text="Try a different search or create your first job." />
              )}
            </>
          )}
          {page === "candidates" && (
            <section className="panel">
              <div className="panel-heading">
                <div className="inline-heading">
                  <h2>Your talent pool</h2>
                  <span className="count-pill">
                    {visibleCandidates.length} people
                  </span>
                </div>
                <div className="toolbar-right">
                  <button
                    className="button"
                    onClick={() => setModal({ type: "resume" })}
                  >
                    <Sparkles size={15} />
                    Match a resume
                  </button>
                  <button className="button" onClick={exportData}>
                    <Download size={15} />
                    Export
                  </button>
                </div>
              </div>
              <CandidateTable
                candidates={visibleCandidates}
                jobs={jobs}
                onSelect={(c) => setModal({ type: "candidate", candidate: c })}
              />
            </section>
          )}
          {page === "pipeline" && (
            <>
              <div className="section-toolbar">
                <div className="inline-heading">
                  <h2>Application pipeline</h2>
                  <span className="count-pill">
                    {visibleCandidates.length} candidates
                  </span>
                </div>
                <select
                  aria-label="Filter pipeline by job"
                  value={pipelineJob}
                  onChange={(e) => setPipelineJob(e.target.value)}
                >
                  <option>All jobs</option>
                  {jobs.map((j) => (
                    <option value={j.id} key={j.id}>
                      {j.title}
                    </option>
                  ))}
                </select>
              </div>
              <p className="muted pipeline-hint">
                <GripVertical size={14} />
                Drag a card between stages, or open a candidate to update their
                status.
              </p>
              <div className="kanban">
                {stages.map((stage, i) => (
                  <section
                    className={`kanban-column stage-${i}`}
                    key={stage}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = drag || e.dataTransfer.getData("text/plain");
                      if (id) void stageChange(id, stage);
                      setDrag(null);
                    }}
                  >
                    <div className="kanban-heading">
                      <h3>
                        <span />
                        {stage}
                      </h3>
                      <span>
                        {
                          visibleCandidates.filter(
                            (c) =>
                              c.stage === stage &&
                              (pipelineJob === "All jobs" ||
                                pipelineJob === c.jobId),
                          ).length
                        }
                      </span>
                    </div>
                    {visibleCandidates
                      .filter(
                        (c) =>
                          c.stage === stage &&
                          (pipelineJob === "All jobs" ||
                            pipelineJob === c.jobId),
                      )
                      .map((c) => (
                        <button
                          className="kanban-card"
                          key={c.applicationId}
                          draggable
                          onDragStart={(e) => {
                            setDrag(c.applicationId);
                            e.dataTransfer.setData(
                              "text/plain",
                              c.applicationId,
                            );
                          }}
                          onClick={() =>
                            setModal({ type: "candidate", candidate: c })
                          }
                        >
                          <div className="kanban-person">
                            <Avatar name={c.name} color={c.color} />
                            <span className="match-score">
                              <Sparkles size={11} />
                              {c.score}%
                            </span>
                          </div>
                          <strong>{c.name}</strong>
                          <p>{jobs.find((j) => j.id === c.jobId)?.title}</p>
                          <div className="skill-tags">
                            {c.skills.slice(0, 2).map((s) => (
                              <span key={s}>{s}</span>
                            ))}
                          </div>
                          <div className="kanban-card-footer">
                            <span>{c.company}</span>
                            <GripVertical size={14} />
                          </div>
                        </button>
                      ))}
                    <div className="kanban-drop">Drop candidate here</div>
                  </section>
                ))}
              </div>
            </>
          )}
          {page === "interviews" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Your interview schedule</h2>
                  <p>All times are shown in your browser’s local time.</p>
                </div>
                <span className="count-pill">
                  {interviews.length} scheduled
                </span>
              </div>
              {interviews.length ? (
                <div className="interview-list">
                  {interviews.map((i) => (
                    <article className="interview-card" key={i.id}>
                      <div className="date-tile">
                        <span>
                          {new Date(i.date + "T12:00").toLocaleDateString(
                            "en-US",
                            { month: "short" },
                          )}
                        </span>
                        <strong>{new Date(i.date + "T12:00").getDate()}</strong>
                      </div>
                      <div>
                        <h3>{i.title}</h3>
                        <p>
                          {i.candidateName}
                          <span> · </span>
                          {i.jobTitle}
                        </p>
                        <div className="interview-details">
                          <span>
                            <Clock3 size={13} />
                            {i.time} · {i.duration} min
                          </span>
                          <span>
                            <Users size={13} />
                            {i.interviewer}
                          </span>
                        </div>
                      </div>
                      {i.meetingUrl ? (
                        <a
                          className="button"
                          href={i.meetingUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Video size={15} />
                          Join meeting
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="badge neutral">
                          Meeting link pending
                        </span>
                      )}
                      <button
                        className="icon-button"
                        aria-label={`Cancel interview with ${i.candidateName}`}
                        onClick={async () => {
                          try {
                            if (mode === "live")
                              await api(`/interviews/${i.id}`, "DELETE");
                            setInterviews((prev) =>
                              prev.filter((x) => x.id !== i.id),
                            );
                            notify("Interview cancelled");
                          } catch (e) {
                            notify((e as Error).message);
                          }
                        }}
                      >
                        <X size={16} />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <Empty text="Your calendar is clear. Schedule a conversation to get started." />
              )}
            </section>
          )}
          {page === "analytics" && (
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Hiring by department</h2>
                  <p>A clear view of where your team is growing.</p>
                </div>
                <button className="button" onClick={exportData}>
                  <Download size={15} />
                  Export report
                </button>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Open jobs</th>
                      <th>Applicants</th>
                      <th>Interviewing</th>
                      <th>Hired</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...new Set(jobs.map((j) => j.department))].map((d) => {
                      const ids = jobs
                        .filter((j) => j.department === d)
                        .map((j) => j.id);
                      const cs = candidates.filter((c) =>
                        ids.includes(c.jobId),
                      );
                      return (
                        <tr key={d}>
                          <td>
                            <strong>{d}</strong>
                          </td>
                          <td>
                            {
                              jobs.filter(
                                (j) =>
                                  j.department === d && j.status === "Open",
                              ).length
                            }
                          </td>
                          <td>{cs.length}</td>
                          <td>
                            {cs.filter((c) => c.stage === "Interview").length}
                          </td>
                          <td>
                            {cs.filter((c) => c.stage === "Hired").length}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {page === "portal" && (
            <CandidatePortal
              jobs={activeJobs}
              mode={mode}
              user={user}
              notify={notify}
            />
          )}
          {page === "settings" && (
            <div className="settings-grid">
              <section className="panel settings-panel">
                <h2>Your profile</h2>
                <p className="muted">
                  A familiar face behind every great hire.
                </p>
                <div className="settings-avatar">
                  <Avatar name={user.name} color="green" />
                  <div>
                    <strong>{user.name}</strong>
                    <p>{user.email}</p>
                  </div>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    try {
                      const name = String(f.get("name"));
                      if (mode === "live")
                        await api("/auth/profile", "PATCH", { name });
                      setUser({ ...user, name });
                      notify("Profile updated");
                    } catch (e) {
                      notify((e as Error).message);
                    }
                  }}
                >
                  <label>
                    Full name
                    <input
                      name="name"
                      defaultValue={user.name}
                      required
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Email address
                    <input value={user.email} readOnly />
                  </label>
                  <button className="button primary" type="submit">
                    Save changes
                    <Check size={15} />
                  </button>
                </form>
              </section>
              <section className="panel settings-panel">
                <h2>Workspace connections</h2>
                <p className="muted">
                  Everything you need for your next chapter.
                </p>
                {[
                  {
                    name: "PostgreSQL database",
                    detail:
                      mode === "demo"
                        ? "Set DATABASE_URL to connect your database"
                        : "Connected with Prisma",
                    icon: Activity,
                  },
                  {
                    name: "OpenAI resume matching",
                    detail: "Set OPENAI_API_KEY to enable AI parsing",
                    icon: Sparkles,
                  },
                  {
                    name: "Role-based authentication",
                    detail:
                      mode === "demo"
                        ? "Available when database is connected"
                        : "Secure, HTTP-only cookie sessions",
                    icon: ShieldCheck,
                  },
                ].map((c) => (
                  <div className="connection" key={c.name}>
                    <c.icon size={21} />
                    <div>
                      <strong>{c.name}</strong>
                      <p>{c.detail}</p>
                    </div>
                    <span
                      className={`connection-dot ${mode === "live" ? "connected" : ""}`}
                    />
                  </div>
                ))}
                <p className="settings-note">
                  Connection keys are configured securely in your server
                  environment. See README.md for setup and deployment.
                </p>
                {mode === "demo" ? (
                  <button
                    className="button danger"
                    onClick={() => {
                      localStorage.removeItem("hireflow-workspace-v1");
                      setJobs(seedJobs);
                      setCandidates(seedCandidates);
                      setInterviews(initialInterviews());
                      notify("Demo workspace reset");
                    }}
                  >
                    Reset demo workspace
                  </button>
                ) : (
                  <button
                    className="button"
                    onClick={async () => {
                      await api("/auth/logout", "POST");
                      router.replace("/login");
                    }}
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                )}
              </section>
            </div>
          )}
          <footer className="page-footer">
            <span>Made for people who hire people.</span>
            <span>
              <span className="tiny-dot" />{" "}
              {mode === "demo" ? "Demo workspace" : "Connected workspace"}
              <span className="footer-separator">/</span>HireFlow ©{" "}
              {new Date().getFullYear()}
            </span>
          </footer>
        </main>
      </div>
      {toast && (
        <div role="status" className="toast">
          <Check size={16} />
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            <X size={14} />
          </button>
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <section
            className={`modal ${modal.type === "candidate" ? "candidate-modal" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={
              modal.type === "job"
                ? "Create a job"
                : modal.type === "interview"
                  ? "Schedule an interview"
                  : "Workspace details"
            }
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close icon-button"
              aria-label="Close dialog"
              onClick={() => setModal(null)}
            >
              <X size={20} />
            </button>
            {modal.type === "job" && (
              <>
                <span className="modal-symbol">
                  <BriefcaseBusiness size={23} />
                </span>
                <h2>A new opportunity starts here.</h2>
                <p className="muted">
                  Tell the right people why they belong on your team.
                </p>
                <form onSubmit={submitJob}>
                  <label>
                    Job title
                    <input
                      name="title"
                      required
                      maxLength={120}
                      placeholder="e.g. Senior Product Designer"
                    />
                  </label>
                  <div className="form-row">
                    <label>
                      Department
                      <select name="department">
                        {[
                          "Design",
                          "Engineering",
                          "Marketing",
                          "Operations",
                          "Sales",
                        ].map((d) => (
                          <option key={d}>{d}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Location
                      <input
                        name="location"
                        required
                        placeholder="e.g. Remote"
                      />
                    </label>
                  </div>
                  <div className="form-row">
                    <label>
                      Employment type
                      <select name="type">
                        <option>Full-time</option>
                        <option>Part-time</option>
                        <option>Contract</option>
                      </select>
                    </label>
                    <label>
                      Salary range
                      <input
                        name="salary"
                        required
                        placeholder="$120k – $160k"
                      />
                    </label>
                  </div>
                  <label>
                    Description
                    <textarea
                      name="description"
                      required
                      minLength={30}
                      maxLength={10000}
                      rows={3}
                      placeholder="What will this person do? What makes your team special?"
                    />
                  </label>
                  <label>
                    Required skills <small>Separate with commas</small>
                    <input
                      name="skills"
                      required
                      placeholder="Figma, Product Design, Design Systems"
                    />
                  </label>
                  <label>
                    Status
                    <select name="status">
                      <option value="Open">Publish immediately</option>
                      <option value="Draft">Save as draft</option>
                    </select>
                  </label>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button className="button primary" disabled={busy}>
                      {busy ? (
                        <LoaderCircle size={16} className="spin" />
                      ) : (
                        <Plus size={16} />
                      )}
                      Create job
                    </button>
                  </div>
                </form>
              </>
            )}
            {modal.type === "interview" && (
              <>
                <span className="modal-symbol">
                  <CalendarDays size={23} />
                </span>
                <h2>A conversation worth having.</h2>
                <p className="muted">
                  Find a time to meet your potential teammate.
                </p>
                <form onSubmit={submitInterview}>
                  <label>
                    Candidate
                    <select
                      name="applicationId"
                      required
                      defaultValue={modal.candidate?.applicationId}
                    >
                      {candidates.map((c) => (
                        <option value={c.applicationId} key={c.applicationId}>
                          {c.name} · {c.title}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Interview title
                    <input
                      name="title"
                      placeholder="e.g. Portfolio review"
                      required
                      maxLength={100}
                    />
                  </label>
                  <div className="form-row">
                    <label>
                      Date
                      <input
                        type="date"
                        name="date"
                        required
                        min={new Date().toISOString().slice(0, 10)}
                      />
                    </label>
                    <label>
                      Time
                      <input type="time" name="time" required />
                    </label>
                  </div>
                  <div className="form-row">
                    <label>
                      Duration
                      <select name="duration">
                        <option value="30">30 minutes</option>
                        <option value="45">45 minutes</option>
                        <option value="60">60 minutes</option>
                      </select>
                    </label>
                    <label>
                      Interviewer
                      <input
                        name="interviewer"
                        defaultValue={user.name}
                        required
                      />
                    </label>
                  </div>
                  <label>
                    Meeting URL <small>Optional</small>
                    <input
                      type="url"
                      name="meetingUrl"
                      placeholder="https://meet.google.com/..."
                    />
                  </label>
                  <p className="form-note">
                    This saves the interview in HireFlow. Email invitations and
                    calendar sync are not connected.
                  </p>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="button"
                      onClick={() => setModal(null)}
                    >
                      Cancel
                    </button>
                    <button
                      className="button primary"
                      disabled={busy || !candidates.length}
                    >
                      {busy ? (
                        <LoaderCircle size={16} className="spin" />
                      ) : (
                        <CalendarDays size={16} />
                      )}
                      Schedule interview
                    </button>
                  </div>
                </form>
              </>
            )}
            {modal.type === "candidate" &&
              modal.candidate &&
              (() => {
                const c =
                  candidates.find(
                    (c) => c.applicationId === modal.candidate?.applicationId,
                  ) || modal.candidate;
                return (
                  <>
                    <div className="candidate-profile-header">
                      <Avatar name={c.name} color={c.color} />
                      <h2>{c.name}</h2>
                      <p>
                        {c.title} at {c.company}
                      </p>
                      <span className="muted">{c.location}</span>
                    </div>
                    <div className="match-insight">
                      <Sparkles size={22} />
                      <div>
                        <strong>{c.score}% skill match</strong>
                        <p>
                          {mode === "demo"
                            ? "Illustrative demo score. Connect AI to analyze a real resume."
                            : "Based on skills matched to the job requirements."}
                        </p>
                      </div>
                    </div>
                    <label>
                      Application stage
                      <select
                        value={c.stage}
                        onChange={(e) =>
                          void stageChange(
                            c.applicationId,
                            e.target.value as Stage,
                          )
                        }
                      >
                        {stages.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </label>
                    <div className="profile-section">
                      <h3>Skills & expertise</h3>
                      <div className="skill-tags">
                        {c.skills.map((s) => (
                          <span key={s}>{s}</span>
                        ))}
                      </div>
                    </div>
                    <div className="profile-section">
                      <h3>Contact details</h3>
                      <a href={`mailto:${c.email}`} className="contact-email">
                        <Mail size={15} />
                        {c.email}
                        <ArrowUpRight size={14} />
                      </a>
                    </div>
                    <div className="form-actions">
                      <button
                        className="button primary"
                        onClick={() =>
                          setModal({ type: "interview", candidate: c })
                        }
                      >
                        <CalendarDays size={16} />
                        Schedule interview
                      </button>
                    </div>
                  </>
                );
              })()}
            {modal.type === "notifications" && (
              <>
                <span className="modal-symbol">
                  <Bell size={23} />
                </span>
                <h2>You’re all caught up.</h2>
                <p className="muted">A quick look at your workspace.</p>
                <div className="notification-item">
                  <Users size={19} />
                  <div>
                    <strong>
                      {candidates.filter((c) => c.stage === "Applied").length}{" "}
                      candidates awaiting review
                    </strong>
                    <p>A new connection could be a great one.</p>
                    <Link className="text-link" href="/candidates">
                      Review candidates
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
                <div className="notification-item">
                  <CalendarDays size={19} />
                  <div>
                    <strong>
                      {interviews.length} interviews on your calendar
                    </strong>
                    <p>Make some time for your next teammate.</p>
                    <Link className="text-link" href="/interviews">
                      View schedule
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </>
            )}
            {modal.type === "help" && (
              <>
                <span className="modal-symbol">
                  <CircleHelp size={23} />
                </span>
                <h2>Good hiring starts with a little flow.</h2>
                <p className="muted">Your quick guide to the workspace.</p>
                {[
                  {
                    n: "01",
                    title: "Create an opportunity",
                    text: "Post a job with the skills and experience you’re looking for.",
                  },
                  {
                    n: "02",
                    title: "Find your people",
                    text: "Review candidates, parse resumes, and compare skills with AI.",
                  },
                  {
                    n: "03",
                    title: "Keep things moving",
                    text: "Drag candidates through the pipeline and schedule interviews.",
                  },
                ].map((s) => (
                  <div className="help-step" key={s.n}>
                    <span>{s.n}</span>
                    <div>
                      <strong>{s.title}</strong>
                      <p>{s.text}</p>
                    </div>
                  </div>
                ))}
                <Link href="/settings" className="button primary">
                  Workspace settings
                  <ArrowRight size={15} />
                </Link>
              </>
            )}
            {modal.type === "resume" && (
              <ResumeMatcher jobs={activeJobs} mode={mode} />
            )}
          </section>
        </div>
      )}
    </div>
  );
}

function CandidateTable({
  candidates,
  jobs,
  onSelect,
}: {
  candidates: Candidate[];
  jobs: Job[];
  onSelect: (c: Candidate) => void;
}) {
  return candidates.length ? (
    <div className="table-scroll">
      <table className="candidate-table">
        <thead>
          <tr>
            <th>Candidate</th>
            <th>Applied for</th>
            <th>
              <Sparkles size={11} />
              AI match
            </th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => (
            <tr key={c.applicationId} onClick={() => onSelect(c)}>
              <td>
                <button
                  className="table-person"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect(c);
                  }}
                >
                  <Avatar name={c.name} color={c.color} small />
                  <span>
                    <strong>{c.name}</strong>
                    <small>{c.email}</small>
                  </span>
                </button>
              </td>
              <td>
                <span className="table-position">
                  {jobs.find((j) => j.id === c.jobId)?.title || c.title}
                </span>
              </td>
              <td>
                <span className="match-score">
                  <Sparkles size={11} />
                  {c.score}%
                </span>
              </td>
              <td>
                <Badge
                  tone={
                    c.stage === "Interview"
                      ? "purple"
                      : c.stage === "Offer"
                        ? "orange"
                        : c.stage === "Hired"
                          ? "green"
                          : c.stage === "Screening"
                            ? "blue"
                            : "neutral"
                  }
                >
                  {c.stage}
                </Badge>
              </td>
              <td>
                <ChevronRight size={15} className="muted" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty text="No candidates match your search. Try a different name or skill." />
  );
}

function ResumeMatcher({ jobs, mode }: { jobs: Job[]; mode: string }) {
  const [result, setResult] = useState<{
      name: string;
      skills: string[];
      summary: string;
      score: number;
    } | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <>
      <span className="modal-symbol">
        <Sparkles size={23} />
      </span>
      <h2>Find the skills behind the story.</h2>
      <p className="muted">
        Paste resume text to discover how a candidate fits.
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          const f = new FormData(e.currentTarget);
          const job = jobs.find((j) => j.id === f.get("jobId"));
          try {
            if (!job) throw new Error("Choose an open job first.");
            if (mode === "demo") {
              const text = String(f.get("text"));
              const skills = job.skills.filter((s) =>
                text.toLowerCase().includes(s.toLowerCase()),
              );
              setResult({
                name: text.split("\n")[0].slice(0, 80) || "Candidate",
                skills,
                score: skillMatch(job.skills, skills),
                summary:
                  "Keyword-based preview. Connect OpenAI for structured resume parsing and deeper skill extraction.",
              });
            } else {
              setResult(
                await api("/ai/parse-resume", "POST", {
                  text: String(f.get("text")),
                  jobId: job.id,
                }),
              );
            }
          } catch (e) {
            setError((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Match against
          <select name="jobId">
            {jobs.map((j) => (
              <option value={j.id} key={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Resume text
          <textarea
            name="text"
            rows={7}
            minLength={50}
            maxLength={20000}
            required
            placeholder={
              "Jordan Lee\nProduct designer with 5 years of experience in Figma, design systems, and prototyping..."
            }
          />
        </label>
        <p className="form-note">
          Live mode sends this text to OpenAI. Only submit resumes you have
          permission to process. Scores measure skill overlap and should support
          human review.
        </p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={busy || !jobs.length}>
          {busy ? (
            <LoaderCircle size={16} className="spin" />
          ) : (
            <Sparkles size={16} />
          )}
          Analyze resume
        </button>
      </form>
      {result && (
        <div className="resume-result">
          <div className="inline-heading">
            <h3>{result.name}</h3>
            <span className="match-score">{result.score}% match</span>
          </div>
          <p>{result.summary}</p>
          <div className="skill-tags">
            {result.skills.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

function CandidatePortal({
  jobs,
  mode,
  user,
  notify,
}: {
  jobs: Job[];
  mode: string;
  user: { name: string; email: string; role: string };
  notify: (m: string) => void;
}) {
  const [skills, setSkills] = useState("React, TypeScript, Next.js"),
    [selected, setSelected] = useState<Job | null>(null),
    [busy, setBusy] = useState(false),
    [applied, setApplied] = useState<string[]>([]),
    [myApplications, setMyApplications] = useState<
      { id: string; jobId: string; stage: string; job: { title: string } }[]
    >([]);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        if (mode === "live") {
          const data = await api("/applications");
          if (active) {
            setApplied(
              data.applications.map((a: { jobId: string }) => a.jobId),
            );
            setMyApplications(data.applications);
          }
        } else {
          const value = JSON.parse(
            localStorage.getItem("hireflow-applied") || "[]",
          );
          if (active) setApplied(Array.isArray(value) ? value : []);
        }
      } catch {
        /* Guests can browse all open roles. */
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [mode]);
  const ranked = jobs
    .map((j) => ({
      ...j,
      match: skillMatch(
        j.skills,
        skills.split(",").map((s) => s.trim()),
      ),
    }))
    .sort((a, b) => b.match - a.match);
  return (
    <>
      <div className="portal-banner">
        <div className="portal-orbit">
          <Sparkles size={32} />
        </div>
        <div>
          <span className="eyebrow">A CAREER THAT FEELS LIKE YOU</span>
          <h2>
            Your skills have a place.
            <br />
            Let’s find it.
          </h2>
          <p>Tell us what you’re great at. Discover where you could go next.</p>
        </div>
      </div>
      <section className="panel skills-panel">
        <label>
          Your skills{" "}
          <small>Separate with commas to personalize recommendations</small>
          <input
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="React, Figma, Strategy..."
          />
        </label>
        <span className="match-score">
          <Sparkles size={13} />
          Personalized for you
        </span>
      </section>
      {myApplications.length > 0 && (
        <section className="panel application-status-panel">
          <h2>Your applications</h2>
          {myApplications.map((a) => (
            <div className="application-status-row" key={a.id}>
              <strong>{a.job.title}</strong>
              <Badge tone={a.stage === "Hired" ? "green" : "purple"}>
                {a.stage}
              </Badge>
            </div>
          ))}
        </section>
      )}
      <div className="section-toolbar">
        <h2>Opportunities for your next chapter</h2>
        <span className="muted">{ranked.length} open roles</span>
      </div>
      <div className="jobs-grid">
        {ranked.map((j) => (
          <article className="job-card" key={j.id}>
            <div className="job-card-top">
              <span className="job-icon purple">
                <BriefcaseBusiness size={22} />
              </span>
              <span className="match-score">
                <Sparkles size={12} />
                {j.match}% skill match
              </span>
            </div>
            <span className="job-department">{j.department}</span>
            <h2>{j.title}</h2>
            <p className="job-meta">
              {j.location} · {j.type}
            </p>
            <p className="job-description">{j.description}</p>
            <div className="skill-tags">
              {j.skills.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
            <div className="job-card-footer">
              <strong>{j.salary}</strong>
              <button
                className="button primary"
                disabled={applied.includes(j.id)}
                onClick={() => setSelected(j)}
              >
                {applied.includes(j.id) ? (
                  <>
                    <Check size={14} />
                    Applied
                  </>
                ) : (
                  <>
                    Apply now
                    <ArrowUpRight size={14} />
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label="Apply for job"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon-button modal-close"
              aria-label="Close application"
              onClick={() => setSelected(null)}
            >
              <X size={20} />
            </button>
            <span className="modal-symbol">
              <BriefcaseBusiness size={22} />
            </span>
            <h2>{selected.title}</h2>
            <p className="muted">
              Bring your story. We’ll bring the possibilities.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const f = new FormData(e.currentTarget);
                try {
                  if (mode === "live")
                    await api("/applications", "POST", {
                      jobId: selected.id,
                      name: String(f.get("name")),
                      resumeText: String(f.get("resumeText")),
                      skills: skills.split(",").map((s) => s.trim()),
                    });
                  const ids = [...applied, selected.id];
                  setApplied(ids);
                  if (mode === "demo")
                    localStorage.setItem(
                      "hireflow-applied",
                      JSON.stringify(ids),
                    );
                  else
                    setMyApplications((prev) => [
                      ...prev,
                      {
                        id: crypto.randomUUID(),
                        jobId: selected.id,
                        stage: "Applied",
                        job: { title: selected.title },
                      },
                    ]);
                  setSelected(null);
                  notify(
                    mode === "demo"
                      ? "Demo application saved in this browser"
                      : "Application submitted. Good luck!",
                  );
                } catch (e) {
                  notify((e as Error).message);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <label>
                Full name
                <input
                  required
                  name="name"
                  defaultValue={mode === "live" ? user.name : ""}
                />
              </label>
              <label>
                Resume text
                <textarea
                  name="resumeText"
                  rows={6}
                  required
                  minLength={50}
                  maxLength={20000}
                  placeholder="Paste your resume here..."
                />
              </label>
              {mode === "demo" ? (
                <p className="form-note">
                  Demo applications stay in this browser. Connect a database to
                  submit real applications.
                </p>
              ) : user.role !== "CANDIDATE" ? (
                <p className="form-error">
                  Sign in with a candidate account to apply.
                </p>
              ) : null}
              <button
                className="button primary"
                disabled={
                  busy || (mode === "live" && user.role !== "CANDIDATE")
                }
              >
                {busy ? (
                  <LoaderCircle size={15} className="spin" />
                ) : (
                  <ArrowUpRight size={15} />
                )}
                Submit application
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

function AuthPage({
  register,
  mode,
  notify,
  toast,
}: {
  register: boolean;
  mode: string;
  notify: (m: string) => void;
  toast: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <div className="auth-shell">
      <section className="auth-story">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Workflow size={23} />
          </span>
          hireflow.
        </Link>
        <div>
          <span className="eyebrow">GREAT TEAMS DON’T HAPPEN BY CHANCE.</span>
          <h1>
            Make room
            <br />
            for great
            <br />
            <em>people.</em>
          </h1>
          <p>
            A little less process.
            <br />A lot more possibility.
          </p>
        </div>
        <span className="auth-footer">
          Your next great hire starts with a connection.
        </span>
        <div className="auth-decoration" />
      </section>
      <section className="auth-form">
        <Link href="/" className="text-link auth-back">
          <ChevronLeft size={15} />
          Back to workspace
        </Link>
        <span className="modal-symbol">
          <Sparkles size={23} />
        </span>
        <h2>{register ? "Start something great." : "Welcome back."}</h2>
        <p className="muted">
          {register
            ? "Your next chapter in hiring starts here."
            : "Good people. Great possibilities. Let’s get back to it."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const f = new FormData(e.currentTarget);
            try {
              if (mode === "demo") {
                notify(
                  "Connect a PostgreSQL database to enable account creation and sign-in.",
                );
                return;
              }
              const result = await api(
                `/auth/${register ? "register" : "login"}`,
                "POST",
                Object.fromEntries(f),
              );
              router.replace(
                result.user.role === "CANDIDATE" ? "/portal" : "/",
              );
              router.refresh();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {register && (
            <label>
              Full name
              <input
                name="name"
                required
                autoComplete="name"
                placeholder="Alex Morgan"
                maxLength={80}
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={10}
              maxLength={128}
              autoComplete={register ? "new-password" : "current-password"}
              placeholder="At least 10 characters"
            />
          </label>
          {register && (
            <label>
              I’m here to
              <select name="role">
                <option value="RECRUITER">Build a great team</option>
                <option value="CANDIDATE">Find my next opportunity</option>
              </select>
            </label>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="button primary" disabled={busy}>
            {busy ? (
              <LoaderCircle className="spin" size={16} />
            ) : (
              <ArrowRight size={16} />
            )}{" "}
            {register ? "Create your account" : "Sign in to HireFlow"}
          </button>
        </form>
        <p className="auth-toggle">
          {register ? "Already part of the team?" : "New around here?"}{" "}
          <Link href={register ? "/login" : "/register"}>
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
        {toast && (
          <p className="form-note" role="status">
            {toast}
          </p>
        )}
      </section>
    </div>
  );
}
