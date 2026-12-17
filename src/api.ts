import type {
  AdminStats,
  AssessmentSubmission,
  CareerAdvisorResponse,
  CareerCatalogItem,
  PublicUser,
  StudentProfile,
} from './types';

const TOKEN_KEY = 'pathfinder_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, { ...options, headers });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  login(email: string, password: string) {
    return apiFetch<{ token: string; user: PublicUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(payload: {
    name: string;
    email: string;
    password: string;
    college: string;
    degree: string;
    major: string;
    yearOfStudy: string;
    cgpa: number;
    graduationYear: number;
  }) {
    return apiFetch<{ token: string; user: PublicUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return apiFetch<{ user: PublicUser }>('/api/auth/me');
  },

  updateProfile(name: string, profile: StudentProfile) {
    return apiFetch<{ user: PublicUser }>('/api/student/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, profile }),
    });
  },

  submitAssessment(payload: Omit<AssessmentSubmission, 'id' | 'submittedAt'>) {
    return apiFetch<{ user: PublicUser; assessment: AssessmentSubmission }>(
      '/api/student/assessment',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  generateRecommendations() {
    return apiFetch<{ user: PublicUser }>('/api/ai/recommend', {
      method: 'POST',
    });
  },

  generateRoadmap(targetCareer: string) {
    return apiFetch<{ user: PublicUser }>('/api/ai/roadmap', {
      method: 'POST',
      body: JSON.stringify({ targetCareer }),
    });
  },

  toggleMilestone(milestoneId: string, completed: boolean) {
    return apiFetch<{ user: PublicUser }>(
      `/api/student/roadmap/milestones/${encodeURIComponent(milestoneId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ completed }),
      }
    );
  },

  updateCourseStatus(courseId: string, status: 'suggested' | 'enrolled' | 'completed') {
    return apiFetch<{ user: PublicUser }>(
      `/api/student/courses/${encodeURIComponent(courseId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },

  saveCourse(payload: {
    title: string;
    provider: string;
    platform: string;
    skillTargeted: string;
    difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
    estimatedHours: number;
    isCertification: boolean;
    reason: string;
  }) {
    return apiFetch<{ user: PublicUser }>('/api/student/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getCareers() {
    return apiFetch<{ careers: CareerCatalogItem[] }>('/api/careers');
  },

  askAdvisor(query: string) {
    return apiFetch<{ advisor: CareerAdvisorResponse }>('/api/ai/advisor', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  },

  getAdminOverview() {
    return apiFetch<{
      stats: AdminStats;
      students: PublicUser[];
      careers: CareerCatalogItem[];
    }>('/api/admin/overview');
  },

  createCareer(payload: Partial<CareerCatalogItem>) {
    return apiFetch<{ career: CareerCatalogItem }>('/api/admin/careers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateCareer(id: string, payload: Partial<CareerCatalogItem>) {
    return apiFetch<{ career: CareerCatalogItem }>(
      `/api/admin/careers/${encodeURIComponent(id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  },

  deleteCareer(id: string) {
    return apiFetch<{ deleted: boolean }>(`/api/admin/careers/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
