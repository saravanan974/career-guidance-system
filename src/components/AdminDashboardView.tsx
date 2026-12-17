import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { api } from '../api';
import type { AdminStats, CareerCatalogItem, PublicUser } from '../types';

interface AdminDashboardViewProps {
  onCareersUpdated: (careers: CareerCatalogItem[]) => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({ onCareersUpdated }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [students, setStudents] = useState<PublicUser[]>([]);
  const [careers, setCareers] = useState<CareerCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [adminTab, setAdminTab] = useState<'analytics' | 'students' | 'catalog'>('analytics');
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<PublicUser | null>(null);

  // Career CRUD form state
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [careerTitle, setCareerTitle] = useState('');
  const [careerDomain, setCareerDomain] = useState('Software & AI');
  const [careerSummary, setCareerSummary] = useState('');
  const [careerEntrySalary, setCareerEntrySalary] = useState('₹7L – ₹14L / yr');
  const [careerMidSalary, setCareerMidSalary] = useState('₹16L – ₹30L / yr');
  const [careerGrowthRate, setCareerGrowthRate] = useState('+20% (5-yr outlook)');
  const [careerSkills, setCareerSkills] = useState('Python, SQL, Problem Solving');
  const [savingCareer, setSavingCareer] = useState(false);

  const loadOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminOverview();
      setStats(res.stats);
      setStudents(res.students);
      setCareers(res.careers);
      onCareersUpdated(res.careers);
      if (res.students.length > 0 && !selectedStudent) {
        setSelectedStudent(res.students[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOverview();
  }, []);

  const filteredStudents = useMemo(() => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.profile.major.toLowerCase().includes(q) ||
        s.profile.college.toLowerCase().includes(q)
    );
  }, [students, studentQuery]);

  const openNewCareerForm = () => {
    setEditingCareerId(null);
    setCareerTitle('');
    setCareerDomain('Software & AI');
    setCareerSummary('');
    setCareerEntrySalary('₹7L – ₹14L / yr');
    setCareerMidSalary('₹16L – ₹30L / yr');
    setCareerGrowthRate('+20% (5-yr outlook)');
    setCareerSkills('Python, SQL, System Design');
    setFormOpen(true);
  };

  const openEditCareerForm = (c: CareerCatalogItem) => {
    setEditingCareerId(c.id);
    setCareerTitle(c.title);
    setCareerDomain(c.domain);
    setCareerSummary(c.summary);
    setCareerEntrySalary(c.entrySalary);
    setCareerMidSalary(c.midSalary);
    setCareerGrowthRate(c.growthRate);
    setCareerSkills(c.requiredSkills.join(', '));
    setFormOpen(true);
  };

