import { useEffect, useState, type FormEvent } from "react";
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

const accountItems: NavItem[] = [{ id: "profile", label: "Profile & settings", icon: Settings2 }];

const SUBJECTS_STORAGE_KEY = "concept-detective-subjects";
const PROFILE_STORAGE_KEY = "concept-detective-profile";
const ASSESSMENTS_STORAGE_KEY = "concept-detective-assessments";
const FEEDBACK_STORAGE_KEY = "concept-detective-feedback";
const ACTIVITY_STORAGE_KEY = "concept-detective-activities";
const ROADMAP_STORAGE_KEY = "concept-detective-roadmap";

type StudentProfile = {
  studentName: string;
  category: "School" | "College" | "";
  classOrYear: string;
  learningGoals: string;
};

const EMPTY_PROFILE: StudentProfile = {
  studentName: "",
  category: "",
  classOrYear: "",
  learningGoals: "",
};

type AssessmentQuestion = {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
};

type AssessmentAnswer = {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
};

type BaselineAssessment = {
  id: string;
  subject: string;
  topic: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  status: "red" | "yellow" | "green";
  answers: AssessmentAnswer[];
  createdAt: string;
  attemptType?: "baseline" | "reassessment";
  prerequisites?: string[];
};

type LearningActivity = {
  id: string;
  subject: string;
  topic: string;
  date: string;
  minutes: number;
  tasksCompleted: number;
  practiceAttempts: number;
  difficulty: string;
};

type SubmittedFeedback = {
  id: string;
  category: string;
  message: string;
  sentiment: "Unclassified";
  createdAt: string;
};

type RoadmapTask = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

type RoadmapItem = {
  key: string;
  subject: string;
  topic: string;
  status: "red" | "yellow";
  score: number;
  prerequisites: string[];
  tasks: RoadmapTask[];
};

const ASSESSMENT_QUESTIONS: Record<string, AssessmentQuestion[]> = {
  "mathematics/algebra": [
    {
      id: "algebra-1",
      question: "What is the value of x in x + 7 = 12?",
      options: ["3", "4", "5", "19"],
      answerIndex: 2,
    },
    {
      id: "algebra-2",
      question: "Which expression is equivalent to 3(x + 2)?",
      options: ["3x + 2", "3x + 6", "x + 6", "5x"],
      answerIndex: 1,
    },
    {
      id: "algebra-3",
      question: "If y = 2x and x = 4, what is y?",
      options: ["2", "4", "6", "8"],
      answerIndex: 3,
    },
    {
      id: "algebra-4",
      question: "What is the coefficient of x in 7x - 3?",
      options: ["-3", "3", "7", "x"],
      answerIndex: 2,
    },
  ],
  "mathematics/functions": [
    {
      id: "functions-1",
      question: "For f(x) = x + 2, what is f(3)?",
      options: ["1", "3", "5", "6"],
      answerIndex: 2,
    },
    {
      id: "functions-2",
      question: "Which value is the input of a function?",
      options: ["Domain value", "Range value", "Output", "Graph point"],
      answerIndex: 0,
    },
    {
      id: "functions-3",
      question: "Which notation represents the output of function f for input x?",
      options: ["f + x", "f(x)", "x/f", "xf"],
      answerIndex: 1,
    },
    {
      id: "functions-4",
      question: "For g(x) = 2x, what is g(5)?",
      options: ["7", "10", "25", "32"],
      answerIndex: 1,
    },
  ],
  "computer science/python": [
    {
      id: "python-1",
      question: "Which syntax creates a list in Python?",
      options: ["{1, 2}", "[1, 2]", "(1, 2)", "<1, 2>"],
      answerIndex: 1,
    },
    {
      id: "python-2",
      question: "What does len([2, 4, 6]) return?",
      options: ["2", "3", "6", "12"],
      answerIndex: 1,
    },
    {
      id: "python-3",
      question: "Which keyword defines a function in Python?",
      options: ["func", "define", "def", "function"],
      answerIndex: 2,
    },
    {
      id: "python-4",
      question: "What is returned by 7 // 2?",
      options: ["3", "3.5", "4", "14"],
      answerIndex: 0,
    },
  ],
};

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
    description:
      "Start with a baseline. Your first assessment becomes the evidence for your learning plan.",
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
    description:
      "Keep your learning documents together and ready for future retrieval-based study.",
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

function getAssessmentQuestions(subject: string, topic: string): AssessmentQuestion[] {
  const key = `${subject.trim().toLowerCase()}/${topic.trim().toLowerCase()}`;
  if (ASSESSMENT_QUESTIONS[key]) return ASSESSMENT_QUESTIONS[key];

  const topicName = topic.trim();
  return [
    {
      id: "concept-1",
      question: `Which statement best shows your current understanding of ${topicName}?`,
      options: [
        "I can explain it accurately and apply it",
        "I understand parts but make mistakes",
        "I recognize the term but cannot explain it",
        "I am unsure about the concept",
      ],
      answerIndex: 0,
    },
    {
      id: "concept-2",
      question: `How confidently could you solve a new problem about ${topicName}?`,
      options: [
        "Independently and consistently",
        "With some guidance",
        "Only by following a worked example",
        "I could not solve it",
      ],
      answerIndex: 0,
    },
    {
      id: "concept-3",
      question: `When checking an answer about ${topicName}, what do you usually do?`,
      options: [
        "Verify the method and the result",
        "Check only the final number or wording",
        "Assume it is right",
        "Skip the answer check",
      ],
      answerIndex: 0,
    },
    {
      id: "concept-4",
      question: `Which resource would help you most with ${topicName} right now?`,
      options: [
        "Practice that targets each step",
        "A long summary without practice",
        "Another unrelated topic",
        "No learning activity",
      ],
      answerIndex: 0,
    },
  ];
}

function getMasteryStatus(score: number): "red" | "yellow" | "green" {
  if (score >= 75) return "green";
  if (score >= 50) return "yellow";
  return "red";
}

