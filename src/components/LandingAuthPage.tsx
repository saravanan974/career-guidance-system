import React, { useState } from 'react';
import { ArrowRight, BookOpen, Compass, FileText, GraduationCap, Search } from 'lucide-react';
import { api } from '../api';
import type { CareerCatalogItem, PublicUser } from '../types';

interface LandingAuthPageProps {
  careers: CareerCatalogItem[];
  onAuthenticated: (token: string, user: PublicUser) => void;
}

export const LandingAuthPage: React.FC<LandingAuthPageProps> = ({
  careers,
  onAuthenticated,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('B.Tech');
  const [major, setMajor] = useState('Computer Science & Engineering');
  const [yearOfStudy, setYearOfStudy] = useState('3rd Year (Semester 5)');
  const [cgpa, setCgpa] = useState('8.4');
  const [graduationYear, setGraduationYear] = useState('2027');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const authSectionRef = React.useRef<HTMLDivElement | null>(null);

  const scrollToAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setError(null);
    authSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(email, password);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.login(demoEmail, demoPassword);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.register({
        name,
        email,
        password,
        college,
        degree,
        major,
        yearOfStudy,
        cgpa: Number(cgpa) || 8.0,
        graduationYear: Number(graduationYear) || 2027,
      });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Pathfinder
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#capabilities"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#careers-preview"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Career Paths
            </a>
            <a
              href="#auth-portal"
              onClick={(e) => {
                e.preventDefault();
                scrollToAuth('login');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Student Portal
            </a>
            <a
              href="#auth-portal"
              onClick={(e) => {
                e.preventDefault();
                scrollToAuth('register');
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Register
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => scrollToAuth('login')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16 space-y-16">
        {/* Hero 2-Column Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-blue-700">
              College Career Guidance · Personalized Roadmaps · Industry Skill Mapping
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
              Turn your degree, skills, and curiosity into a clear career plan.
            </h1>
            <p className="text-base lg:text-lg text-slate-600 leading-relaxed max-w-xl">
              Pathfinder evaluates your academic background, technical strengths, and career
              ambitions to recommend aligned roles, pinpoint missing skills, suggest targeted
              courses, and generate a structured 12-week learning roadmap.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToAuth('register')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                Create Student Account
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('ananya.sharma@campus.edu', 'student123')}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                Explore Demo Student
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[300px] lg:min-h-[400px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_career_guidance_1797489787414.jpg"
                  alt="College students reviewing career roadmaps and coursework together in a sunlit university library"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <Compass className="w-12 h-12 text-blue-700 mb-3" />
                  <p className="font-display text-lg font-semibold text-slate-900">
                    Academic Career Guidance Workspace
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Skill assessment, role matching, and structured learning plans.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Outcome Strip */}
        <section
          id="capabilities"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 border-y border-slate-200 py-8"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <Compass className="w-4 h-4 text-blue-700 shrink-0" />
              <span>AI Career Matching</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Multi-factor ranking across your degree, coursework, skill levels, and work preferences.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Courses & Certifications</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Targeted course recommendations mapped directly to the skills missing from your profile.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <GraduationCap className="w-4 h-4 text-blue-700 shrink-0" />
              <span>12-Week Roadmaps</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Phase-by-phase weekly milestones with concrete deliverables and interactive progress tracking.
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-slate-900 font-semibold">
              <FileText className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Exportable Reports</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Download or print formal career guidance dossiers for faculty advising and placement prep.
            </p>
          </div>
        </section>

        {/* Auth Portal + Sample Career Catalog Preview */}
        <section
          id="auth-portal"
          ref={authSectionRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          {/* Left: Login / Register Form */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 lg:p-8">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  {authMode === 'login' ? 'Sign in to your workspace' : 'Student Registration'}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {authMode === 'login'
                    ? 'Access your career assessments, roadmaps, or admin analytics.'
                    : 'Set up your academic profile to generate personalized recommendations.'}
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    authMode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    authMode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg"
              >
                {error}
              </div>
            )}

            {authMode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    University or Personal Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya.sharma@campus.edu"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                <div className="pt-5 border-t border-slate-200 space-y-3">
                  <p className="text-xs font-medium text-slate-500">
                    Instant Demo Access (Pre-loaded Sample Accounts)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleQuickDemo('ananya.sharma@campus.edu', 'student123')}
                      className="px-3.5 py-2 text-left border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900">Demo Student</div>
                      <div className="text-xs text-slate-500 truncate">
                        Ananya Sharma · B.Tech CSE
                      </div>
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleQuickDemo('admin@pathfinder.edu', 'admin123')}
                      className="px-3.5 py-2 text-left border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className="text-xs font-semibold text-slate-900">Demo Admin</div>
                      <div className="text-xs text-slate-500 truncate">
                        Dr. Kavita Krishnan · Advisor
                      </div>
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Kulkarni"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      College Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="aarav@university.edu"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Password (min 6 chars)
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      College / University
                    </label>
                    <input
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="NIT Trichy"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Degree
                    </label>
                    <select
                      value={degree}
                      onChange={(e) => setDegree(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="B.Tech">B.Tech</option>
                      <option value="B.E.">B.E.</option>
                      <option value="B.Sc">B.Sc</option>
                      <option value="BCA">BCA</option>
                      <option value="BBA">BBA</option>
                      <option value="B.Des">B.Des</option>
                      <option value="B.Com">B.Com</option>
                      <option value="M.Tech / MCA">M.Tech / MCA</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Major / Branch
                    </label>
                    <input
                      type="text"
                      required
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Computer Science & Engineering"
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Current Year
                    </label>
                    <input
                      type="text"
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      CGPA (0–10)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={cgpa}
                      onChange={(e) => setCgpa(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Grad Year
                    </label>
                    <input
                      type="number"
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60"
                >
                  {loading ? 'Creating account...' : 'Register & Enter Workspace'}
                </button>
              </form>
            )}
          </div>

          {/* Right: Career Catalog Preview */}
          <div id="careers-preview" className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Featured Career Tracks
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Sample trajectories tracked inside our career intelligence catalog.
                </p>
              </div>
              <Search className="w-5 h-5 text-slate-400" />
            </div>

            <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
              {careers.slice(0, 5).map((career) => (
                <div key={career.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-semibold text-slate-900">{career.title}</h3>
                    <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                      {career.entrySalary}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    <span>{career.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>{career.growthRate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{career.demandLevel}</span>
                  </div>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-2">{career.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="mx-auto max-w-[1200px] px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>Pathfinder · Academic Career Guidance Platform</span>
          <span>Built for university students and career advising teams</span>
        </div>
      </footer>
    </div>
  );
};
