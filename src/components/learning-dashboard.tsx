import { useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  FileText,
  Flag,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageSquareText,
  Search,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";

type SectionId =
  | "dashboard"
  | "subjects"
  | "assessment"
  | "gaps"
  | "roadmap"
  | "materials"
  | "activity"
  | "reports"
  | "feedback"
  | "profile";

type NavItem = {
  id: SectionId;
  label: string;
  icon: LucideIcon;
};

const learningItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "subjects", label: "My Subjects", icon: BookOpen },
  { id: "assessment", label: "Diagnostic Assessment", icon: ClipboardCheck },
  { id: "gaps", label: "Knowledge Gap Analysis", icon: BrainCircuit },
  { id: "roadmap", label: "Learning Roadmap", icon: Flag },
  { id: "materials", label: "Study Materials", icon: FileText },
  { id: "activity", label: "Daily Activity", icon: Activity },
  { id: "reports", label: "Progress Reports", icon: TrendingUp },
  { id: "feedback", label: "Feedback", icon: MessageSquareText },
];

const accountItems: NavItem[] = [
  { id: "profile", label: "Profile & settings", icon: Settings2 },
];

const sectionDetails: Record<SectionId, { title: string; description: string }> = {
  dashboard: {
    title: "Dashboard",
    description: "A clear picture of what you know — and what to learn next.",
  },
  subjects: {
    title: "My Subjects",
    description: "Organize your subjects and the concepts you want to understand.",
  },
  assessment: {
    title: "Diagnostic Assessment",
    description: "Start with a baseline. Your first assessment becomes the evidence for your learning plan.",
  },
  gaps: {
    title: "Knowledge Gap Analysis",
    description: "See strengths, gaps, and prerequisite concepts grounded in your answers.",
  },
  roadmap: {
    title: "Learning Roadmap",
    description: "A recovery plan will take shape after your baseline assessment.",
  },
  materials: {
    title: "Study Materials",
    description: "Keep your learning documents together and ready for future retrieval-based study.",
  },
  activity: {
    title: "Daily Activity",
    description: "A personal record of study time, practice, and the difficulties you report.",
  },
  reports: {
    title: "Progress Reports",
    description: "Compare real before-and-after assessments as your understanding grows.",
  },
  feedback: {
    title: "Feedback",
    description: "Tell us which explanations and recommendations help you learn.",
  },
  profile: {
    title: "Profile & settings",
    description: "Your student details, learning goals, and mastery preferences.",
  },
};

export function LearningDashboard() {
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeDetails = sectionDetails[activeSection];

  const navigateTo = (section: SectionId) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="hidden min-h-screen border-r border-sidebar-border bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <BrandBlock />
        <nav className="flex-1 overflow-y-auto px-3 pb-5" aria-label="Main navigation">
          <p className="px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Learning space
          </p>
          <NavList items={learningItems} active={activeSection} onNavigate={navigateTo} />
          <p className="px-3 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Your account
          </p>
          <NavList items={accountItems} active={activeSection} onNavigate={navigateTo} />
        </nav>
        <EvidenceNote />
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-foreground/20 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside
            className="flex h-full w-[min(84vw,320px)] flex-col border-r border-sidebar-border bg-sidebar shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between pr-3">
              <BrandBlock />
              <button
                type="button"
                aria-label="Close navigation"
                className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 pb-5" aria-label="Mobile navigation">
              <p className="px-3 pb-2 pt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Learning space
              </p>
              <NavList items={learningItems} active={activeSection} onNavigate={navigateTo} />
              <p className="px-3 pb-2 pt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                Your account
              </p>
              <NavList items={accountItems} active={activeSection} onNavigate={navigateTo} />
            </nav>
            <EvidenceNote />
          </aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-md">
          <div className="mx-auto flex h-[68px] max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-7 xl:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation"
                className="rounded-xl border border-border bg-card p-2 text-foreground shadow-sm transition hover:bg-accent lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="size-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-muted-foreground">
                  Learning space <span className="px-1.5 text-border">/</span>{activeDetails.title}
                </p>
                <p className="hidden text-sm font-semibold text-foreground sm:block">Concept Detective AI</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand sm:inline-flex">
                <span className="size-1.5 rounded-full bg-brand" />
                Evidence-first learning
              </span>
              <div className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-xs font-bold text-brand shadow-sm" aria-label="Student account">
                <span>ST</span>
              </div>
              <ChevronDown className="hidden size-4 text-muted-foreground sm:block" aria-hidden="true" />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 pb-12 pt-7 sm:px-7 sm:pt-9 xl:px-10">
          <div className="mb-7 flex flex-col justify-between gap-5 md:mb-8 md:flex-row md:items-end">
            <div className="max-w-3xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1 text-[11px] font-semibold tracking-wide text-brand">
                <Sparkles className="size-3.5" />
                YOUR LEARNING, MADE VISIBLE
              </div>
              <h1 className="text-[26px] font-bold tracking-[-0.035em] text-foreground sm:text-[32px]">
                {activeSection === "dashboard" ? "Discover what you know." : activeDetails.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
                {activeSection === "dashboard"
                  ? "Build understanding one concept at a time, with a plan shaped by your own progress."
                  : activeDetails.description}
              </p>
            </div>
            {activeSection === "dashboard" && (
              <button
                type="button"
                onClick={() => navigateTo("assessment")}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_8px_22px_-12px_var(--primary)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ClipboardCheck className="size-4" />
                Start a diagnostic
                <ArrowRight className="size-4" />
              </button>
            )}
          </div>

          {activeSection === "dashboard" ? (
            <DashboardHome onNavigate={navigateTo} />
          ) : (
            <SectionHome section={activeSection} onNavigate={navigateTo} />
          )}
        </main>
      </div>
    </div>
  );
}