function generateRoadmap(assessments: BaselineAssessment[]): RoadmapItem[] {
  const chronological = [...assessments].sort(
    (first, second) => new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime(),
  );
  const latestByTopic = new Map<string, BaselineAssessment>();
  chronological.forEach((assessment) => {
    const key = `${assessment.subject.toLocaleLowerCase()}::${assessment.topic.toLocaleLowerCase()}`;
    latestByTopic.set(key, assessment);
  });

  const repeatedIncorrect = new Map<string, AssessmentQuestion & { count: number }>();
  chronological.forEach((assessment) => {
    const questions = getAssessmentQuestions(assessment.subject, assessment.topic);
    assessment.answers.forEach((answer) => {
      if (answer.correct) return;
      const question = questions.find((item) => item.id === answer.questionId);
      if (!question) return;
      const key = `${assessment.subject.toLocaleLowerCase()}::${assessment.topic.toLocaleLowerCase()}::${answer.questionId}`;
      const existing = repeatedIncorrect.get(key);
      repeatedIncorrect.set(key, {
        ...question,
        count: (existing?.count ?? 0) + 1,
      });
    });
  });

  return [...latestByTopic.entries()]
    .map(([key, assessment]) => ({ key, assessment }))
    .filter(({ assessment }) => assessment.status === "red" || assessment.status === "yellow")
    .sort((first, second) => {
      if (first.assessment.status !== second.assessment.status) {
        return first.assessment.status === "red" ? -1 : 1;
      }
      return first.assessment.topic.localeCompare(second.assessment.topic);
    })
    .map(({ key, assessment }) => {
      const topicKey = `${assessment.subject.toLocaleLowerCase()}::${assessment.topic.toLocaleLowerCase()}`;
      const prereqs = [...new Set(assessment.prerequisites ?? [])].filter(
        (prerequisite) => prerequisite.trim().length > 0,
      );
      const tasks: RoadmapTask[] = [];

      prereqs.forEach((prerequisite) => {
        tasks.push({
          id: `${key}-prerequisite-${prerequisite}`,
          title: `Revisit prerequisite: ${prerequisite}`,
          description: `Review ${prerequisite} before continuing with ${assessment.topic}.`,
          completed: false,
        });
      });

      const incorrectCount = assessment.answers.filter((answer) => !answer.correct).length;
      if (incorrectCount > 0) {
        tasks.push({
          id: `${key}-incorrect-review`,
          title: `Review missed answers in ${assessment.topic}`,
          description: `Review the ${incorrectCount} incorrect answer${incorrectCount === 1 ? "" : "s"} recorded in the latest assessment.`,
          completed: false,
        });
      }

      [...repeatedIncorrect.entries()]
        .filter(([repeatedKey]) => repeatedKey.startsWith(`${topicKey}::`))
        .filter(([, repeatedQuestion]) => repeatedQuestion.count > 1)
        .forEach(([repeatedKey, repeatedQuestion]) => {
          tasks.push({
            id: `${key}-repeated-${repeatedKey.split("::").at(-1)}`,
            title: `Correct repeated mistake: ${assessment.topic}`,
            description: `Revisit "${repeatedQuestion.question}" and use the correct answer: ${repeatedQuestion.options[repeatedQuestion.answerIndex]}.`,
            completed: false,
          });
        });

      tasks.push({
        id: `${key}-practice`,
        title: `Practice ${assessment.topic}`,
        description: `Complete practice that targets ${assessment.topic} and the concepts recorded as needing improvement.`,
        completed: false,
      });
      tasks.push({
        id: `${key}-reassessment`,
        title: `Reassess ${assessment.topic}`,
        description: `Take a new diagnostic for ${assessment.topic} after the learning tasks are completed.`,
        completed: false,
      });

      return {
        key,
        subject: assessment.subject,
        topic: assessment.topic,
        status: assessment.status,
        score: assessment.score,
        prerequisites: prereqs,
        tasks,
      };
    });
}

