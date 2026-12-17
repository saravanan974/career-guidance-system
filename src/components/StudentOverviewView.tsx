import React, { useState } from 'react';
import { ArrowRight, BookOpen, ClipboardCheck, Compass, FileText, Map } from 'lucide-react';
import { api } from '../api';
import type { PublicUser } from '../types';

export type StudentTab =
  | 'overview'
  | 'profile'
  | 'assessment'
  | 'recommendations'
  | 'courses'
  | 'roadmap'
  | 'explorer'
  | 'report';

interface StudentOverviewViewProps {
  user: PublicUser;
  onUserUpdated: (user: PublicUser) => void;
  onNavigate: (tab: StudentTab) => void;
}

export const StudentOverviewView: React.FC<StudentOverviewViewProps> = ({
  user,
  onUserUpdated,
  onNavigate,
}) => {
  const [runningAi, setRunningAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const topRec = user.recommendations[0] ?? null;
  const milestones = user.roadmap?.milestones ?? [];
  const completedMilestones = milestones.filter((m) => m.completed).length;
  const roadmapPct = milestones.length
    ? Math.round((completedMilestones / milestones.length) * 100)
    : 0;

  const handleQuickAnalyze = async () => {
    setError(null);
    setRunningAi(true);
    try {
      const res = await api.generateRecommendations();
      onUserUpdated(res.user);
      onNavigate('recommendations');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI recommendations.');
    } finally {
      setRunningAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-blue-700">
            {user.profile.college} · {user.profile.degree} in {user.profile.major}
          </p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold text-slate-900">
            Welcome back, {user.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {topRec
              ? `Your highest-fit career path is currently ${topRec.careerTitle} (${topRec.matchScore}% match). Review your skill gaps, track courses, or download your counseling report.`
              : 'Complete your skills profile and aptitude assessment to unlock personalized AI career matches and a 12-week roadmap.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('assessment')}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {user.assessments.length > 0 ? 'Retake Assessment' : 'Start Assessment'}
          </button>
          <button
            type="button"
            disabled={runningAi}
            onClick={handleQuickAnalyze}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {runningAi ? 'Running Gemini AI...' : 'Run AI Career Analysis'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* 4-Column Tabular Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Academic CGPA</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {user.profile.cgpa.toFixed(2)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{user.profile.yearOfStudy}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Technical Skills</div>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
            {user.profile.technicalSkills.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {user.profile.interests.length} domain interests
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Top Career Match</div>
          <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums mt-1">
            {topRec ? `${topRec.matchScore}%` : '—'}
          </div>
          <div className="text-xs text-slate-600 truncate mt-1">
            {topRec ? topRec.careerTitle : 'Not analyzed yet'}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="text-xs text-slate-500">Roadmap Progress</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
            {milestones.length ? `${roadmapPct}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {milestones.length
              ? `${completedMilestones} of ${milestones.length} milestones`
              : 'No active roadmap'}
          </div>
        </div>
      </div>

      {/* Main Content Split: Recommendations Snapshot & Quick Workspace Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Top AI Career Matches
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('recommendations')}
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              View all matches
            </button>
          </div>

          {user.recommendations.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              Run your first AI Career Analysis to view ranked career recommendations and skill gap
              breakdowns here.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {user.recommendations.slice(0, 3).map((rec, i) => (
                <div key={rec.careerTitle} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="font-semibold text-slate-900">
                      {i + 1}. {rec.careerTitle}
                    </div>
                    <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums shrink-0">
                      {rec.matchScore}% Fit
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {rec.domain} · {rec.salaryRange} · {rec.growthOutlook}
                  </div>
                  <p className="text-sm text-slate-600 line-clamp-2">{rec.reasoning}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Student Guidance Modules
          </h2>
          <div className="divide-y divide-slate-200">
            {[
              {
                tab: 'profile' as const,
                icon: ClipboardCheck,
                title: 'Manage Academic Profile & Skills',
                desc: 'Update CGPA, technical skill proficiency, and career preferences.',
              },
              {
                tab: 'courses' as const,
                icon: BookOpen,
                title: 'Courses & Certifications',
                desc: `${user.recommendedCourses.length} tailored learning suggestions ready to track.`,
              },
              {
                tab: 'roadmap' as const,
                icon: Map,
                title: '12-Week Learning Roadmap',
                desc: user.roadmap
                  ? `Active track: ${user.roadmap.targetCareer}`
                  : 'Generate phase-by-phase weekly milestones.',
              },
              {
                tab: 'explorer' as const,
                icon: Compass,
                title: 'Career Explorer & Search Advisor',
                desc: 'Browse career dossiers or ask Gemini specific career questions.',
              },
              {
                tab: 'report' as const,
                icon: FileText,
                title: 'Download Career Report',
                desc: 'Export a formatted PDF, HTML, or text summary of your guidance plan.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="w-full py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 text-left hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <Icon className="w-4 h-4 text-blue-700 mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
