import React, { useMemo, useState } from 'react';
import { ArrowRight, BookmarkPlus, Check, Search } from 'lucide-react';
import { api } from '../api';
import type { CareerAdvisorResponse, CareerCatalogItem, PublicUser } from '../types';

interface CareerExplorerViewProps {
  user: PublicUser;
  careers: CareerCatalogItem[];
  onUserUpdated: (user: PublicUser) => void;
  onRoadmapGenerated: () => void;
}

export const CareerExplorerView: React.FC<CareerExplorerViewProps> = ({
  user,
  careers,
  onUserUpdated,
  onRoadmapGenerated,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [selectedCareer, setSelectedCareer] = useState<CareerCatalogItem | null>(
    careers[0] ?? null
  );
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [advisorResult, setAdvisorResult] = useState<CareerAdvisorResponse | null>(null);
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [savedCourseTitle, setSavedCourseTitle] = useState<string | null>(null);
  const [buildingRoadmap, setBuildingRoadmap] = useState(false);

  const domains = useMemo(() => {
    const unique = Array.from(new Set(careers.map((c) => c.domain)));
    return ['All', ...unique];
  }, [careers]);

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return careers.filter((c) => {
      const matchesDomain = selectedDomain === 'All' || c.domain === selectedDomain;
      if (!matchesDomain) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q) ||
        c.requiredSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [careers, searchQuery, selectedDomain]);

  const handleAskAdvisor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisorQuery.trim()) return;
    setAdvisorError(null);
    setAdvisorLoading(true);
    try {
      const res = await api.askAdvisor(advisorQuery);
      setAdvisorResult(res.advisor);
    } catch (err) {
      setAdvisorError(err instanceof Error ? err.message : 'Advisor request failed.');
    } finally {
      setAdvisorLoading(false);
    }
  };

  const handleSaveCourse = async (
    careerTitle: string,
    course: CareerCatalogItem['starterCourses'][number]
  ) => {
    try {
      const res = await api.saveCourse({
        title: course.title,
        provider: course.provider,
        platform: course.provider,
        skillTargeted: careerTitle,
        difficulty: course.level,
        estimatedHours: 24,
        isCertification: false,
        reason: `Starter course for ${careerTitle}`,
      });
      onUserUpdated(res.user);
      setSavedCourseTitle(course.title);
      setTimeout(() => setSavedCourseTitle(null), 2500);
    } catch {
      // handled silently if duplicate
    }
  };

  const handleGenerateRoadmap = async (careerTitle: string) => {
    setBuildingRoadmap(true);
    try {
      const res = await api.generateRoadmap(careerTitle);
      onUserUpdated(res.user);
      onRoadmapGenerated();
    } catch (err) {
      setAdvisorError(err instanceof Error ? err.message : 'Failed to generate roadmap.');
    } finally {
      setBuildingRoadmap(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Career Explorer & AI Search Advisor
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Search detailed career profiles by skill or domain, or ask Gemini for tailored career path suggestions.
        </p>
      </div>

      {/* AI Career Search & Suggestions Box */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            AI Career Search & Advisor
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Describe a combination of skills, subjects, or career questions (e.g., &ldquo;I study Mechanical Engineering and enjoy Python — which hybrid careers fit best?&rdquo;).
          </p>
        </div>

        <form onSubmit={handleAskAdvisor} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={advisorQuery}
            onChange={(e) => setAdvisorQuery(e.target.value)}
            placeholder="Ask about career transitions, salary expectations, or skill combinations..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="submit"
            disabled={advisorLoading || !advisorQuery.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {advisorLoading ? 'Analyzing...' : 'Ask Gemini Advisor'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {advisorError && (
          <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {advisorError}
          </div>
        )}

        {advisorResult && (
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <p className="text-sm text-slate-800 leading-relaxed">{advisorResult.answer}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {advisorResult.suggestedCareers.map((item) => (
                <div
                  key={item.title}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5"
                >
                  <div className="text-xs text-blue-700 font-medium">{item.domain}</div>
                  <div className="font-semibold text-sm text-slate-900">{item.title}</div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.whyItFits}</p>
                  <p className="text-xs text-slate-500 pt-1">
                    Build: {item.skillsToBuild.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-semibold text-slate-800">Recommended Next Steps:</div>
              <ul className="list-disc list-inside space-y-0.5">
                {advisorResult.actionChecklist.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* Catalog Search & Domain Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search career title or skill (e.g., PyTorch, SQL, Figma)..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {domains.map((domain) => (
            <button
              key={domain}
              type="button"
              onClick={() => setSelectedDomain(domain)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedDomain === domain
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {domain}
            </button>
          ))}
        </div>
      </div>

      {/* Split Career List + Career Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {filteredCareers.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No career profiles match &ldquo;{searchQuery}&rdquo;. Try another keyword or ask the
              Gemini Advisor above.
            </div>
          ) : (
            filteredCareers.map((c) => {
              const isSelected = selectedCareer?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCareer(c)}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`font-semibold text-sm ${
                        isSelected ? 'text-blue-800' : 'text-slate-900'
                      }`}
                    >
                      {c.title}
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                      {c.entrySalary}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mt-1">
                    <span>{c.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>{c.growthRate}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          {selectedCareer ? (
            <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <div className="text-xs font-medium text-blue-700">
                    {selectedCareer.domain} · {selectedCareer.demandLevel}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                    {selectedCareer.title}
                  </h2>
                </div>
                {user.role === 'student' && (
                  <button
                    type="button"
                    disabled={buildingRoadmap}
                    onClick={() => handleGenerateRoadmap(selectedCareer.title)}
                    className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap shrink-0"
                  >
                    {buildingRoadmap ? 'Building...' : 'Create AI Roadmap'}
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{selectedCareer.summary}</p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3 border-y border-slate-200">
                <div>
                  <div className="text-xs text-slate-500">Entry Compensation</div>
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                    {selectedCareer.entrySalary}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Mid-Level Compensation</div>
                  <div className="font-mono text-sm font-semibold text-slate-900 tabular-nums mt-0.5">
                    {selectedCareer.midSalary}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">5-Year Growth</div>
                  <div className="font-mono text-sm font-semibold text-emerald-700 tabular-nums mt-0.5">
                    {selectedCareer.growthRate}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-1">Day in the Role</h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedCareer.dayInLife}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-1.5">Required Skills</h3>
                  <p className="text-sm text-slate-800">
                    {selectedCareer.requiredSkills.join(' · ')}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
                    Common Degree Backgrounds
                  </h3>
                  <p className="text-sm text-slate-800">
                    {selectedCareer.recommendedDegrees.join(' · ')}
                  </p>
                </div>
              </div>

              {selectedCareer.topCertifications.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 mb-1.5">
                    Recognized Certifications
                  </h3>
                  <p className="text-sm text-slate-800">
                    {selectedCareer.topCertifications.join(' · ')}
                  </p>
                </div>
              )}

              {selectedCareer.starterCourses.length > 0 && (
                <div className="pt-4 border-t border-slate-200 space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">
                    Starter Courses for This Path
                  </h3>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {selectedCareer.starterCourses.map((course) => (
                      <div
                        key={course.title}
                        className="p-3 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-900">{course.title}</div>
                          <div className="text-xs text-slate-500">
                            {course.provider} · {course.duration} · {course.level}
                          </div>
                        </div>
                        {user.role === 'student' && (
                          <button
                            type="button"
                            onClick={() => handleSaveCourse(selectedCareer.title, course)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
                          >
                            {savedCourseTitle === course.title ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                Saved
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" />
                                Save Course
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
              Select a career track on the left to view full details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
