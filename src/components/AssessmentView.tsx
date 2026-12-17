import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import type { AssessmentSubmission, PublicUser } from '../types';

interface AssessmentViewProps {
  user: PublicUser;
  onUserUpdated: (user: PublicUser) => void;
  onNavigateToRecommendations: () => void;
}

const APTITUDE_FIELDS: Array<{
  key: keyof AssessmentSubmission['aptitudeRatings'];
  label: string;
  helper: string;
}> = [
  { key: 'programming', label: 'Programming & Software Logic', helper: 'Writing clean code, algorithms, debugging' },
  { key: 'mathAndStats', label: 'Mathematics & Statistics', helper: 'Probability, linear algebra, quantitative reasoning' },
  { key: 'problemSolving', label: 'Analytical Problem Solving', helper: 'Breaking down ambiguous technical or business issues' },
  { key: 'communication', label: 'Written & Verbal Communication', helper: 'Presenting findings, documentation, persuasion' },
  { key: 'designAndCreativity', label: 'Visual Design & User Empathy', helper: 'Interfaces, prototyping, human-centered thinking' },
  { key: 'systemThinking', label: 'Systems & Architecture Thinking', helper: 'Understanding how components scale and connect' },
  { key: 'leadership', label: 'Leadership & Coordination', helper: 'Guiding student teams, organizing deliverables' },
  { key: 'domainResearch', label: 'Research & Experimentation', helper: 'Literature review, hypothesis testing, lab rigor' },
];

const WORK_STYLE_OPTIONS = [
  'Deep Technical Problem Solving',
  'Building End-to-End Products',
  'Data Storytelling & Analytics',
  'Cross-Functional Leadership',
  'Customer Discovery & Strategy',
  'Research & Experimentation',
  'Hardware & Physical Prototyping',
  'Security & Systems Reliability',
];

export const AssessmentView: React.FC<AssessmentViewProps> = ({
  user,
  onUserUpdated,
  onNavigateToRecommendations,
}) => {
  const latest = user.assessments[0];
  const [ratings, setRatings] = useState<AssessmentSubmission['aptitudeRatings']>(
    latest?.aptitudeRatings ?? {
      programming: 4,
      mathAndStats: 3,
      problemSolving: 4,
      communication: 4,
      designAndCreativity: 3,
      systemThinking: 3,
      leadership: 3,
      domainResearch: 3,
    }
  );
  const [workStyles, setWorkStyles] = useState<string[]>(
    latest?.workStylePreferences ?? ['Building End-to-End Products']
  );
  const [favoriteSubjects, setFavoriteSubjects] = useState(
    latest?.favoriteSubjects.join(', ') ?? ''
  );
  const [projectsSummary, setProjectsSummary] = useState(latest?.projectsSummary ?? '');
  const [targetTimeline, setTargetTimeline] = useState(
    latest?.targetTimeline ?? '6 months (Internship) / 12 months (Full-time)'
  );
  const [constraintsOrNotes, setConstraintsOrNotes] = useState(
    latest?.constraintsOrNotes ?? ''
  );
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedSaved, setCompletedSaved] = useState(false);

  const toggleWorkStyle = (item: string) => {
    setWorkStyles((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmitAndAnalyze = async (runAiAfter: boolean) => {
    setError(null);
    setSubmitting(true);
    setCompletedSaved(false);
    try {
      const saved = await api.submitAssessment({
        aptitudeRatings: ratings,
        workStylePreferences: workStyles,
        favoriteSubjects: favoriteSubjects
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        projectsSummary,
        targetTimeline,
        constraintsOrNotes,
      });
      onUserUpdated(saved.user);
      setCompletedSaved(true);

      if (runAiAfter) {
        setAnalyzing(true);
        const recRes = await api.generateRecommendations();
        onUserUpdated(recRes.user);
        onNavigateToRecommendations();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit assessment.');
    } finally {
      setSubmitting(false);
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Skills & Interests Assessment
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Rate your core aptitudes and academic experiences so Gemini can match you to realistic career paths.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          {[
            { id: 1 as const, label: '1. Aptitude' },
            { id: 2 as const, label: '2. Work Style' },
            { id: 3 as const, label: '3. Experience' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStep(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                step === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {completedSaved && !analyzing && (
        <div className="flex items-center gap-2 px-4 py-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          Assessment saved to your student record.
        </div>
      )}

      {step === 1 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Stage 1: Self-Rated Aptitude Matrix (1 = Developing, 5 = Strong)
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Be candid — honest ratings help identify high-leverage skill gaps.
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {APTITUDE_FIELDS.map((field) => {
              const val = ratings[field.key];
              return (
                <div
                  key={field.key}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-medium text-slate-900">{field.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{field.helper}</div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          key={score}
                          type="button"
                          onClick={() =>
                            setRatings((prev) => ({ ...prev, [field.key]: score }))
                          }
                          className={`w-9 h-9 text-xs font-mono font-semibold rounded-lg border transition-colors tabular-nums ${
                            val === score
                              ? 'bg-blue-700 text-white border-blue-700'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {score}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono text-xs text-slate-500 w-10 text-right tabular-nums">
                      {val} / 5
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Next: Work Style
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Stage 2: Preferred Work Styles & Favorite Coursework
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Select the day-to-day activities you find most energizing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {WORK_STYLE_OPTIONS.map((style) => {
              const active = workStyles.includes(style);
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleWorkStyle(style)}
                  className={`px-4 py-3 text-left text-sm font-medium rounded-lg border transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-900 border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Favorite College Subjects (comma-separated)
            </label>
            <input
              type="text"
              value={favoriteSubjects}
              onChange={(e) => setFavoriteSubjects(e.target.value)}
              placeholder="e.g., Data Structures, Probability & Statistics, Human-Computer Interaction"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
            >
              Next: Projects & Goals
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Stage 3: Projects, Internships & Target Timeline
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Describe hands-on academic projects, hackathons, or research work you have completed.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Projects, Internships & Extracurricular Highlights
            </label>
            <textarea
              rows={4}
              value={projectsSummary}
              onChange={(e) => setProjectsSummary(e.target.value)}
              placeholder="Describe 1–3 projects you built or led, tools used, and what part you enjoyed most..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Target Career Readiness Timeline
              </label>
              <select
                value={targetTimeline}
                onChange={(e) => setTargetTimeline(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
              >
                <option value="3 months (Immediate Placement)">
                  3 months (Immediate Placement)
                </option>
                <option value="6 months (Internship) / 12 months (Full-time)">
                  6 months (Internship) / 12 months (Full-time)
                </option>
                <option value="12–18 months (Skill Building)">
                  12–18 months (Skill Building)
                </option>
                <option value="Higher Studies Prep (1–2 years)">
                  Higher Studies Prep (1–2 years)
                </option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Additional Constraints or Preferences
              </label>
              <input
                type="text"
                value={constraintsOrNotes}
                onChange={(e) => setConstraintsOrNotes(e.target.value)}
                placeholder="e.g., Prefer remote-friendly roles or core engineering"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              Back
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={submitting || analyzing}
                onClick={() => handleSubmitAndAnalyze(false)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-60"
              >
                {submitting && !analyzing ? 'Saving...' : 'Save Assessment Only'}
              </button>
              <button
                type="button"
                disabled={submitting || analyzing}
                onClick={() => handleSubmitAndAnalyze(true)}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60"
              >
                {analyzing
                  ? 'Analyzing Profile with Gemini AI...'
                  : 'Submit & Generate AI Career Recommendations'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
