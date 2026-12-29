import { createFileRoute } from "@tanstack/react-router";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Concept Detective AI — Learning dashboard" },
      {
        name: "description",
        content:
          "Discover knowledge gaps, follow a personal learning roadmap, and track progress with evidence.",
      },
      { property: "og:title", content: "Concept Detective AI" },
      {
        property: "og:description",
        content: "Discover the Gap. Understand the Concept. Track Your Growth.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <LearningDashboard />;
}

import { LearningDashboard } from "../components/learning-dashboard";