function BrandBlock() {
  return (
    <div className="px-5 pb-4 pt-6">
      <p className="text-[17px] font-extrabold tracking-[-0.045em] text-foreground">
        Concept Detective <span className="text-brand">AI</span>
      </p>
      <p className="mt-1 text-[10px] font-medium tracking-[0.08em] text-muted-foreground">
        Discover the gap. Grow with purpose.
      </p>
    </div>
  );
}

function NavList({
  items,
  active,
  onNavigate,
}: {
  items: NavItem[];
  active: SectionId;
  onNavigate: (id: SectionId) => void;
}) {
  return (
    <ul className="space-y-1">
      {items.map(({ id, label, icon: Icon }) => {
        const selected = id === active;
        return (
          <li key={id}>
            <button
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => onNavigate(id)}
              className={`group flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-[12.5px] font-medium transition-colors ${
                selected
                  ? "bg-brand-soft text-brand"
                  : "text-ink-soft hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon className={`size-[17px] shrink-0 ${selected ? "text-brand" : "text-muted-foreground group-hover:text-accent-foreground"}`} strokeWidth={1.8} />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              {selected && <span className="size-1.5 shrink-0 rounded-full bg-brand" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function EvidenceNote() {
  return (
    <div className="mx-3 mb-4 rounded-2xl border border-brand/10 bg-brand-soft/60 p-3.5">
      <div className="flex items-center gap-2 text-xs font-bold text-brand">
        <BrainCircuit className="size-4" />
        Evidence comes first
      </div>
      <p className="mt-1.5 text-[11px] leading-[1.55] text-muted-foreground">
        Mastery insights are based on assessment answers, never guesses.
      </p>
    </div>
  );
}

function DashboardHome({ onNavigate }: { onNavigate: (id: SectionId) => void }) {
  return (
    <div className="space-y-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Learning overview">
        <MetricCard icon={ClipboardCheck} label="Assessments" value="—" caption="No baseline yet" accent="brand" />
        <MetricCard icon={BrainCircuit} label="Concepts mapped" value="—" caption="Waiting for your answers" accent="violet" />
        <MetricCard icon={Target} label="Mastery progress" value="—" caption="Progress appears as you learn" accent="green" />
        <MetricCard icon={CalendarDays} label="Study activity" value="—" caption="Your daily log starts here" accent="amber" />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(300px,0.82fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand"><BrainCircuit className="size-[17px]" /></span>
                <h2 className="text-base font-bold tracking-tight">Your concept mastery</h2>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">Topic status will reflect your actual diagnostic and reassessment answers.</p>
            </div>
            <button type="button" onClick={() => onNavigate("gaps")} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              View analysis <ArrowRight className="size-3.5" />
            </button>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <MasteryKey color="red" name="Needs improvement" threshold="Below 50%" />
            <MasteryKey color="yellow" name="Moderate" threshold="50–74%" />
            <MasteryKey color="green" name="Good understanding" threshold="75% and above" />
          </div>
          <div className="mt-5 flex min-h-[164px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/70 px-4 py-6 text-center">
            <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm"><Search className="size-5" /></span>
            <p className="text-sm font-semibold text-foreground">No concepts mapped yet</p>
            <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">Take your first diagnostic to reveal concept strengths, learning gaps, and any prerequisites to revisit.</p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-brand/15 bg-[linear-gradient(145deg,var(--card),var(--brand-soft))] p-5 shadow-[0_8px_28px_-22px_oklch(0.32_0.08_278/0.5)] sm:p-6">
          <div className="absolute -right-7 -top-8 size-32 rounded-full border border-brand/10" />
          <div className="relative flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-xl bg-card text-brand shadow-sm"><Lightbulb className="size-[18px]" /></span>
            <span className="rounded-full border border-brand/15 bg-card/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand">Your next step</span>
          </div>
          <div className="relative mt-5">
            <h2 className="text-lg font-bold tracking-tight">Start with a baseline</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Choose a subject and topic. Your answers help build a personal roadmap grounded in what you already understand.</p>
          </div>
          <button type="button" onClick={() => onNavigate("assessment")} className="relative mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110">
            Set up an assessment <ArrowRight className="size-4" />
          </button>
          <p className="relative mt-3 text-center text-[11px] text-muted-foreground">Your score stays blank until you complete it.</p>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(300px,0.82fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight">Your subjects</h2>
              <p className="mt-1 text-xs text-muted-foreground">Study areas you want to make progress in.</p>
            </div>
            <button type="button" onClick={() => onNavigate("subjects")} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              Manage subjects <ArrowRight className="size-3.5" />
            </button>
          </div>
          <div className="mt-4 flex min-h-[118px] items-center gap-4 rounded-xl border border-dashed border-border bg-background/60 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><BookOpen className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Add a subject to get started</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">Your subject list will be personal to your account.</p>
            </div>
            <button type="button" aria-label="Open my subjects" onClick={() => onNavigate("subjects")} className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-brand transition hover:bg-brand-soft"><ArrowRight className="size-4" /></button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight">Recent activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">Your learning, day by day.</p>
            </div>
            <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Activity className="size-4" /></span>
          </div>
          <div className="mt-4 flex min-h-[118px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-3 py-4 text-center">
            <p className="text-sm font-semibold">A fresh start</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">Completed tasks, practice, and study sessions will appear here.</p>
            <button type="button" onClick={() => onNavigate("activity")} className="mt-2 text-xs font-semibold text-brand hover:underline">Open daily activity</button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><CircleHelp className="size-4" /></span>
          <div>
            <p className="text-xs font-semibold">A note about AI analysis</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">Automated explanations and document answers are not active yet. No AI-generated learning results are shown as fact.</p>
          </div>
        </div>
        <button type="button" onClick={() => onNavigate("materials")} className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-brand hover:underline">
          Explore study materials <ArrowRight className="size-3.5" />
        </button>
      </section>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  caption,
  accent,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  caption: string;
  accent: "brand" | "violet" | "green" | "amber";
}) {
  const accentClasses = {
    brand: "bg-brand-soft text-brand",
    violet: "bg-secondary text-secondary-foreground",
    green: "bg-status-green-soft text-status-green",
    amber: "bg-status-yellow-soft text-status-yellow",
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-[0_5px_20px_-18px_oklch(0.28_0.05_267/0.35)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        <span className={`flex size-8 items-center justify-center rounded-lg ${accentClasses[accent]}`}><Icon className="size-4" /></span>
      </div>
      <p className="mt-4 text-[26px] font-bold leading-none tracking-[-0.04em] text-foreground">{value}</p>
      <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{caption}</p>
    </div>
  );
}

function MasteryKey({ color, name, threshold }: { color: "red" | "yellow" | "green"; name: string; threshold: string }) {
  const colorClasses = {
    red: "bg-status-red-soft text-status-red border-status-red/15",
    yellow: "bg-status-yellow-soft text-status-yellow border-status-yellow/20",
    green: "bg-status-green-soft text-status-green border-status-green/15",
  };
  const dotClasses = {
    red: "bg-status-red",
    yellow: "bg-status-yellow",
    green: "bg-status-green",
  };
  return (
    <div className={`rounded-xl border p-3 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2">
        <span className={`size-2 rounded-full ${dotClasses[color]}`} />
        <p className="text-[11px] font-bold">{name}</p>
      </div>
      <p className="mt-1.5 pl-4 text-[10px] font-medium opacity-80">{threshold}</p>
    </div>
  );
}

function SectionHome({ section, onNavigate }: { section: SectionId; onNavigate: (id: SectionId) => void }) {
  const [showSetup, setShowSetup] = useState(false);
  const detail = sectionDetails[section];
  const sectionIcons: Record<SectionId, LucideIcon> = {
    dashboard: LayoutDashboard,
    subjects: BookOpen,
    assessment: ClipboardCheck,
    gaps: BrainCircuit,
    roadmap: Flag,
    materials: FileText,
    activity: Activity,
    reports: TrendingUp,
    feedback: MessageSquareText,
    profile: Settings2,
  };
  const Icon = sectionIcons[section];
  const noDataCopy: Record<SectionId, string> = {
    dashboard: "Your learning dashboard will fill in as you complete real assessments and study activities.",
    subjects: "Add your first subject before choosing a topic for a diagnostic.",
    assessment: "Choose a subject and topic to set up a baseline. Your actual score will only appear after you complete the questions.",
    gaps: "Concept strengths, weak areas, repeated mistakes, and prerequisites appear here after an assessment has been completed.",
    roadmap: "Your personal learning tasks will be prioritized from RED topics and their missing prerequisites after your baseline.",
    materials: "No documents yet. PDF upload and text extraction will be available in the connected student workspace.",
    activity: "Your calendar and activity log will show time studied, tasks completed, practice, and self-reported difficulties.",
    reports: "Before-and-after comparisons appear after you complete an initial assessment and a reassessment for the same topic.",
    feedback: "Share feedback after using a learning explanation or recommendation. Sentiment labels will only be added when analysis is connected.",
    profile: "Create your private student profile to personalize subjects, study goals, and school or college details.",
  };
  const actionLabel: Partial<Record<SectionId, string>> = {
    subjects: "Add a subject",
    assessment: "Choose a subject",
    roadmap: "Start with a diagnostic",
    materials: "View upload options",
    activity: "Set up a subject",
    feedback: "See learning progress",
    profile: "Set up my profile",
  };
  const destinations: Partial<Record<SectionId, SectionId>> = {
    roadmap: "assessment",
    activity: "subjects",
    feedback: "reports",
    materials: "subjects",
  };
  const primaryAction = actionLabel[section];

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon className="size-5" /></span>
          <div>
            <h2 className="text-base font-bold">{section === "assessment" ? "Set up your baseline" : `Your ${detail.title.toLowerCase()} starts here`}</h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">{noDataCopy[section]}</p>
          </div>
        </div>

        {section === "assessment" && (
          <div className="mt-6 grid gap-3 rounded-xl border border-border bg-background/70 p-4 sm:grid-cols-2 sm:p-5">
            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
              Subject
              <input disabled placeholder="Add a subject first" className="h-10 rounded-lg border border-input bg-muted/50 px-3 text-sm font-normal text-muted-foreground outline-hidden" />
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
              Topic
              <input disabled placeholder="Choose a subject first" className="h-10 rounded-lg border border-input bg-muted/50 px-3 text-sm font-normal text-muted-foreground outline-hidden" />
            </label>
            <p className="text-[11px] leading-5 text-muted-foreground sm:col-span-2">First add a subject and topic. Then you can start a baseline assessment and save your answers as real evidence.</p>
            <button type="button" onClick={() => onNavigate("subjects")} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:col-span-2 sm:w-fit">
              Go to My Subjects <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {section === "subjects" && (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-background/60 p-5">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">Start your subject list</p>
                <p className="mt-1 text-xs text-muted-foreground">Your records will be private to your student account.</p>
              </div>
              <button type="button" onClick={() => setShowSetup((value) => !value)} className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:bg-accent">
                {showSetup ? "Close setup" : "Open subject setup"} <ArrowRight className="size-3.5" />
              </button>
            </div>
            {showSetup && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-xs leading-5 text-muted-foreground">Student accounts and saved subjects are being connected. Once ready, you can add a subject, choose its school or college level, and create topics for assessment.</p>
                <button type="button" onClick={() => onNavigate("profile")} className="mt-3 text-xs font-semibold text-brand hover:underline">Review profile setup</button>
              </div>
            )}
          </div>
        )}

        {section === "profile" && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <ProfileField label="Student name" value="Set up with your account" />
            <ProfileField label="Student category" value="School or college" />
            <ProfileField label="Class or year" value="Choose your level" />
            <ProfileField label="Learning goals" value="Add goals that matter to you" />
            <button type="button" onClick={() => setShowSetup((value) => !value)} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:col-span-2 sm:w-fit">
              {showSetup ? "Profile setup is coming next" : "Prepare profile setup"} <ArrowRight className="size-4" />
            </button>
          </div>
        )}

        {section === "reports" && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <ReportPlaceholder label="Before score" note="Recorded after baseline" icon={ArrowDownRight} />
            <ReportPlaceholder label="After score" note="Recorded after reassessment" icon={ArrowUpRight} />
            <ReportPlaceholder label="Improvement" note="Compared in percentage points" icon={TrendingUp} />
          </div>
        )}

        {section === "gaps" && (
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <MasteryKey color="red" name="Needs improvement" threshold="Evidence: assessment" />
            <MasteryKey color="yellow" name="Moderate" threshold="Evidence: assessment" />
            <MasteryKey color="green" name="Good understanding" threshold="Evidence: assessment" />
          </div>
        )}

        {section === "roadmap" && (
          <div className="mt-6 space-y-3">
            <RoadmapPlaceholder step="01" title="Identify a topic" detail="Choose the subject and concept you want to learn." />
            <RoadmapPlaceholder step="02" title="Take a baseline" detail="Your answers identify what to focus on first." />
            <RoadmapPlaceholder step="03" title="Follow your recovery plan" detail="Personal tasks are prioritized from actual gaps and prerequisites." />
          </div>
        )}

        {section === "feedback" && (
          <div className="mt-6 rounded-xl border border-border bg-background/70 p-4 sm:p-5">
            <label htmlFor="feedback-preview" className="text-xs font-semibold">What would you like to share?</label>
            <textarea id="feedback-preview" disabled placeholder="Feedback opens after you have tried a learning explanation or recommendation." className="mt-2 min-h-24 w-full resize-y rounded-lg border border-input bg-muted/50 px-3 py-2.5 text-sm text-muted-foreground outline-hidden" />
            <p className="mt-2 text-[11px] text-muted-foreground">Feedback sentiment will stay unclassified until a real analysis service is connected.</p>
          </div>
        )}

        {section === "materials" && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-brand/10 bg-brand-soft/50 p-4">
            <FileText className="mt-0.5 size-4 shrink-0 text-brand" />
            <p className="text-xs leading-5 text-muted-foreground">The document area is designed for PDF upload, extracted-text previews, and retrieval-ready organization. AI answers will not be shown until a real model and retrieval service are connected.</p>
          </div>
        )}

        {section === "activity" && (
          <div className="mt-6 grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Empty weekly activity calendar">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
              <div key={`${day}-${index}`} className="text-center">
                <p className="mb-2 text-[10px] font-semibold text-muted-foreground">{day}</p>
                <div className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-border bg-background/60 text-[10px] text-muted-foreground">—</div>
              </div>
            ))}
          </div>
        )}

        {primaryAction && section !== "subjects" && section !== "assessment" && section !== "profile" && (
          <button type="button" onClick={() => onNavigate(destinations[section] ?? "assessment")} className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:brightness-110">
            {primaryAction} <ArrowRight className="size-4" />
          </button>
        )}
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)]">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand"><CheckCircle2 className="size-4" /></span>
            <h2 className="text-sm font-bold">What happens next</h2>
          </div>
          <ol className="mt-4 space-y-3">
            <NextStep number="1" title="Set up your profile" active={section === "profile"} onClick={() => onNavigate("profile")} />
            <NextStep number="2" title="Add a subject and topic" active={section === "subjects"} onClick={() => onNavigate("subjects")} />
            <NextStep number="3" title="Take your baseline assessment" active={section === "assessment"} onClick={() => onNavigate("assessment")} />
          </ol>
        </div>
        <div className="rounded-2xl border border-brand/10 bg-brand-soft/45 p-5">
          <div className="flex items-center gap-2 text-brand"><Sparkles className="size-4" /><p className="text-xs font-bold">Built around real progress</p></div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">A traffic-light status is earned through assessment results. Self-reported activity stays clearly separate from demonstrated understanding.</p>
        </div>
      </aside>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-3.5">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-xs font-semibold text-foreground">{value}</p>
    </div>
  );
}

function ReportPlaceholder({ label, note, icon: Icon }: { label: string; note: string; icon: LucideIcon }) {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-3.5">
      <span className="flex size-7 items-center justify-center rounded-lg bg-secondary text-secondary-foreground"><Icon className="size-3.5" /></span>
      <p className="mt-3 text-xs font-bold">{label}</p>
      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{note}</p>
      <p className="mt-2 text-lg font-bold text-muted-foreground">—</p>
    </div>
  );
}

function RoadmapPlaceholder({ step, title, detail }: { step: string; title: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-background/70 p-3.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-[10px] font-bold text-brand">{step}</span>
      <div><p className="text-xs font-bold">{title}</p><p className="mt-1 text-[11px] leading-4 text-muted-foreground">{detail}</p></div>
    </div>
  );
}

function NextStep({ number, title, active, onClick }: { number: string; title: string; active: boolean; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-accent ${active ? "bg-brand-soft/70" : ""}`}>
        <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${active ? "bg-brand text-primary-foreground" : "border border-border bg-background text-muted-foreground"}`}>{number}</span>
        <span className="min-w-0 flex-1 text-xs font-semibold">{title}</span>
        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}