import React, { useState } from 'react';
import { ArrowRight, BookOpen, CheckSquare, Compass, RefreshCw, Square } from 'lucide-react';
import { api } from '../api';
import type { PublicUser } from '../types';

interface RecommendationsViewProps {
  user: PublicUser;
  initialSubTab?: 'recommendations' | 'courses' | 'roadmap';
  onUserUpdated: (user: PublicUser) => void;
  onGoToAssessment: () => void;
  onGoToReport: () => void;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  user,
  initialSubTab = 'recommendations',
  onUserUpdated,
  onGoToAssessment,
  onGoToReport,
}) => {
  const [subTab, setSubTab] = useState<'recommendations' | 'courses' | 'roadmap'>(initialSubTab);
  const [courseFilter, setCourseFilter] = useState<'all' | 'suggested' | 'enrolled' | 'completed'>(
    'all'
  );
  const [customCareerInput, setCustomCareerInput] = useState('');
  const [generatingAi, setGeneratingAi] = useState(false);
  const [generatingRoadmap, setGeneratingRoadmap] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleRunAiRecommendations = async () => {
    setError(null);
    setGeneratingAi(true);
    try {
      const res = await api.generateRecommendations();
      onUserUpdated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI recommendations.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleBuildRoadmapForCareer = async (careerTitle: string) => {
    if (!careerTitle.trim()) return;
    setError(null);
    setGeneratingRoadmap(true);
    try {
      const res = await api.generateRoadmap(careerTitle.trim());
      onUserUpdated(res.user);
      setSubTab('roadmap');
      setCustomCareerInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setGeneratingRoadmap(false);
    }
  };

  const handleToggleMilestone = async (milestoneId: string, currentCompleted: boolean) => {
    setError(null);
    try {
      const res = await api.toggleMilestone(milestoneId, !currentCompleted);
      onUserUpdated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update milestone.');
    }
  };

  const handleCourseStatus = async (
    courseId: string,
    status: 'suggested' | 'enrolled' | 'completed'
  ) => {
    setError(null);
    try {
      const res = await api.updateCourseStatus(courseId, status);
      onUserUpdated(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update course status.');
    }
  };

  const filteredCourses = user.recommendedCourses.filter((c) =>
    courseFilter === 'all' ? true : (c.status || 'suggested') === courseFilter
  );

  const roadmapMilestones = user.roadmap?.milestones ?? [];
  const completedCount = roadmapMilestones.filter((m) => m.completed).length;
  const roadmapProgressPct = roadmapMilestones.length
    ? Math.round((completedCount / roadmapMilestones.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            AI Career Guidance & Learning Plan
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {user.lastAnalyzedAt
              ? `Last analyzed on ${new Date(user.lastAnalyzedAt).toLocaleDateString()} · Based on ${user.profile.degree} ${user.profile.major}`
              : 'Generate personalized career matches, skill gaps, courses, and a 12-week roadmap.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onGoToReport}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            Download Report
          </button>
          <button
            type="button"
            disabled={generatingAi}
            onClick={handleRunAiRecommendations}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${generatingAi ? 'animate-spin' : ''}`} />
            {generatingAi ? 'Analyzing with Gemini...' : 'Refresh AI Recommendations'}
          </button>
        </div>
      </div>

      {/* Segmented Sub-Navigation */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setSubTab('recommendations')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            subTab === 'recommendations'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Career Matches ({user.recommendations.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('courses')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            subTab === 'courses'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Courses & Certs ({user.recommendedCourses.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('roadmap')}
          className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            subTab === 'roadmap'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Learning Roadmap
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* SUBTAB 1: AI CAREER RECOMMENDATIONS */}
      {subTab === 'recommendations' && (
        <>
          {user.recommendations.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
              <Compass className="w-10 h-10 text-blue-700 mx-auto" />
              <div className="max-w-md mx-auto space-y-1.5">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  No AI Career Recommendations Yet
                </h2>
                <p className="text-sm text-slate-600">
                  Complete your skills & interests assessment or run Gemini AI analysis directly on
                  your academic profile.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onGoToAssessment}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Take Skills Assessment
                </button>
                <button
                  type="button"
                  disabled={generatingAi}
                  onClick={handleRunAiRecommendations}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60"
                >
                  {generatingAi ? 'Analyzing...' : 'Generate AI Recommendations'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {user.recommendations.map((rec, index) => (
                <article
                  key={`${rec.careerTitle}-${index}`}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono text-slate-700">#{index + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.domain}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{rec.salaryRange}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.growthOutlook}</span>
                      </div>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        {rec.careerTitle}
                      </h2>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums">
                          {rec.matchScore}%
                        </div>
                        <div className="text-xs text-slate-500">Profile Fit</div>
                      </div>
                      <button
                        type="button"
                        disabled={generatingRoadmap}
                        onClick={() => handleBuildRoadmapForCareer(rec.careerTitle)}
                        className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        {generatingRoadmap ? 'Building...' : 'Build 12-Wk Roadmap'}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">{rec.reasoning}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-200">
                    <div>
                      <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
                        Matched Strengths
                      </h3>
                      <p className="text-sm text-emerald-800 font-medium">
                        {rec.matchedSkills.join(' · ') || 'Core academic foundation'}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
                        Priority Skills to Learn
                      </h3>
                      <p className="text-sm text-amber-800 font-medium">
                        {rec.skillsToLearn.join(' · ') || 'Domain specialization'}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <span className="text-slate-600">
                      <strong className="text-slate-900 font-medium">Next Action:</strong>{' '}
                      {rec.recommendedNextStep}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* SUBTAB 2: COURSE & CERTIFICATION SUGGESTIONS */}
      {subTab === 'courses' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['all', 'suggested', 'enrolled', 'completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setCourseFilter(status)}
                  className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                    courseFilter === status
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {filteredCourses.length} course(s) shown
            </span>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-600">
                {user.recommendedCourses.length === 0
                  ? 'Run AI Recommendations to receive personalized course and certification suggestions.'
                  : 'No courses match this status filter.'}
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {filteredCourses.map((course) => {
                const status = course.status || 'suggested';
                return (
                  <div
                    key={course.id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span>{course.provider}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span>{course.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{course.estimatedHours} hrs</span>
                        {course.isCertification && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-700 font-medium">Certification Track</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-900">{course.title}</h3>
                      <p className="text-sm text-slate-600">
                        <span className="font-medium text-slate-800">
                          Skill: {course.skillTargeted}
                        </span>{' '}
                        — {course.reason}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(['suggested', 'enrolled', 'completed'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => handleCourseStatus(course.id, opt)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize transition-colors whitespace-nowrap ${
                            status === opt
                              ? opt === 'completed'
                                ? 'bg-emerald-700 text-white border-emerald-700'
                                : 'bg-blue-700 text-white border-blue-700'
                              : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: PERSONALIZED LEARNING ROADMAP */}
      {subTab === 'roadmap' && (
        <div className="space-y-6">
          {/* Custom Roadmap Generator Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={customCareerInput}
              onChange={(e) => setCustomCareerInput(e.target.value)}
              placeholder="Generate a custom 12-week roadmap for any career (e.g., Cloud Architect, Product Manager)"
              className="flex-1 px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              disabled={generatingRoadmap || !customCareerInput.trim()}
              onClick={() => handleBuildRoadmapForCareer(customCareerInput)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {generatingRoadmap ? 'Generating...' : 'Generate Custom Roadmap'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {!user.roadmap ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No active learning roadmap yet. Run AI Recommendations or enter a target career
                above to create your 12-week roadmap.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-blue-700">
                    Active 12-Week Target Track
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {user.roadmap.targetCareer}
                  </h2>
                  <p className="text-sm text-slate-600 max-w-2xl">{user.roadmap.summary}</p>
                </div>
                <div className="min-w-[180px] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Completion</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {completedCount}/{roadmapMilestones.length} ({roadmapProgressPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 transition-all duration-300"
                      style={{ width: `${roadmapProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200">
                {roadmapMilestones.map((ms) => (
                  <div key={ms.id} className="py-5 first:pt-0 last:pb-0 flex items-start gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleMilestone(ms.id, ms.completed)}
                      aria-label={`Mark ${ms.title} as ${ms.completed ? 'incomplete' : 'complete'}`}
                      className="mt-0.5 text-slate-400 hover:text-blue-700 transition-colors shrink-0"
                    >
                      {ms.completed ? (
                        <CheckSquare className="w-5 h-5 text-emerald-700" />
                      ) : (
                        <Square className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-slate-700">{ms.phase}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{ms.weeks}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ms.completed ? 'Completed' : 'In Progress'}</span>
                      </div>
                      <h3
                        className={`font-semibold text-base ${
                          ms.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {ms.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{ms.description}</p>
                      <div className="pt-1 text-xs text-slate-600">
                        <strong className="text-slate-800">Deliverable:</strong> {ms.deliverable}
                      </div>
                      <div className="text-xs text-slate-500">
                        Skills: {ms.skillsCovered.join(' · ')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
