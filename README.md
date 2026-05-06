# NEET PG AI Prep (Private Standalone Web App)

A fresh, independent, lightweight NEET PG active-recall app with a mobile-first dark UI and iPad-friendly layout.

## Features
- All 19 NEET PG subjects covered
- Dynamic AI-style MCQ session generation (50–100 per session)
- Instant feedback: correct/wrong + explanation + wrong-option rationale + exam pearl
- Bookmarking, weak topic tagging, session accuracy tracking, session history
- Subject drill, mixed grand test, rapid revision, wrong-question review modes
- No PDF upload, no manual static question bank required

## Tech Stack
- React + TypeScript + Vite
- Lightweight local-state architecture (no heavy backend)

## Quick Start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Run development server:
   ```bash
   npm run dev
   ```
3. Open the local URL shown in terminal (typically http://localhost:5173)

## Notes for AI Integration
Current version uses an internal generator (`src/mockAi.ts`) as a placeholder. Replace `generateSession()` with your preferred LLM API call to produce real NEET PG-style PYQ-pattern MCQs while preserving the same output shape.