  const handleSaveCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCareer(true);
    setError(null);
    try {
      const payload: Partial<CareerCatalogItem> = {
        title: careerTitle,
        domain: careerDomain,
        summary: careerSummary,
        entrySalary: careerEntrySalary,
        midSalary: careerMidSalary,
        growthRate: careerGrowthRate,
        requiredSkills: careerSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingCareerId) {
        await api.updateCareer(editingCareerId, payload);
      } else {
        await api.createCareer(payload);
      }
      setFormOpen(false);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save career entry.');
    } finally {
      setSavingCareer(false);
    }
  };

  const handleDeleteCareer = async (id: string) => {
    setError(null);
    try {
      await api.deleteCareer(id);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete career.');
    }
  };

  if (loading && !stats) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
        Loading university career analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Admin Career Advising Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor student assessment readiness, skill-gap trends, and manage the career catalog.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setAdminTab('analytics')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              adminTab === 'analytics'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Analytics Overview
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('students')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              adminTab === 'students'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Students ({students.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('catalog')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              adminTab === 'catalog'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Career Catalog ({careers.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* KPI Strip */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Registered Students</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {stats.totalStudents}
            </div>
            <div className="text-xs text-slate-500 mt-1">Avg CGPA {stats.avgCgpa.toFixed(2)}</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Assessments Completed</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {stats.assessmentsCompleted}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              {stats.totalStudents
                ? `${Math.round((stats.assessmentsCompleted / stats.totalStudents) * 100)}% completion`
                : '0%'}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">AI Profiles Analyzed</div>
            <div className="font-mono text-2xl font-bold text-blue-700 tabular-nums mt-1">
              {stats.studentsWithRecommendations}
            </div>
            <div className="text-xs text-slate-500 mt-1">Active guidance plans</div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="text-xs text-slate-500">Career Paths Indexed</div>
            <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {stats.totalCareers}
            </div>
            <div className="text-xs text-slate-500 mt-1">Across 6 academic domains</div>
          </div>
        </div>
      )}

      {/* TAB 1: ANALYTICS */}
      {adminTab === 'analytics' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Top AI-Recommended Careers
            </h2>
            <div className="space-y-3">
              {stats.topRecommendedCareers.map((item) => {
                const max = stats.topRecommendedCareers[0]?.count || 1;
                return (
                  <div key={item.career} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate pr-2">
                        {item.career}
                      </span>
                      <span className="font-mono text-slate-500 tabular-nums">{item.count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-700"
                        style={{ width: `${(item.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Most Frequent Student Skill Gaps
            </h2>
            <div className="space-y-3">
              {stats.topSkillGaps.map((item) => {
                const max = stats.topSkillGaps[0]?.count || 1;
                return (
                  <div key={item.skill} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate pr-2">{item.skill}</span>
                      <span className="font-mono text-slate-500 tabular-nums">{item.count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-600"
                        style={{ width: `${(item.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Student Major Distribution
            </h2>
            <div className="space-y-3">
              {stats.topMajors.map((item) => {
                const max = stats.topMajors[0]?.count || 1;
                return (
                  <div key={item.major} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 truncate pr-2">{item.major}</span>
                      <span className="font-mono text-slate-500 tabular-nums">{item.count}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600"
                        style={{ width: `${(item.count / max) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: STUDENT DIRECTORY */}
      {adminTab === 'students' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={studentQuery}
                onChange={(e) => setStudentQuery(e.target.value)}
                placeholder="Filter by student name, college, or major..."
                className="w-full text-sm focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50">
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4">Program</th>
                    <th className="py-2.5 px-4 text-right">CGPA</th>
                    <th className="py-2.5 px-4">Top Match</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredStudents.map((stu) => {
                    const isSelected = selectedStudent?.id === stu.id;
                    const top = stu.recommendations[0];
                    return (
                      <tr
                        key={stu.id}
                        onClick={() => setSelectedStudent(stu)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{stu.name}</div>
                          <div className="text-xs text-slate-500">{stu.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-800">
                            {stu.profile.degree} · {stu.profile.major}
                          </div>
                          <div className="text-xs text-slate-500 truncate max-w-[200px]">
                            {stu.profile.college}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                          {stu.profile.cgpa.toFixed(2)}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-700">
                          {top ? `${top.careerTitle} (${top.matchScore}%)` : 'Pending'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            {selectedStudent ? (
              <>
                <div className="border-b border-slate-200 pb-4">
                  <div className="text-xs text-blue-700 font-medium">
                    Student Advising Dossier
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                    {selectedStudent.name}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {selectedStudent.profile.college} · {selectedStudent.profile.degree}{' '}
                    {selectedStudent.profile.major} · {selectedStudent.profile.yearOfStudy}
                  </p>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block">
                      Technical Skills
                    </span>
                    <span className="text-slate-800">
                      {selectedStudent.profile.technicalSkills
                        .map((s) => `${s.name} (${s.level})`)
                        .join(' · ') || 'None added'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block">Interests</span>
                    <span className="text-slate-800">
                      {selectedStudent.profile.interests.join(' · ') || 'None added'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-500 block">
                      Goal & Work Mode
                    </span>
                    <span className="text-slate-800">
                      {selectedStudent.profile.careerGoalType} ·{' '}
                      {selectedStudent.profile.preferredWorkMode}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="text-xs font-semibold text-slate-500">
                    Latest AI Recommendations
                  </div>
                  {selectedStudent.recommendations.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Student has not generated AI recommendations yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {selectedStudent.recommendations.map((rec) => (
                        <div
                          key={rec.careerTitle}
                          className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1"
                        >
                          <div className="flex justify-between font-semibold text-slate-900">
                            <span>{rec.careerTitle}</span>
                            <span className="font-mono text-blue-700 tabular-nums">
                              {rec.matchScore}%
                            </span>
                          </div>
                          <div className="text-slate-600">
                            Gaps: {rec.skillsToLearn.join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="py-10 text-center text-sm text-slate-500">
                <Users className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                Select a student row to inspect their advising dossier.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CAREER CATALOG CRUD */}
      {adminTab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Manage the official career profiles used by the AI recommendation engine and Student
              Explorer.
            </p>
            <button
              type="button"
              onClick={openNewCareerForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Career Path
            </button>
          </div>

          {formOpen && (
            <form
              onSubmit={handleSaveCareer}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {editingCareerId ? 'Edit Career Profile' : 'New Career Profile'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Career Title
                  </label>
                  <input
                    type="text"
                    required
                    value={careerTitle}
                    onChange={(e) => setCareerTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Domain</label>
                  <input
                    type="text"
                    required
                    value={careerDomain}
                    onChange={(e) => setCareerDomain(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Summary</label>
                <textarea
                  rows={2}
                  required
                  value={careerSummary}
                  onChange={(e) => setCareerSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Entry Salary
                  </label>
                  <input
                    type="text"
                    value={careerEntrySalary}
                    onChange={(e) => setCareerEntrySalary(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Mid Salary
                  </label>
                  <input
                    type="text"
                    value={careerMidSalary}
                    onChange={(e) => setCareerMidSalary(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Growth Rate
                  </label>
                  <input
                    type="text"
                    value={careerGrowthRate}
                    onChange={(e) => setCareerGrowthRate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Required Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={careerSkills}
                  onChange={(e) => setCareerSkills(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingCareer}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-60"
                >
                  {savingCareer ? 'Saving...' : 'Save Career'}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 bg-slate-50">
                  <th className="py-2.5 px-4">Career Title</th>
                  <th className="py-2.5 px-4">Domain</th>
                  <th className="py-2.5 px-4">Entry Salary</th>
                  <th className="py-2.5 px-4">Growth</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {careers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-medium text-slate-900">{c.title}</td>
                    <td className="py-3 px-4 text-slate-600">{c.domain}</td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-slate-700">
                      {c.entrySalary}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs tabular-nums text-emerald-700">
                      {c.growthRate}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditCareerForm(c)}
                          aria-label={`Edit ${c.title}`}
                          className="p-1.5 text-slate-500 hover:text-blue-700 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCareer(c.id)}
                          aria-label={`Delete ${c.title}`}
                          className="p-1.5 text-slate-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