export function LearningDashboard() {
  const [activeSection, setActiveSection] = useState<SectionId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeDetails = sectionDetails[activeSection];

  const navigateTo = (section: SectionId) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="learning-shell min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="learning-sidebar hidden min-h-screen border-r border-sidebar-border bg-sidebar lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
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
        <div
          className="fixed inset-0 z-30 bg-foreground/20 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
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
        <header className="learning-header sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-md">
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
                  Learning space <span className="px-1.5 text-border">/</span>
                  {activeDetails.title}
                </p>
                <p className="hidden text-sm font-semibold text-foreground sm:block">
                  Concept Detective AI
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-brand/15 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand sm:inline-flex">
                <span className="size-1.5 rounded-full bg-brand" />
                Evidence-first learning
              </span>
              <div
                className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-xs font-bold text-brand shadow-sm"
                aria-label="Student account"
              >
                <span>ST</span>
              </div>
              <ChevronDown
                className="hidden size-4 text-muted-foreground sm:block"
                aria-hidden="true"
              />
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
              <h1 className="text-[27px] font-bold tracking-[-0.04em] text-foreground sm:text-[34px]">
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
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_10px_24px_-12px_var(--primary)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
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
              className={`group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[13px] font-semibold transition-all ${
                selected
                  ? "bg-brand-soft text-brand"
                  : "text-ink-soft hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <Icon
                className={`size-[17px] shrink-0 ${selected ? "text-brand" : "text-muted-foreground group-hover:text-accent-foreground"}`}
                strokeWidth={1.8}
              />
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
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [assessments, setAssessments] = useState<BaselineAssessment[]>([]);
  const [activities, setActivities] = useState<LearningActivity[]>([]);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile) as Partial<StudentProfile>;
        setProfile({
          studentName:
            typeof parsedProfile.studentName === "string" ? parsedProfile.studentName : "",
          category:
            parsedProfile.category === "School" || parsedProfile.category === "College"
              ? parsedProfile.category
              : "",
          classOrYear:
            typeof parsedProfile.classOrYear === "string" ? parsedProfile.classOrYear : "",
          learningGoals:
            typeof parsedProfile.learningGoals === "string" ? parsedProfile.learningGoals : "",
        });
      }

      const savedSubjects = window.localStorage.getItem(SUBJECTS_STORAGE_KEY);
      if (savedSubjects) {
        const parsedSubjects: unknown = JSON.parse(savedSubjects);
        if (Array.isArray(parsedSubjects)) {
          setSubjects(
            parsedSubjects.filter((subject): subject is string => typeof subject === "string"),
          );
        }
      }

      const savedAssessments = window.localStorage.getItem(ASSESSMENTS_STORAGE_KEY);
      if (savedAssessments) {
        const parsedAssessments: unknown = JSON.parse(savedAssessments);
        if (Array.isArray(parsedAssessments)) {
          setAssessments(parsedAssessments as BaselineAssessment[]);
        }
      }

      const savedActivities = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
      if (savedActivities) {
        const parsedActivities: unknown = JSON.parse(savedActivities);
        if (Array.isArray(parsedActivities)) {
          setActivities(parsedActivities as LearningActivity[]);
        }
      }
    } catch (error) {
      console.error("Unable to load dashboard data.", error);
    }
  }, []);

  const welcomeName = profile.studentName.trim();
  const nextStep = !welcomeName
    ? "Set up your profile"
    : subjects.length === 0
      ? "Add a subject"
      : assessments.length === 0
        ? "Take your baseline assessment"
        : "Review your knowledge gaps";
  const nextStepDestination: SectionId = !welcomeName
    ? "profile"
    : subjects.length === 0
      ? "subjects"
      : assessments.length === 0
        ? "assessment"
        : "gaps";

  return (
    <div className="space-y-5">
      <section
        className="rounded-2xl border border-border bg-card px-5 py-4 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:px-6"
        aria-label="Student welcome"
      >
        <p className="text-sm font-semibold text-foreground">
          {welcomeName ? `Welcome back, ${welcomeName}.` : "Welcome to your learning space."}
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {welcomeName
            ? "Here is a clear view of your learning progress and next step."
            : "Set up your profile to personalize this learning overview."}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Learning overview">
        <MetricCard
          icon={ClipboardCheck}
          label="Assessments"
          value={String(assessments.length)}
          caption={assessments.length === 0 ? "No assessments recorded" : "Baselines recorded"}
          accent="brand"
        />
        <MetricCard
          icon={BrainCircuit}
          label="Concepts mapped"
          value={String(assessments.length)}
          caption={assessments.length === 0 ? "No concepts assessed" : "Assessed topics"}
          accent="violet"
        />
        <MetricCard
          icon={Target}
          label="Mastery progress"
          value={
            assessments.length === 0
              ? "Not assessed"
              : `${Math.round(assessments.reduce((total, item) => total + item.score, 0) / assessments.length)}%`
          }
          caption={
            assessments.length === 0 ? "No assessment evidence yet" : "Average baseline score"
          }
          accent="green"
        />
        <MetricCard
          icon={CalendarDays}
          label="Study activity"
          value={String(activities.reduce((total, item) => total + item.minutes, 0))}
          caption={
            activities.length === 0
              ? "No study activity recorded"
              : `${activities.length} study ${activities.length === 1 ? "entry" : "entries"} recorded`
          }
          accent="amber"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(300px,0.82fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <BrainCircuit className="size-[17px]" />
                </span>
                <h2 className="text-base font-bold tracking-tight">Your concept mastery</h2>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Topic status will reflect your actual diagnostic and reassessment answers.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("gaps")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              View analysis <ArrowRight className="size-3.5" />
            </button>
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            <MasteryKey color="red" name="Needs improvement" threshold="Below 50%" />
            <MasteryKey color="yellow" name="Moderate" threshold="50–74%" />
            <MasteryKey color="green" name="Good understanding" threshold="75% and above" />
          </div>
          {assessments.length === 0 ? (
            <div className="mt-5 flex min-h-[164px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/70 px-4 py-6 text-center">
              <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm">
                <Search className="size-5" />
              </span>
              <p className="text-sm font-semibold text-foreground">No concepts mapped yet</p>
              <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
                Take your first diagnostic to reveal concept strengths and learning gaps.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-2">
              {assessments
                .slice(-4)
                .reverse()
                .map((assessment) => (
                  <div
                    key={assessment.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{assessment.topic}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">{assessment.subject}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-bold">{assessment.score}%</p>
                      <p className="mt-1 text-[10px] capitalize text-muted-foreground">
                        {assessment.status === "red"
                          ? "Needs improvement"
                          : assessment.status === "yellow"
                            ? "Moderate"
                            : "Good understanding"}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-brand/15 bg-[linear-gradient(145deg,var(--card),var(--brand-soft))] p-5 shadow-[0_8px_28px_-22px_oklch(0.32_0.08_278/0.5)] sm:p-6">
          <div className="absolute -right-7 -top-8 size-32 rounded-full border border-brand/10" />
          <div className="relative flex items-center justify-between">
            <span className="flex size-9 items-center justify-center rounded-xl bg-card text-brand shadow-sm">
              <Lightbulb className="size-[18px]" />
            </span>
            <span className="rounded-full border border-brand/15 bg-card/80 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand">
              Your next step
            </span>
          </div>
          <div className="relative mt-5">
            <h2 className="text-lg font-bold tracking-tight">{nextStep}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {!welcomeName
                ? "Add your student details before building a personal learning plan."
                : subjects.length === 0
                  ? "Choose a subject so you can organize topics and begin a diagnostic."
                  : assessments.length === 0
                    ? "Choose a subject and topic to create your first evidence-based baseline."
                    : "Review the topics and mastery levels identified by your completed assessments."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate(nextStepDestination)}
            className="relative mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
          >
            {nextStep} <ArrowRight className="size-4" />
          </button>
          <p className="relative mt-3 text-center text-[11px] text-muted-foreground">
            This step is based on the data saved in your learning space.
          </p>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.58fr)_minmax(300px,0.82fr)]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight">Your subjects</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Study areas you want to make progress in.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("subjects")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
            >
              Manage subjects <ArrowRight className="size-3.5" />
            </button>
          </div>
          <div className="mt-4 flex min-h-[118px] items-center gap-4 rounded-xl border border-dashed border-border bg-background/60 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <BookOpen className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {subjects.length === 0
                  ? "Add a subject to get started"
                  : `${subjects.length} saved ${subjects.length === 1 ? "subject" : "subjects"}`}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {subjects.length === 0
                  ? "No subjects have been saved yet."
                  : subjects.slice(0, 3).join(", ") +
                    (subjects.length > 3 ? ` and ${subjects.length - 3} more` : "")}
              </p>
            </div>
            <button
              type="button"
              aria-label="Open my subjects"
              onClick={() => onNavigate("subjects")}
              className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-brand transition hover:bg-brand-soft"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight">Recent activity</h2>
              <p className="mt-1 text-xs text-muted-foreground">Your learning, day by day.</p>
            </div>
            <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <Activity className="size-4" />
            </span>
          </div>
          <div className="mt-4 flex min-h-[118px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-3 py-4 text-center">
            {assessments.length === 0 ? (
              <>
                <p className="text-sm font-semibold">No recent learning activity</p>
                <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                  Completed assessments and study sessions will appear here.
                </p>
              </>
            ) : (
              (() => {
                const latest = assessments[assessments.length - 1];
                return (
                  <>
                    <p className="text-sm font-semibold">Baseline completed</p>
                    <p className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">
                      {latest.topic} · {latest.subject} · {latest.score}%
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate("reports")}
                      className="mt-2 text-xs font-semibold text-brand hover:underline"
                    >
                      View progress
                    </button>
                  </>
                );
              })()
            )}
          </div>
        </div>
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
    <div className="learning-metric-card rounded-2xl border border-border bg-card p-4 shadow-[0_8px_28px_-24px_oklch(0.28_0.05_267/0.55)] sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-muted-foreground">{label}</p>
        <span
          className={`flex size-8 items-center justify-center rounded-lg ${accentClasses[accent]}`}
        >
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 text-[26px] font-bold leading-none tracking-[-0.04em] text-foreground">
        {value}
      </p>
      <p className="mt-2 text-[11px] leading-4 text-muted-foreground">{caption}</p>
    </div>
  );
}

function MasteryKey({
  color,
  name,
  threshold,
}: {
  color: "red" | "yellow" | "green";
  name: string;
  threshold: string;
}) {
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

function SectionHome({
  section,
  onNavigate,
}: {
  section: SectionId;
  onNavigate: (id: SectionId) => void;
}) {
  const [showSetup, setShowSetup] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectName, setSubjectName] = useState("");
  const [subjectsLoaded, setSubjectsLoaded] = useState(false);
  const [subjectError, setSubjectError] = useState<string | null>(null);
  const [profile, setProfile] = useState<StudentProfile>(EMPTY_PROFILE);
  const [profileDraft, setProfileDraft] = useState<StudentProfile>(EMPTY_PROFILE);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [assessmentSubject, setAssessmentSubject] = useState("");
  const [assessmentTopic, setAssessmentTopic] = useState("");
  const [assessmentQuestions, setAssessmentQuestions] = useState<AssessmentQuestion[]>([]);
  const [assessmentAnswers, setAssessmentAnswers] = useState<Record<string, number>>({});
  const [assessmentResult, setAssessmentResult] = useState<BaselineAssessment | null>(null);
  const [assessmentError, setAssessmentError] = useState<string | null>(null);
  const [assessments, setAssessments] = useState<BaselineAssessment[]>([]);
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([]);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);
  const [feedbackCategory, setFeedbackCategory] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackStatus, setFeedbackStatus] = useState<string | null>(null);
  const [feedbackItems, setFeedbackItems] = useState<SubmittedFeedback[]>([]);
  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [activitySubject, setActivitySubject] = useState("");
  const [activityTopic, setActivityTopic] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [activityMinutes, setActivityMinutes] = useState("");
  const [activityTasks, setActivityTasks] = useState("");
  const [activityPractice, setActivityPractice] = useState("");
  const [activityDifficulty, setActivityDifficulty] = useState("");
  const [activityError, setActivityError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedSubjects = window.localStorage.getItem(SUBJECTS_STORAGE_KEY);
      if (savedSubjects) {
        const parsedSubjects: unknown = JSON.parse(savedSubjects);
        if (Array.isArray(parsedSubjects)) {
          setSubjects(
            parsedSubjects.filter((subject): subject is string => typeof subject === "string"),
          );
        }
      }
    } catch (error) {
      console.error("Unable to load saved subjects.", error);
      setSubjectError("Saved subjects could not be loaded.");
    }
    setSubjectsLoaded(true);
  }, []);

  useEffect(() => {
    if (!subjectsLoaded) return;

    try {
      window.localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects));
    } catch (error) {
      console.error("Unable to save subjects.", error);
      setSubjectError("Subjects could not be saved in this browser.");
    }
  }, [subjects, subjectsLoaded]);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (savedProfile) {
        const parsedProfile = JSON.parse(savedProfile) as Partial<StudentProfile>;
        const loadedProfile: StudentProfile = {
          studentName:
            typeof parsedProfile.studentName === "string" ? parsedProfile.studentName : "",
          category:
            parsedProfile.category === "School" || parsedProfile.category === "College"
              ? parsedProfile.category
              : "",
          classOrYear:
            typeof parsedProfile.classOrYear === "string" ? parsedProfile.classOrYear : "",
          learningGoals:
            typeof parsedProfile.learningGoals === "string" ? parsedProfile.learningGoals : "",
        };
        const hasSavedProfile =
          Boolean(loadedProfile.studentName.trim()) &&
          Boolean(loadedProfile.category) &&
          Boolean(loadedProfile.classOrYear.trim()) &&
          Boolean(loadedProfile.learningGoals.trim());
        setProfile(loadedProfile);
        setProfileDraft(loadedProfile);
        setProfileSaved(hasSavedProfile);
      }
    } catch (error) {
      console.error("Unable to load saved profile.", error);
      setProfileError("Saved profile could not be loaded.");
    }
  }, []);

  useEffect(() => {
    try {
      const savedAssessments = window.localStorage.getItem(ASSESSMENTS_STORAGE_KEY);
      if (savedAssessments) {
        const parsedAssessments: unknown = JSON.parse(savedAssessments);
        if (Array.isArray(parsedAssessments)) {
          setAssessments(parsedAssessments as BaselineAssessment[]);
        }
      }
    } catch (error) {
      console.error("Unable to load assessments.", error);
      setAssessmentError("Saved assessment results could not be loaded.");
    }
  }, []);

  useEffect(() => {
    if (assessments.length === 0) {
      setRoadmapItems([]);
      return;
    }

    try {
      const savedRoadmap = window.localStorage.getItem(ROADMAP_STORAGE_KEY);
      let savedItems: RoadmapItem[] = [];
      if (savedRoadmap) {
        const parsedRoadmap: unknown = JSON.parse(savedRoadmap);
        if (Array.isArray(parsedRoadmap)) {
          savedItems = parsedRoadmap as RoadmapItem[];
        }
      }
      const completionByTask = new Map<string, boolean>();
      savedItems.forEach((item) => {
        item.tasks.forEach((task) => completionByTask.set(task.id, task.completed));
      });
      const generated = generateRoadmap(assessments).map((item) => ({
        ...item,
        tasks: item.tasks.map((task) => ({
          ...task,
          completed: completionByTask.get(task.id) ?? false,
        })),
      }));
      setRoadmapItems(generated);
      window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(generated));
      setRoadmapError(null);
    } catch (error) {
      console.error("Unable to update roadmap.", error);
      setRoadmapError("The learning roadmap could not be saved in this browser.");
    }
  }, [assessments]);

  useEffect(() => {
    try {
      const savedActivities = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
      if (savedActivities) {
        const parsedActivities: unknown = JSON.parse(savedActivities);
        if (Array.isArray(parsedActivities)) {
          setActivities(parsedActivities as LearningActivity[]);
        }
      }
    } catch (error) {
      console.error("Unable to load learning activities.", error);
      setActivityError("Saved learning activity could not be loaded.");
    }
  }, []);

  useEffect(() => {
    try {
      const savedFeedback = window.localStorage.getItem(FEEDBACK_STORAGE_KEY);
      if (savedFeedback) {
        const parsedFeedback: unknown = JSON.parse(savedFeedback);
        if (Array.isArray(parsedFeedback)) {
          setFeedbackItems(parsedFeedback as SubmittedFeedback[]);
        }
      }
    } catch (error) {
      console.error("Unable to load feedback.", error);
      setFeedbackError("Saved feedback could not be loaded.");
    }
  }, []);

  const addSubject = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = subjectName.trim();
    if (!trimmedName) {
      setSubjectError("Enter a subject name.");
      return;
    }
    if (
      subjects.some((subject) => subject.toLocaleLowerCase() === trimmedName.toLocaleLowerCase())
    ) {
      setSubjectError("That subject has already been added.");
      return;
    }

    setSubjects((currentSubjects) => [...currentSubjects, trimmedName]);
    setSubjectName("");
    setSubjectError(null);
  };

  const toggleRoadmapTask = (itemKey: string, taskId: string) => {
    const updated = roadmapItems.map((item) =>
      item.key === itemKey
        ? {
            ...item,
            tasks: item.tasks.map((task) =>
              task.id === taskId ? { ...task, completed: !task.completed } : task,
            ),
          }
        : item,
    );
    try {
      window.localStorage.setItem(ROADMAP_STORAGE_KEY, JSON.stringify(updated));
      setRoadmapItems(updated);
      setRoadmapError(null);
    } catch (error) {
      console.error("Unable to save roadmap progress.", error);
      setRoadmapError("Task progress could not be saved in this browser.");
    }
  };

  const startAssessment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = assessmentSubject.trim();
    const topic = assessmentTopic.trim();
    if (!subject) {
      setAssessmentError("Choose a saved subject.");
      return;
    }
    if (!topic) {
      setAssessmentError("Enter the topic you want to assess.");
      return;
    }

    setAssessmentQuestions(getAssessmentQuestions(subject, topic));
    setAssessmentAnswers({});
    setAssessmentResult(null);
    setAssessmentError(null);
  };

  const submitAssessment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (assessmentQuestions.some((question) => assessmentAnswers[question.id] === undefined)) {
      setAssessmentError("Answer every question before submitting.");
      return;
    }

    const answers: AssessmentAnswer[] = assessmentQuestions.map((question) => {
      const selectedIndex = assessmentAnswers[question.id];
      return {
        questionId: question.id,
        selectedIndex,
        correct: selectedIndex === question.answerIndex,
      };
    });
    const correctAnswers = answers.filter((answer) => answer.correct).length;
    const score = Math.round((correctAnswers / assessmentQuestions.length) * 100);
    const result: BaselineAssessment = {
      id: `${Date.now()}-${assessmentSubject}-${assessmentTopic}`,
      subject: assessmentSubject.trim(),
      topic: assessmentTopic.trim(),
      score,
      correctAnswers,
      totalQuestions: assessmentQuestions.length,
      status: getMasteryStatus(score),
      answers,
      createdAt: new Date().toISOString(),
      attemptType: assessments.some(
        (assessment) =>
          assessment.subject.toLocaleLowerCase() === assessmentSubject.trim().toLocaleLowerCase() &&
          assessment.topic.toLocaleLowerCase() === assessmentTopic.trim().toLocaleLowerCase(),
      )
        ? "reassessment"
        : "baseline",
    };
    const savedAssessments = [...assessments, result];

    try {
      window.localStorage.setItem(ASSESSMENTS_STORAGE_KEY, JSON.stringify(savedAssessments));
      setAssessments(savedAssessments);
      setAssessmentResult(result);
      setAssessmentError(null);
    } catch (error) {
      console.error("Unable to save assessment.", error);
      setAssessmentError("The assessment could not be saved in this browser.");
    }
  };

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedProfile: StudentProfile = {
      studentName: profileDraft.studentName.trim(),
      category: profileDraft.category,
      classOrYear: profileDraft.classOrYear.trim(),
      learningGoals: profileDraft.learningGoals.trim(),
    };

    if (!trimmedProfile.studentName) {
      setProfileError("Enter your student name.");
      return;
    }
    if (!trimmedProfile.category) {
      setProfileError("Choose School or College.");
      return;
    }
    if (!trimmedProfile.classOrYear) {
      setProfileError("Enter your class or year.");
      return;
    }
    if (!trimmedProfile.learningGoals) {
      setProfileError("Enter at least one learning goal.");
      return;
    }

    try {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(trimmedProfile));
      setProfile(trimmedProfile);
      setProfileDraft(trimmedProfile);
      setProfileSaved(true);
      setProfileError(null);
      setShowSetup(false);
    } catch (error) {
      console.error("Unable to save profile.", error);
      setProfileError("Your profile could not be saved in this browser.");
    }
  };

  const openProfileSetup = () => {
    setProfileDraft(profileSaved ? profile : EMPTY_PROFILE);
    setProfileError(null);
    setShowSetup(true);
  };

  const cancelProfileEdit = () => {
    setProfileDraft(profile);
    setProfileError(null);
    setShowSetup(false);
  };

  const saveLearningActivity = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = activitySubject.trim();
    const topic = activityTopic.trim();
    const minutes = Number(activityMinutes);
    const tasksCompleted = Number(activityTasks || "0");
    const practiceAttempts = Number(activityPractice || "0");

    if (!subject) {
      setActivityError("Choose a subject.");
      return;
    }
    if (!topic) {
      setActivityError("Enter the topic studied.");
      return;
    }
    if (!activityDate) {
      setActivityError("Choose the activity date.");
      return;
    }
    if (!Number.isFinite(minutes) || minutes <= 0) {
      setActivityError("Enter valid study minutes.");
      return;
    }
    if (
      !Number.isInteger(tasksCompleted) ||
      tasksCompleted < 0 ||
      !Number.isInteger(practiceAttempts) ||
      practiceAttempts < 0
    ) {
      setActivityError("Tasks and practice attempts must be zero or greater.");
      return;
    }

    const activity: LearningActivity = {
      id: `${Date.now()}-activity`,
      subject,
      topic,
      date: activityDate,
      minutes,
      tasksCompleted,
      practiceAttempts,
      difficulty: activityDifficulty.trim(),
    };
    const savedActivities = [activity, ...activities];

    try {
      window.localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(savedActivities));
      setActivities(savedActivities);
      setActivitySubject("");
      setActivityTopic("");
      setActivityDate("");
      setActivityMinutes("");
      setActivityTasks("");
      setActivityPractice("");
      setActivityDifficulty("");
      setActivityError(null);
    } catch (error) {
      console.error("Unable to save learning activity.", error);
      setActivityError("Learning activity could not be saved in this browser.");
    }
  };

  const submitFeedback = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const category = feedbackCategory.trim();
    const message = feedbackMessage.trim();

    if (!category) {
      setFeedbackStatus(null);
      setFeedbackError("Choose a feedback category.");
      return;
    }
    if (!message) {
      setFeedbackStatus(null);
      setFeedbackError("Enter your feedback.");
      return;
    }
    if (message.length < 10) {
      setFeedbackStatus(null);
      setFeedbackError("Feedback must contain at least 10 characters.");
      return;
    }

    const submittedFeedback: SubmittedFeedback = {
      id: `${Date.now()}-feedback`,
      category,
      message,
      sentiment: "Unclassified",
      createdAt: new Date().toISOString(),
    };
    const savedFeedback = [submittedFeedback, ...feedbackItems];

    try {
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(savedFeedback));
      setFeedbackItems(savedFeedback);
      setFeedbackCategory("");
      setFeedbackMessage("");
      setFeedbackError(null);
      setFeedbackStatus("Feedback submitted successfully.");
    } catch (error) {
      console.error("Unable to save feedback.", error);
      setFeedbackStatus(null);
      setFeedbackError("Feedback could not be saved in this browser.");
    }
  };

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
    dashboard:
      "Your learning dashboard will fill in as you complete real assessments and study activities.",
    subjects: "Add your first subject before choosing a topic for a diagnostic.",
    assessment:
      "Choose a subject and topic to set up a baseline. Your actual score will only appear after you complete the questions.",
    gaps: "Concept strengths, weak areas, repeated mistakes, and prerequisites appear here after an assessment has been completed.",
    roadmap:
      "Your personal learning tasks will be prioritized from RED topics and their missing prerequisites after your baseline.",
    materials:
      "No documents yet. PDF upload and text extraction will be available in the connected student workspace.",
    activity:
      "Your calendar and activity log will show time studied, tasks completed, practice, and self-reported difficulties.",
    reports:
      "Before-and-after comparisons appear after you complete an initial assessment and a reassessment for the same topic.",
    feedback:
      "Share feedback after using a learning explanation or recommendation. Sentiment labels will only be added when analysis is connected.",
    profile:
      "Create your private student profile to personalize subjects, study goals, and school or college details.",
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
  const chronologicalAssessments = [...assessments].sort(
    (first, second) => new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime(),
  );
  const latestByTopic = new Map<string, BaselineAssessment>();
  chronologicalAssessments.forEach((assessment) => {
    const key = `${assessment.subject.toLocaleLowerCase()}::${assessment.topic.toLocaleLowerCase()}`;
    latestByTopic.set(key, assessment);
  });
  const topicComparisons = new Map<string, BaselineAssessment[]>();
  chronologicalAssessments.forEach((assessment) => {
    const key = `${assessment.subject}::${assessment.topic}`;
    topicComparisons.set(key, [...(topicComparisons.get(key) ?? []), assessment]);
  });
  const repeatedIncorrectAnswers = new Map<
    string,
    {
      subject: string;
      topic: string;
      question: string;
      selectedAnswer: string;
      correctAnswer: string;
      occurrences: number;
    }
  >();
  chronologicalAssessments.forEach((assessment) => {
    const questions = getAssessmentQuestions(assessment.subject, assessment.topic);
    assessment.answers.forEach((answer) => {
      if (answer.correct) return;
      const question = questions.find((item) => item.id === answer.questionId);
      if (!question) return;
      const key = `${assessment.subject.toLocaleLowerCase()}::${assessment.topic.toLocaleLowerCase()}::${answer.questionId}`;
      const existing = repeatedIncorrectAnswers.get(key);
      repeatedIncorrectAnswers.set(key, {
        subject: assessment.subject,
        topic: assessment.topic,
        question: question.question,
        selectedAnswer: question.options[answer.selectedIndex] ?? "Unknown answer",
        correctAnswer: question.options[question.answerIndex] ?? "Unknown answer",
        occurrences: (existing?.occurrences ?? 0) + 1,
      });
    });
  });
  const recordedRepeatedIncorrectAnswers = [...repeatedIncorrectAnswers.values()].filter(
    (item) => item.occurrences > 1,
  );
  const recordedPrerequisites = [...latestByTopic.values()].flatMap((assessment) =>
    (assessment.prerequisites ?? [])
      .filter((prerequisite) => prerequisite.trim())
      .map((prerequisite) => ({
        topic: assessment.topic,
        subject: assessment.subject,
        prerequisite,
      })),
  );
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  const dailyActivity = activities.filter((activity) => {
    const date = new Date(`${activity.date}T00:00:00`);
    return date >= sevenDaysAgo && date <= now;
  });
  const weeklyMinutes = dailyActivity.reduce((total, activity) => total + activity.minutes, 0);
  const dailyMinutes = new Map<string, number>();
  dailyActivity.forEach((activity) => {
    dailyMinutes.set(activity.date, (dailyMinutes.get(activity.date) ?? 0) + activity.minutes);
  });

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)] sm:p-7">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Icon className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-bold">
              {section === "assessment"
                ? "Set up your baseline"
                : `Your ${detail.title.toLowerCase()} starts here`}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
              {noDataCopy[section]}
            </p>
          </div>
        </div>

        {section === "assessment" && (
          <div className="mt-6">
            {assessmentResult ? (
              <div className="rounded-xl border border-border bg-background/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Baseline result
                    </p>
                    <h3 className="mt-2 text-lg font-bold">
                      {assessmentResult.topic} · {assessmentResult.subject}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {assessmentResult.correctAnswers} of {assessmentResult.totalQuestions}{" "}
                      questions correct
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold">{assessmentResult.score}%</p>
                    <p className="mt-1 text-xs font-semibold capitalize">
                      {assessmentResult.status === "red"
                        ? "Needs improvement"
                        : assessmentResult.status === "yellow"
                          ? "Moderate"
                          : "Good understanding"}
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAssessmentResult(null)}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold"
                  >
                    Take another
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("gaps")}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  >
                    View knowledge gaps
                  </button>
                </div>
              </div>
            ) : assessmentQuestions.length > 0 ? (
              <form
                onSubmit={submitAssessment}
                className="space-y-3 rounded-xl border border-border bg-background/70 p-4 sm:p-5"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                    {assessmentSubject} · {assessmentTopic}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Select one answer for each question.
                  </p>
                </div>
                {assessmentQuestions.map((question, questionIndex) => (
                  <fieldset
                    key={question.id}
                    className="rounded-xl border border-border bg-card p-3.5"
                  >
                    <legend className="px-1 text-xs font-semibold">
                      {questionIndex + 1}. {question.question}
                    </legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {question.options.map((option, optionIndex) => (
                        <label
                          key={option}
                          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs"
                        >
                          <input
                            type="radio"
                            name={question.id}
                            checked={assessmentAnswers[question.id] === optionIndex}
                            onChange={() =>
                              setAssessmentAnswers((current) => ({
                                ...current,
                                [question.id]: optionIndex,
                              }))
                            }
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
                {assessmentError && (
                  <p role="alert" className="text-xs text-destructive">
                    {assessmentError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Submit answers
                </button>
              </form>
            ) : (
              <form
                onSubmit={startAssessment}
                className="grid gap-3 rounded-xl border border-border bg-background/70 p-4 sm:grid-cols-2 sm:p-5"
              >
                <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                  Subject
                  <select
                    value={assessmentSubject}
                    onChange={(event) => setAssessmentSubject(event.target.value)}
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Choose a saved subject</option>
                    {subjects.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                  Topic
                  <input
                    value={assessmentTopic}
                    onChange={(event) => setAssessmentTopic(event.target.value)}
                    placeholder="e.g. Functions"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </label>
                {subjects.length === 0 && (
                  <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
                    Save a subject before starting a diagnostic.
                  </p>
                )}
                {assessmentError && (
                  <p role="alert" className="text-xs text-destructive sm:col-span-2">
                    {assessmentError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  {subjects.length === 0 ? (
                    <button
                      type="button"
                      onClick={() => onNavigate("subjects")}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                    >
                      Go to My Subjects <ArrowRight className="size-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                    >
                      Start assessment <ArrowRight className="size-4" />
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        )}

        {section === "subjects" && (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-background/60 p-5">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">Your subject list</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your records will be private to your student account.
                </p>
              </div>
            </div>
            <form
              onSubmit={addSubject}
              className="mt-4 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row"
            >
              <label className="sr-only" htmlFor="subject-name">
                Subject name
              </label>
              <input
                id="subject-name"
                value={subjectName}
                onChange={(event) => setSubjectName(event.target.value)}
                placeholder="e.g. Mathematics"
                className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-sm outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
              >
                Add
              </button>
            </form>
            {subjectError && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {subjectError}
              </p>
            )}
            {subjects.length > 0 ? (
              <ul className="mt-4 space-y-2" aria-label="Added subjects">
                {subjects.map((subject) => (
                  <li
                    key={subject}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <span className="text-sm font-medium">{subject}</span>
                    <button
                      type="button"
                      aria-label={`Delete ${subject}`}
                      onClick={() =>
                        setSubjects((currentSubjects) =>
                          currentSubjects.filter((item) => item !== subject),
                        )
                      }
                      className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-xs text-muted-foreground">No subjects added yet.</p>
            )}
          </div>
        )}

        {section === "profile" && (
          <div className="mt-6">
            {!showSetup ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <ProfileField
                  label="Student name"
                  value={profileSaved ? profile.studentName : "Set up with your account"}
                />
                <ProfileField
                  label="Student category"
                  value={profileSaved ? profile.category : "School or college"}
                />
                <ProfileField
                  label="Class or year"
                  value={profileSaved ? profile.classOrYear : "Choose your level"}
                />
                <ProfileField
                  label="Learning goals"
                  value={profileSaved ? profile.learningGoals : "Add goals that matter to you"}
                />
                {profileError && (
                  <p role="alert" className="text-xs text-destructive sm:col-span-2">
                    {profileError}
                  </p>
                )}
                <button
                  type="button"
                  onClick={openProfileSetup}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground sm:col-span-2 sm:w-fit"
                >
                  {profileSaved ? "Edit profile" : "Set up profile"}
                  <ArrowRight className="size-4" />
                </button>
              </div>
            ) : (
              <form
                onSubmit={saveProfile}
                className="grid gap-4 rounded-xl border border-border bg-background/70 p-4 sm:grid-cols-2 sm:p-5"
                noValidate
              >
                <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                  Student name
                  <input
                    value={profileDraft.studentName}
                    onChange={(event) =>
                      setProfileDraft((current) => ({
                        ...current,
                        studentName: event.target.value,
                      }))
                    }
                    placeholder="Enter your name"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                  Student category
                  <select
                    value={profileDraft.category}
                    onChange={(event) =>
                      setProfileDraft((current) => ({
                        ...current,
                        category: event.target.value as StudentProfile["category"],
                      }))
                    }
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="">Choose School or College</option>
                    <option value="School">School</option>
                    <option value="College">College</option>
                  </select>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-foreground">
                  Class or year
                  <input
                    value={profileDraft.classOrYear}
                    onChange={(event) =>
                      setProfileDraft((current) => ({
                        ...current,
                        classOrYear: event.target.value,
                      }))
                    }
                    placeholder="e.g. Grade 10 or 2nd year"
                    className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-foreground sm:row-span-2">
                  Learning goals
                  <textarea
                    value={profileDraft.learningGoals}
                    onChange={(event) =>
                      setProfileDraft((current) => ({
                        ...current,
                        learningGoals: event.target.value,
                      }))
                    }
                    placeholder="What do you want to improve?"
                    className="min-h-24 resize-y rounded-lg border border-input bg-card px-3 py-2.5 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
                  />
                </label>
                {profileError && (
                  <p role="alert" className="text-xs text-destructive sm:col-span-2">
                    {profileError}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                  >
                    Save profile
                  </button>
                  <button
                    type="button"
                    onClick={cancelProfileEdit}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {section === "reports" && (
          <div className="mt-6 space-y-5">
            {assessments.length === 0 ? (
              <div className="grid gap-3 sm:grid-cols-3">
                <ReportPlaceholder
                  label="Before score"
                  note="Complete a baseline assessment"
                  icon={ArrowDownRight}
                />
                <ReportPlaceholder
                  label="After score"
                  note="Complete a reassessment"
                  icon={ArrowUpRight}
                />
                <ReportPlaceholder
                  label="Improvement"
                  note="No comparison data available"
                  icon={TrendingUp}
                />
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[...topicComparisons.values()].map((attempts) => {
                    const before = attempts[0];
                    const after = attempts[attempts.length - 1];
                    const compared = attempts.length > 1;
                    const improvement = compared ? after.score - before.score : null;
                    return (
                      <div
                        key={`${before.subject}-${before.topic}`}
                        className="rounded-xl border border-border bg-background/70 p-3.5"
                      >
                        <p className="truncate text-xs font-bold">{before.topic}</p>
                        <p className="mt-1 text-[10px] text-muted-foreground">{before.subject}</p>
                        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                          <div>
                            <p className="text-[10px] text-muted-foreground">Before</p>
                            <p className="mt-1 text-sm font-bold">{before.score}%</p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">After</p>
                            <p className="mt-1 text-sm font-bold">
                              {compared ? `${after.score}%` : "—"}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-muted-foreground">Change</p>
                            <p className="mt-1 text-sm font-bold">
                              {improvement === null
                                ? "—"
                                : `${improvement > 0 ? "+" : ""}${improvement} pp`}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-bold">Assessment score history</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Saved attempts, oldest to newest
                    </p>
                    <div className="mt-4 space-y-3">
                      {chronologicalAssessments.map((assessment) => (
                        <div key={assessment.id}>
                          <div className="mb-1 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-semibold">
                                {assessment.topic}
                              </p>
                              <p className="text-[9px] text-muted-foreground">
                                {new Date(assessment.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <span className="text-xs font-bold">{assessment.score}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-brand"
                              style={{ width: `${Math.max(0, Math.min(100, assessment.score))}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-bold">Concept mastery</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Latest result for each assessed topic
                    </p>
                    <div className="mt-4 space-y-2">
                      {[...latestByTopic.values()].map((assessment) => (
                        <div
                          key={assessment.id}
                          className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-[11px] font-semibold">{assessment.topic}</p>
                            <p className="mt-1 text-[9px] text-muted-foreground">
                              {assessment.subject}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold">{assessment.score}%</p>
                            <p
                              className={`mt-1 text-[9px] font-bold ${
                                assessment.status === "red"
                                  ? "text-status-red"
                                  : assessment.status === "yellow"
                                    ? "text-status-yellow"
                                    : "text-status-green"
                              }`}
                            >
                              {assessment.status === "red"
                                ? "Red"
                                : assessment.status === "yellow"
                                  ? "Yellow"
                                  : "Green"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold">Weekly learning activity</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      Minutes studied in the last 7 days
                    </p>
                  </div>
                  <p className="text-lg font-bold">{weeklyMinutes} min</p>
                </div>
                {dailyActivity.length === 0 ? (
                  <p className="mt-4 text-xs text-muted-foreground">
                    No learning activity was saved for this period.
                  </p>
                ) : (
                  <div className="mt-4 flex h-32 items-end gap-2">
                    {Array.from({ length: 7 }, (_, index) => {
                      const date = new Date(sevenDaysAgo);
                      date.setDate(sevenDaysAgo.getDate() + index);
                      const key = [
                        date.getFullYear(),
                        String(date.getMonth() + 1).padStart(2, "0"),
                        String(date.getDate()).padStart(2, "0"),
                      ].join("-");
                      const minutes = dailyMinutes.get(key) ?? 0;
                      const maximum = Math.max(1, ...Array.from(dailyMinutes.values()));
                      return (
                        <div key={key} className="flex h-full flex-1 items-end gap-1">
                          <div
                            className="w-full rounded-t-md bg-brand"
                            style={{
                              height: `${Math.max(minutes > 0 ? 12 : 0, (minutes / maximum) * 100)}%`,
                            }}
                            title={`${minutes} minutes`}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-background/70 p-4">
                <p className="text-xs font-bold">Remaining learning gaps</p>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  Based on the latest saved assessment
                </p>
                {assessments.length === 0 ? (
                  <p className="mt-4 text-xs text-muted-foreground">
                    No assessment evidence is available.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2">
                    {[...latestByTopic.values()].filter(
                      (assessment) => assessment.status !== "green",
                    ).length === 0 ? (
                      <p className="text-xs text-status-green">
                        No remaining gaps at the current threshold.
                      </p>
                    ) : (
                      [...latestByTopic.values()]
                        .filter((assessment) => assessment.status !== "green")
                        .map((assessment) => (
                          <div
                            key={assessment.id}
                            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
                          >
                            <p className="text-[11px] font-semibold">{assessment.topic}</p>
                            <p className="text-[10px] font-bold text-status-red">
                              {assessment.status === "red" ? "Needs improvement" : "Moderate"}
                            </p>
                          </div>
                        ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {section === "gaps" && (
          <div className="mt-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <MasteryKey color="red" name="Needs improvement" threshold="Below 50%" />
              <MasteryKey color="yellow" name="Moderate" threshold="50–74%" />
              <MasteryKey color="green" name="Good understanding" threshold="75% and above" />
            </div>
            {assessments.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Complete a diagnostic assessment to reveal evidence-based mastery results.
              </p>
            ) : (
              <>
                <div className="space-y-2">
                  {[...latestByTopic.values()].map((assessment) => (
                    <div
                      key={assessment.id}
                      className="rounded-xl border border-border bg-background/70 px-3.5 py-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{assessment.topic}</p>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            {assessment.subject} · {assessment.correctAnswers}/
                            {assessment.totalQuestions} correct
                          </p>
                          <p className="mt-1 text-[10px] text-muted-foreground">
                            Latest assessment: {new Date(assessment.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold">{assessment.score}%</p>
                          <p
                            className={`mt-1 text-[10px] font-bold ${
                              assessment.status === "red"
                                ? "text-status-red"
                                : assessment.status === "yellow"
                                  ? "text-status-yellow"
                                  : "text-status-green"
                            }`}
                          >
                            {assessment.status === "red"
                              ? "Red — Needs improvement"
                              : assessment.status === "yellow"
                                ? "Yellow — Moderate"
                                : "Green — Good understanding"}
                          </p>
                        </div>
                      </div>

                      {assessment.status !== "green" && (
                        <p className="mt-3 border-t border-border pt-3 text-[11px] text-muted-foreground">
                          Concepts needing improvement:{" "}
                          <span className="font-semibold text-foreground">{assessment.topic}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-bold">Repeated incorrect answers</p>
                    {recordedRepeatedIncorrectAnswers.length === 0 ? (
                      <p className="mt-3 text-xs text-muted-foreground">
                        No repeated incorrect answers are recorded in saved assessments.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {recordedRepeatedIncorrectAnswers.map((item) => (
                          <div
                            key={`${item.subject}-${item.topic}-${item.question}`}
                            className="rounded-lg border border-border bg-card px-3 py-2"
                          >
                            <p className="text-[11px] font-semibold">{item.question}</p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                              {item.topic} · Incorrect selection: {item.selectedAnswer}
                            </p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                              Correct answer: {item.correctAnswer} · Recorded {item.occurrences}{" "}
                              times
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-background/70 p-4">
                    <p className="text-xs font-bold">Prerequisite concepts</p>
                    {recordedPrerequisites.length === 0 ? (
                      <p className="mt-3 text-xs text-muted-foreground">
                        No prerequisite concepts are recorded for saved assessments.
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2">
                        {recordedPrerequisites.map((item) => (
                          <div
                            key={`${item.subject}-${item.topic}-${item.prerequisite}`}
                            className="flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-3 py-2"
                          >
                            <p className="text-[11px] font-semibold">{item.prerequisite}</p>
                            <p className="text-[9px] text-muted-foreground">For {item.topic}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {section === "roadmap" && (
          <div className="mt-6 space-y-4">
            {assessments.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Complete a diagnostic assessment to create learning tasks from recorded knowledge
                gaps.
              </p>
            ) : roadmapItems.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No Red or Yellow concepts are recorded. No recovery tasks are currently needed.
              </p>
            ) : (
              roadmapItems.map((item, itemIndex) => {
                const completedCount = item.tasks.filter((task) => task.completed).length;
                return (
                  <div
                    key={item.key}
                    className="rounded-xl border border-border bg-background/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                          Priority {itemIndex + 1} · {item.status === "red" ? "Red" : "Yellow"}
                        </p>
                        <h3 className="mt-1 truncate text-sm font-bold">{item.topic}</h3>
                        <p className="mt-1 text-[10px] text-muted-foreground">
                          {item.subject} · Latest score: {item.score}%
                        </p>
                      </div>
                      <p className="shrink-0 text-xs font-bold">
                        {completedCount}/{item.tasks.length} complete
                      </p>
                    </div>

                    {item.prerequisites.length > 0 && (
                      <p className="mt-3 text-[11px] text-muted-foreground">
                        Recorded prerequisites:{" "}
                        <span className="font-semibold text-foreground">
                          {item.prerequisites.join(", ")}
                        </span>
                      </p>
                    )}

                    <div className="mt-3 space-y-2">
                      {item.tasks.map((task) => (
                        <label
                          key={task.id}
                          className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-card px-3 py-3"
                        >
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleRoadmapTask(item.key, task.id)}
                            className="mt-0.5 size-4 shrink-0"
                          />
                          <span className="min-w-0">
                            <span
                              className={`block text-[11px] font-semibold ${
                                task.completed ? "line-through text-muted-foreground" : ""
                              }`}
                            >
                              {task.title}
                            </span>
                            <span className="mt-1 block text-[10px] leading-4 text-muted-foreground">
                              {task.description}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
            {roadmapError && (
              <p role="alert" className="text-xs text-destructive">
                {roadmapError}
              </p>
            )}
          </div>
        )}

        {section === "feedback" && (
          <form
            onSubmit={submitFeedback}
            className="mt-6 space-y-4 rounded-xl border border-border bg-background/70 p-4 sm:p-5"
            noValidate
          >
            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
              Feedback category
              <select
                value={feedbackCategory}
                onChange={(event) => setFeedbackCategory(event.target.value)}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="">Choose a category</option>
                <option value="Explanation">Learning explanation</option>
                <option value="Assessment">Diagnostic assessment</option>
                <option value="Roadmap">Learning roadmap</option>
                <option value="Study Materials">Study materials</option>
                <option value="App Experience">App experience</option>
                <option value="Other">Other</option>
              </select>
            </label>
            <label className="grid gap-1.5 text-xs font-semibold text-foreground">
              Your feedback
              <textarea
                value={feedbackMessage}
                onChange={(event) => setFeedbackMessage(event.target.value)}
                placeholder="Share what helped, what was unclear, or what could improve."
                className="min-h-28 resize-y rounded-lg border border-input bg-card px-3 py-2.5 text-sm font-normal outline-hidden transition focus-visible:ring-1 focus-visible:ring-ring"
              />
            </label>
            <div className="flex items-center justify-between gap-3">
              <p className="text-[11px] text-muted-foreground">
                Sentiment: <span className="font-semibold">Unclassified</span>
              </p>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                Submit Feedback
              </button>
            </div>
            {feedbackError && (
              <p role="alert" className="text-xs text-destructive">
                {feedbackError}
              </p>
            )}
            {feedbackStatus && (
              <p role="status" className="text-xs font-semibold text-status-green">
                {feedbackStatus}
              </p>
            )}
          </form>
        )}

        {section === "materials" && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-brand/10 bg-brand-soft/50 p-4">
            <FileText className="mt-0.5 size-4 shrink-0 text-brand" />
            <p className="text-xs leading-5 text-muted-foreground">
              The document area is designed for PDF upload, extracted-text previews, and
              retrieval-ready organization. AI answers will not be shown until a real model and
              retrieval service are connected.
            </p>
          </div>
        )}

        {section === "activity" && (
          <div className="mt-6 space-y-4">
            <form
              onSubmit={saveLearningActivity}
              className="grid gap-3 rounded-xl border border-border bg-background/70 p-4 sm:grid-cols-2 sm:p-5"
              noValidate
            >
              <label className="grid gap-1.5 text-xs font-semibold">
                Subject
                <select
                  value={activitySubject}
                  onChange={(event) => setActivitySubject(event.target.value)}
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                >
                  <option value="">Choose a saved subject</option>
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-xs font-semibold">
                Topic studied
                <input
                  value={activityTopic}
                  onChange={(event) => setActivityTopic(event.target.value)}
                  placeholder="e.g. Functions"
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold">
                Date
                <input
                  type="date"
                  value={activityDate}
                  onChange={(event) => setActivityDate(event.target.value)}
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold">
                Study time (minutes)
                <input
                  type="number"
                  min="1"
                  value={activityMinutes}
                  onChange={(event) => setActivityMinutes(event.target.value)}
                  placeholder="30"
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold">
                Tasks completed
                <input
                  type="number"
                  min="0"
                  value={activityTasks}
                  onChange={(event) => setActivityTasks(event.target.value)}
                  placeholder="0"
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold">
                Practice attempts
                <input
                  type="number"
                  min="0"
                  value={activityPractice}
                  onChange={(event) => setActivityPractice(event.target.value)}
                  placeholder="0"
                  className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold sm:col-span-2">
                Difficulty or difficulty notes
                <textarea
                  value={activityDifficulty}
                  onChange={(event) => setActivityDifficulty(event.target.value)}
                  placeholder="What was difficult?"
                  className="min-h-20 resize-y rounded-lg border border-input bg-card px-3 py-2.5 text-sm font-normal"
                />
              </label>
              {activityError && (
                <p role="alert" className="text-xs text-destructive sm:col-span-2">
                  {activityError}
                </p>
              )}
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Save activity
                </button>
              </div>
            </form>
            {activities.length === 0 ? (
              <p className="text-xs text-muted-foreground">No learning activity has been saved.</p>
            ) : (
              <div className="space-y-2">
                {activities.slice(0, 7).map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-3"
                  >
                    <div>
                      <p className="text-xs font-bold">{activity.topic}</p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {activity.subject} ·{" "}
                        {new Date(`${activity.date}T00:00:00`).toLocaleDateString()}
                      </p>
                    </div>
                    <p className="text-xs font-bold">{activity.minutes} min</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {primaryAction &&
          section !== "subjects" &&
          section !== "assessment" &&
          section !== "profile" &&
          section !== "feedback" && (
            <button
              type="button"
              onClick={() => onNavigate(destinations[section] ?? "assessment")}
              className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
            >
              {primaryAction} <ArrowRight className="size-4" />
            </button>
          )}
      </section>

      {section !== "feedback" && (
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-[0_6px_24px_-20px_oklch(0.28_0.05_267/0.4)]">
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <CheckCircle2 className="size-4" />
              </span>
              <h2 className="text-sm font-bold">What happens next</h2>
            </div>
            <ol className="mt-4 space-y-3">
              <NextStep
                number="1"
                title="Set up your profile"
                active={section === "profile"}
                onClick={() => onNavigate("profile")}
              />
              <NextStep
                number="2"
                title="Add a subject and topic"
                active={section === "subjects"}
                onClick={() => onNavigate("subjects")}
              />
              <NextStep
                number="3"
                title="Take your baseline assessment"
                active={section === "assessment"}
                onClick={() => onNavigate("assessment")}
              />
            </ol>
          </div>
          <div className="rounded-2xl border border-brand/10 bg-brand-soft/45 p-5">
            <div className="flex items-center gap-2 text-brand">
              <Sparkles className="size-4" />
              <p className="text-xs font-bold">Built around real progress</p>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              A traffic-light status is earned through assessment results. Self-reported activity
              stays clearly separate from demonstrated understanding.
            </p>
          </div>
        </aside>
      )}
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

function ReportPlaceholder({
  label,
  note,
  icon: Icon,
}: {
  label: string;
  note: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-xl border border-border bg-background/70 p-3.5">
      <span className="flex size-7 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
        <Icon className="size-3.5" />
      </span>
      <p className="mt-3 text-xs font-bold">{label}</p>
      <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{note}</p>
      <p className="mt-2 text-lg font-bold text-muted-foreground">—</p>
    </div>
  );
}

function RoadmapPlaceholder({
  step,
  title,
  detail,
}: {
  step: string;
  title: string;
  detail: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-background/70 p-3.5">
      <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-[10px] font-bold text-brand">
        {step}
      </span>
      <div>
        <p className="text-xs font-bold">{title}</p>
        <p className="mt-1 text-[11px] leading-4 text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function NextStep({
  number,
  title,
  active,
  onClick,
}: {
  number: string;
  title: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={`flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-accent ${active ? "bg-brand-soft/70" : ""}`}
      >
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${active ? "bg-brand text-primary-foreground" : "border border-border bg-background text-muted-foreground"}`}
        >
          {number}
        </span>
        <span className="min-w-0 flex-1 text-xs font-semibold">{title}</span>
        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
      </button>
    </li>
  );
}
