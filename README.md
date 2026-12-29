# Concept Gap Compass

# Build a Complete AI-Powered Learning Intelligence Web Application

## Project Name
Concept Detective AI

## Tagline
"Discover the Gap. Understand the Concept. Track Your Growth."

## Project Overview
Build a modern, responsive, professional educational web application called **Concept Detective AI** for school and college students.

This is NOT a normal AI chatbot or PDF summarizer.

The main purpose is to identify students' knowledge gaps, detect concepts they struggle with, provide a personalised learning roadmap, track daily learning activities, and measure improvement through before-and-after assessments.

The application must focus on real learning progress rather than simply displaying attractive charts.

## 1. Design and UI Requirements

Create a premium, modern SaaS-style educational dashboard.

- Clean, professional and intuitive interface.
- Light theme with navy blue, white and subtle purple accents.
- Modern typography and consistent spacing.
- Rounded cards and subtle shadows.
- Professional charts and progress indicators.
- Responsive design for desktop, tablet and mobile.
- Sidebar navigation with icons.
- Avoid unnecessary animations and decorative elements.
- Use consistent colours throughout the application.

## 2. Authentication and Student Profile

Create:
- Student registration and login.
- Student name and profile.
- Student category: School or College.
- Class/grade or college year.
- Subject selection.
- Learning goals.
- Dashboard personalised for each student.

Students must only access their own private learning records.

## 3. Initial Diagnostic Assessment

Allow students to select a subject and topic.

Generate or provide an initial assessment before learning.

Include:
- Multiple-choice questions.
- Short-answer questions.
- Answer evaluation.
- Score calculation.
- Topic-wise performance.
- Identification of incorrect answers.

Save this as the student's BEFORE learning assessment.

## 4. Knowledge Gap Detection

Analyse assessment results and identify:

- Strong concepts.
- Moderately understood concepts.
- Weak concepts.
- Repeated mistakes.
- Missing prerequisite concepts.

Create a concept dependency map showing relationships between topics.

Do not randomly label a concept as weak. Base classifications on actual assessment evidence.

## 5. Traffic Light Concept Mastery System

Every topic must have one of three statuses:

RED – Needs Improvement:
Student has low understanding and needs to revisit foundational concepts.

YELLOW – Moderate:
Student has partial understanding and requires additional practice.

GREEN – Good:
Student has demonstrated good understanding.

Use these indicators throughout the dashboard and topic map.

Initial suggested score thresholds:
- RED: Below 50%
- YELLOW: 50% to 74%
- GREEN: 75% and above.

Make thresholds configurable.

Update the status automatically using assessment and reassessment results. Repeated mistakes can trigger additional review recommendations.

## 6. Personalised Learning Roadmap

Generate an individual learning roadmap based on identified knowledge gaps.

Include:
- Concepts to learn first.
- Prerequisite concepts.
- Daily study tasks.
- Recommended practice questions.
- Completion status.
- Next recommended concept.

Students must be able to mark tasks as completed.

Prioritise RED topics and their missing prerequisites.

## 7. Study Material Upload and RAG Preparation

Allow students to upload PDF study materials.

Include:
- PDF upload.
- Document name and subject.
- Document list.
- Upload status.
- Extracted text preview.
- Search and retrieval-ready document structure.

Prepare this module for future IBM Granite and Retrieval-Augmented Generation integration.

Do not pretend that AI-powered PDF answers work until a real model and retrieval backend are connected.

## 8. Daily Learning Activity Tracking

Track:
- Topic studied.
- Date of study.
- Time spent.
- Tasks completed.
- Practice questions attempted.
- Study materials uploaded.
- Student-reported difficulties.

Provide a daily activity log and calendar.

## 9. Before and After Learning Comparison

THIS IS ONE OF THE MOST IMPORTANT FEATURES.

For every selected topic:

BEFORE LEARNING:
- Conduct an initial assessment.
- Store the score.
- Record topic-wise weaknesses.
- Store the initial traffic light status.

AFTER LEARNING:
- Let the student follow the personalised roadmap.
- Conduct a new reassessment.
- Store the new score.
- Compare both results.

Display:
- Before score.
- After score.
- Improvement percentage points.
- Previous and current traffic light status.
- Concepts that improved.
- Concepts that still need attention.

Example:

Python Functions:
Before: 30% – RED
After: 80% – GREEN
Improvement: 50 percentage points.

Never use sample scores as actual student results.

## 10. Daily AI Learning Analysis

Create a daily learning analysis dashboard.

Analyse:
- Daily assessment performance.
- Repeated mistakes.
- Completed learning tasks.
- Study activities.
- Uploaded materials.
- Topic mastery changes.

Generate:
- Today's learning summary.
- Weak concepts.
- Improvement observations.
- Recommended tasks for tomorrow.

Clearly distinguish actual assessment evidence from self-reported study activity.

## 11. Progress Dashboard

Create visualisations for:

- Overall learning progress.
- Topic-wise mastery.
- Red, Yellow and Green topic distribution.
- Daily study activity.
- Weekly performance.
- Monthly performance.
- Before and after assessment comparisons.
- Completed and pending learning tasks.

Include useful filters for subject, topic and date.

## 12. Feedback and Sentiment Analysis

Allow students to submit feedback about learning explanations and recommendations.

Prepare a sentiment analysis module that can classify feedback as:
- Positive.
- Negative.
- Neutral.

Design this module so TextBlob can be integrated through a Python backend later.

## 13. Navigation

Create these sidebar sections:

1. Dashboard
2. My Subjects
3. Diagnostic Assessment
4. Knowledge Gap Analysis
5. Learning Roadmap
6. Study Materials
7. Daily Activity
8. Progress Reports
9. Feedback
10. Profile and Settings

## 14. Technical Requirements

Use:
- React and TypeScript.
- Tailwind CSS.
- Reusable components.
- Supabase for authentication and database.
- Supabase Row Level Security for student data privacy.
- Database tables for students, subjects, topics, assessments, answers, learning plans, activities, uploaded documents, progress records and feedback.

Use a clean and scalable database structure.

Keep AI functionality modular so IBM Granite, RAG, LangChain, FAISS and TextBlob can be integrated through a secure backend later.

Never expose API keys in frontend code.

## 15. Important Functional Requirements

- All navigation links must work.
- All forms must have validation.
- Assessment scores must be calculated correctly.
- Student data must persist in the database.
- Traffic light statuses must update from actual assessment results.
- Before-and-after comparison must use stored records.
- Dashboard charts must use real student data.
- Empty states should be displayed when there is no data.
- Include meaningful loading and error states.
- Do not create fake AI responses or fake learning results.
- Do not leave important buttons as non-functional placeholders.

## 16. Development Priority

Build in this order:

1. Complete application layout and navigation.
2. Authentication and student profile.
3. Subject and topic management.
4. Diagnostic assessment and scoring.
5. Traffic light mastery indicators.
6. Learning roadmap.
7. Before-and-after comparison.
8. Daily activity tracking.
9. Progress dashboard.
10. PDF upload and feedback modules.

First deliver a complete, functional foundation with a polished interface and real database persistence.

The final result should look and behave like a professional educational technology product suitable for a college mini-project demonstration and a developer portfolio.

Do not simplify the core idea into a normal chatbot. Preserve the main innovation: continuous learning gap detection, personalised recovery and evidence-based daily progress tracking.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://concept-gap-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b14e3556-19d5-5ee5-b5e1-2c15dd9c7328).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
