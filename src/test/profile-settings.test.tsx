import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { LearningDashboard } from "@/components/learning-dashboard";

describe("Profile & settings", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("shows only saved student data in the dashboard overview", () => {
    window.localStorage.setItem(
      "concept-detective-profile",
      JSON.stringify({
        studentName: "Asha Kumar",
        category: "College",
        classOrYear: "2nd year",
        learningGoals: "Improve calculus",
      }),
    );
    window.localStorage.setItem(
      "concept-detective-subjects",
      JSON.stringify(["Mathematics", "Physics"]),
    );

    render(<LearningDashboard />);

    expect(screen.getByText("Welcome back, Asha Kumar.")).toBeInTheDocument();
    expect(screen.getByText("2 saved subjects")).toBeInTheDocument();
    expect(screen.getByText("Mathematics, Physics")).toBeInTheDocument();
    expect(screen.getAllByText("0")).toHaveLength(3);
    expect(screen.getByText("Not assessed")).toBeInTheDocument();
    expect(screen.getByText("No assessments recorded")).toBeInTheDocument();
  });

  it("runs a diagnostic, calculates its score, and saves the baseline", () => {
    window.localStorage.setItem("concept-detective-subjects", JSON.stringify(["Computer Science"]));

    render(<LearningDashboard />);

    fireEvent.click(screen.getByRole("button", { name: "Diagnostic Assessment" }));
    fireEvent.change(screen.getByLabelText("Subject"), {
      target: { value: "Computer Science" },
    });
    fireEvent.change(screen.getByLabelText("Topic"), {
      target: { value: "Python" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Start assessment" }));

    fireEvent.click(screen.getByLabelText("[1, 2]"));
    screen.getAllByLabelText("3").forEach((radio) => fireEvent.click(radio));
    fireEvent.click(screen.getByLabelText("def"));
    fireEvent.click(screen.getByRole("button", { name: "Submit answers" }));

    expect(screen.getByText("100%")).toBeInTheDocument();
    expect(screen.getByText("4 of 4 questions correct")).toBeInTheDocument();
    expect(screen.getByText("Good understanding")).toBeInTheDocument();

    const saved = JSON.parse(
      window.localStorage.getItem("concept-detective-assessments") ?? "[]",
    ) as Array<{ subject: string; topic: string; score: number }>;
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      subject: "Computer Science",
      topic: "Python",
      score: 100,
    });

    fireEvent.click(screen.getByRole("button", { name: "View knowledge gaps" }));
    expect(screen.getAllByText("Python").length).toBeGreaterThan(0);
    expect(screen.getAllByText("100%").length).toBeGreaterThan(0);
  });

  it("shows only the latest saved assessment analysis and honest repeated-mistake states", () => {
    window.localStorage.setItem(
      "concept-detective-assessments",
      JSON.stringify([
        {
          id: "python-baseline",
          subject: "Computer Science",
          topic: "Python",
          score: 25,
          correctAnswers: 1,
          totalQuestions: 4,
          status: "red",
          answers: [
            { questionId: "python-1", selectedIndex: 0, correct: false },
            { questionId: "python-2", selectedIndex: 0, correct: false },
          ],
          createdAt: "2026-12-28T10:00:00.000Z",
          attemptType: "baseline",
        },
        {
          id: "python-reassessment",
          subject: "Computer Science",
          topic: "Python",
          score: 50,
          correctAnswers: 2,
          totalQuestions: 4,
          status: "yellow",
          answers: [
            { questionId: "python-1", selectedIndex: 0, correct: false },
            { questionId: "python-2", selectedIndex: 0, correct: false },
          ],
          createdAt: "2026-12-30T10:00:00.000Z",
          attemptType: "reassessment",
        },
      ]),
    );

    render(<LearningDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Knowledge Gap Analysis" }));

    expect(screen.getAllByText("Python").length).toBeGreaterThan(0);
    expect(screen.getAllByText("50%").length).toBeGreaterThan(0);
    expect(screen.getByText("Yellow — Moderate")).toBeInTheDocument();
    expect(screen.getByText(/Latest assessment:/)).toHaveTextContent(/Latest assessment:/);
    expect(screen.getByText("Concepts needing improvement:")).toBeInTheDocument();
    expect(screen.getAllByText(/Recorded 2 times/).length).toBeGreaterThan(0);
  });

  it("builds progress reports from saved assessments and activities", () => {
    const assessments = [
      {
        id: "baseline-functions",
        subject: "Mathematics",
        topic: "Functions",
        score: 25,
        correctAnswers: 1,
        totalQuestions: 4,
        status: "red",
        answers: [],
        createdAt: "2026-12-28T10:00:00.000Z",
        attemptType: "baseline",
      },
      {
        id: "reassessment-functions",
        subject: "Mathematics",
        topic: "Functions",
        score: 75,
        correctAnswers: 3,
        totalQuestions: 4,
        status: "green",
        answers: [],
        createdAt: "2026-12-30T10:00:00.000Z",
        attemptType: "reassessment",
      },
    ];
    window.localStorage.setItem("concept-detective-assessments", JSON.stringify(assessments));
    window.localStorage.setItem(
      "concept-detective-activities",
      JSON.stringify([
        {
          id: "activity-1",
          subject: "Mathematics",
          topic: "Functions",
          date: "2026-12-30",
          minutes: 45,
          tasksCompleted: 2,
          practiceAttempts: 5,
          difficulty: "",
        },
      ]),
    );

    render(<LearningDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Progress Reports" }));

    expect(screen.getByText("Assessment score history")).toBeInTheDocument();
    expect(screen.getByText("Concept mastery")).toBeInTheDocument();
    expect(screen.getAllByText("25%").length).toBeGreaterThan(0);
    expect(screen.getAllByText("75%").length).toBeGreaterThan(0);
    expect(screen.getAllByText("+50 pp").length).toBeGreaterThan(0);
    expect(screen.getByText("45 min")).toBeInTheDocument();
  });

  it("saves learning activity and exposes it to the reports section", () => {
    window.localStorage.setItem("concept-detective-subjects", JSON.stringify(["Mathematics"]));

    render(<LearningDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Daily Activity" }));
    fireEvent.change(screen.getByLabelText("Subject"), {
      target: { value: "Mathematics" },
    });
    fireEvent.change(screen.getByLabelText("Topic studied"), {
      target: { value: "Algebra" },
    });
    fireEvent.change(screen.getByLabelText("Date"), {
      target: { value: "2026-12-30" },
    });
    fireEvent.change(screen.getByLabelText("Study time (minutes)"), {
      target: { value: "30" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save activity" }));

    const saved = JSON.parse(
      window.localStorage.getItem("concept-detective-activities") ?? "[]",
    ) as Array<{ subject: string; topic: string; minutes: number }>;
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      subject: "Mathematics",
      topic: "Algebra",
      minutes: 30,
    });
  });

  it("generates and saves roadmap tasks from saved knowledge gaps", () => {
    window.localStorage.setItem(
      "concept-detective-assessments",
      JSON.stringify([
        {
          id: "algebra-red",
          subject: "Mathematics",
          topic: "Algebra",
          score: 25,
          correctAnswers: 1,
          totalQuestions: 4,
          status: "red",
          answers: [{ questionId: "algebra-1", selectedIndex: 0, correct: false }],
          createdAt: "2026-12-29T10:00:00.000Z",
          attemptType: "baseline",
          prerequisites: ["Arithmetic"],
        },
        {
          id: "functions-yellow",
          subject: "Mathematics",
          topic: "Functions",
          score: 50,
          correctAnswers: 2,
          totalQuestions: 4,
          status: "yellow",
          answers: [],
          createdAt: "2026-12-30T10:00:00.000Z",
          attemptType: "reassessment",
        },
      ]),
    );

    render(<LearningDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Learning Roadmap" }));

    expect(screen.getAllByText("Algebra").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Functions").length).toBeGreaterThan(0);
    expect(screen.getByText("Recorded prerequisites:")).toHaveTextContent("Arithmetic");
    expect(screen.getByText(/Priority 1.*Red/)).toBeInTheDocument();
    expect(screen.getByText(/Priority 2.*Yellow/)).toBeInTheDocument();

    const practiceTask = screen.getByRole("checkbox", {
      name: /Practice Algebra/,
    });
    fireEvent.click(practiceTask);
    expect(practiceTask).toBeChecked();

    const saved = JSON.parse(
      window.localStorage.getItem("concept-detective-roadmap") ?? "[]",
    ) as Array<{ topic: string; tasks: Array<{ title: string; completed: boolean }> }>;
    expect(saved.some((item) => item.topic === "Algebra")).toBe(true);
    expect(
      saved
        .find((item) => item.topic === "Algebra")
        ?.tasks.some((task) => task.title === "Practice Algebra" && task.completed),
    ).toBe(true);
  });

  it("validates and saves feedback with unclassified sentiment", () => {
    render(<LearningDashboard />);

    fireEvent.click(screen.getByRole("button", { name: "Feedback" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Feedback" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Choose a feedback category.");
    expect(screen.queryByText("What happens next")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Feedback category"), {
      target: { value: "Roadmap" },
    });
    fireEvent.change(screen.getByLabelText("Your feedback"), {
      target: { value: "The learning roadmap was clear and helpful." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit Feedback" }));

    expect(screen.getByRole("status")).toHaveTextContent("Feedback submitted successfully.");
    expect(screen.getByText("Unclassified")).toBeInTheDocument();

    const saved = JSON.parse(
      window.localStorage.getItem("concept-detective-feedback") ?? "[]",
    ) as Array<{ category: string; message: string; sentiment: string }>;
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      category: "Roadmap",
      message: "The learning roadmap was clear and helpful.",
      sentiment: "Unclassified",
    });
  });

  it("validates, saves, reloads, and edits a student profile", () => {
    const { unmount } = render(<LearningDashboard />);

    fireEvent.click(screen.getByRole("button", { name: "Profile & settings" }));
    fireEvent.click(screen.getByRole("button", { name: "Set up profile" }));
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter your student name.");

    fireEvent.change(screen.getByLabelText("Student name"), {
      target: { value: "Asha Kumar" },
    });
    fireEvent.change(screen.getByLabelText("Student category"), {
      target: { value: "College" },
    });
    fireEvent.change(screen.getByLabelText("Class or year"), {
      target: { value: "2nd year" },
    });
    fireEvent.change(screen.getByLabelText("Learning goals"), {
      target: { value: "Improve calculus and build consistent study habits" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(screen.getByText("Asha Kumar")).toBeInTheDocument();
    expect(screen.getByText("College")).toBeInTheDocument();
    expect(screen.getByText("2nd year")).toBeInTheDocument();
    expect(
      screen.getByText("Improve calculus and build consistent study habits"),
    ).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem("concept-detective-profile") ?? "{}")).toEqual({
      studentName: "Asha Kumar",
      category: "College",
      classOrYear: "2nd year",
      learningGoals: "Improve calculus and build consistent study habits",
    });

    unmount();
    render(<LearningDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Profile & settings" }));

    expect(screen.getByText("Asha Kumar")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit profile" }));

    expect(screen.getByLabelText("Student name")).toHaveValue("Asha Kumar");
    fireEvent.change(screen.getByLabelText("Student name"), {
      target: { value: "Asha R." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(screen.getByText("Asha R.")).toBeInTheDocument();
  }, 10000);
});
