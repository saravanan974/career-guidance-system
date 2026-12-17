import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  ClipboardCheck,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCircle,
  X,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AssessmentView } from './components/AssessmentView';
import { CareerExplorerView } from './components/CareerExplorerView';
import { LandingAuthPage } from './components/LandingAuthPage';
import { ProfileView } from './components/ProfileView';
import { RecommendationsView } from './components/RecommendationsView';
import { ReportView } from './components/ReportView';
import { StudentOverviewView, type StudentTab } from './components/StudentOverviewView';
import type { CareerCatalogItem, PublicUser } from './types';

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [careers, setCareers] = useState<CareerCatalogItem[]>([]);
  const [bootLoading, setBootLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<StudentTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const careerRes = await api.getCareers();
        if (active) setCareers(careerRes.careers);

        if (getStoredToken()) {
          const meRes = await api.me();
          if (active) setUser(meRes.user);
        }
      } catch {
        setStoredToken(null);
      } finally {
        if (active) setBootLoading(false);
      }
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = (token: string, authedUser: PublicUser) => {
    setStoredToken(token);
    setUser(authedUser);
    setActiveTab('overview');
  };

  const handleLogout = () => {
    setStoredToken(null);
    setUser(null);
    setMobileNavOpen(false);
  };

  if (bootLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Loading Pathfinder workspace...
      </div>
    );
  }

  if (!user) {
    return <LandingAuthPage careers={careers} onAuthenticated={handleAuthenticated} />;
  }

  const isAdmin = user.role === 'admin';

  const studentNavItems: Array<{
    id: StudentTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'Student Profile', icon: UserCircle },
    { id: 'assessment', label: 'Skills Assessment', icon: ClipboardCheck },
    { id: 'recommendations', label: 'AI Recommendations', icon: Sparkles },
    { id: 'courses', label: 'Courses & Certs', icon: BookOpen },
    { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
    { id: 'explorer', label: 'Career Explorer', icon: Compass },
    { id: 'report', label: 'Download Report', icon: FileText },
  ];

  const currentPageLabel = isAdmin
    ? 'Admin Analytics & Career Catalog'
    : studentNavItems.find((i) => i.id === activeTab)?.label ?? 'Dashboard';

  const avatarSrc =
    user.avatarUrl ||
    (isAdmin
      ? '/src/assets/images/avatar_counselor_admin_1797489787691.jpg'
      : '/src/assets/images/avatar_student_sample_1797489787034.jpg');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <span className="font-display text-xl font-bold tracking-tight text-slate-900">
            Pathfinder
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {isAdmin ? (
            <div className="px-3 py-2.5 text-sm font-medium rounded-lg bg-blue-50 text-blue-800 flex items-center gap-3">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Dashboard</span>
            </div>
          ) : (
            studentNavItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-800'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })
          )}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src={avatarSrc}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">{user.name}</div>
              <div className="text-xs text-slate-500 truncate">
                {isAdmin ? 'Career Advisor Admin' : `${user.profile.degree} · ${user.profile.major}`}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-full bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="font-display text-lg font-bold text-slate-900">Pathfinder</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {!isAdmin &&
                studentNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileNavOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                        active ? 'bg-blue-50 text-blue-800' : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </nav>
            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>{isAdmin ? 'Admin' : 'Student Workspace'}</span>
              <span className="mx-2" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900">{currentPageLabel}</span>
            </div>
          </div>

          {!isAdmin && (
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('report')}
                className="hidden sm:inline-flex px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                Export Report
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('assessment')}
                className="px-3.5 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap"
              >
                Skills Assessment
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1200px] w-full mx-auto">
          {isAdmin ? (
            <AdminDashboardView onCareersUpdated={setCareers} />
          ) : (
            <>
              {activeTab === 'overview' && (
                <StudentOverviewView
                  user={user}
                  onUserUpdated={setUser}
                  onNavigate={setActiveTab}
                />
              )}
              {activeTab === 'profile' && (
                <ProfileView user={user} onUserUpdated={setUser} />
              )}
              {activeTab === 'assessment' && (
                <AssessmentView
                  user={user}
                  onUserUpdated={setUser}
                  onNavigateToRecommendations={() => setActiveTab('recommendations')}
                />
              )}
              {(activeTab === 'recommendations' ||
                activeTab === 'courses' ||
                activeTab === 'roadmap') && (
                <RecommendationsView
                  user={user}
                  initialSubTab={activeTab}
                  onUserUpdated={setUser}
                  onGoToAssessment={() => setActiveTab('assessment')}
                  onGoToReport={() => setActiveTab('report')}
                />
              )}
              {activeTab === 'explorer' && (
                <CareerExplorerView
                  user={user}
                  careers={careers}
                  onUserUpdated={setUser}
                  onRoadmapGenerated={() => setActiveTab('roadmap')}
                />
              )}
              {activeTab === 'report' && <ReportView user={user} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
