export type UserRole = 'student' | 'admin';

export interface SkillEntry {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface StudentProfile {
  college: string;
  degree: string;
  major: string;
  yearOfStudy: string;
  cgpa: number;
  graduationYear: number;
  technicalSkills: SkillEntry[];
  softSkills: string[];
  interests: string[];
  preferredWorkMode: 'Remote' | 'Hybrid' | 'Onsite' | 'Flexible';
  preferredIndustry: string;
  careerGoalType: 'Industry Job' | 'Higher Studies' | 'Startup / Entrepreneurship' | 'Research';
  bio: string;
}

export interface AssessmentSubmission {
  id: string;
  submittedAt: string;
  aptitudeRatings: {
    programming: number;
    mathAndStats: number;
    problemSolving: number;
    communication: number;
    designAndCreativity: number;
    systemThinking: number;
    leadership: number;
    domainResearch: number;
  };
  workStylePreferences: string[];
  favoriteSubjects: string[];
  projectsSummary: string;
  targetTimeline: string;
  constraintsOrNotes: string;
}

export interface CareerRecommendationItem {
  careerTitle: string;
  domain: string;
  matchScore: number;
  salaryRange: string;
  growthOutlook: string;
  reasoning: string;
  matchedSkills: string[];
  skillsToLearn: string[];
  keyResponsibilities: string[];
  recommendedNextStep: string;
}

export interface CourseSuggestion {
  id: string;
  title: string;
  provider: string;
  platform: string;
  skillTargeted: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  isCertification: boolean;
  reason: string;
  status?: 'suggested' | 'enrolled' | 'completed';
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  weeks: string;
  title: string;
  description: string;
  deliverable: string;
  skillsCovered: string[];
  completed: boolean;
}

export interface LearningRoadmap {
  targetCareer: string;
  generatedAt: string;
  summary: string;
  milestones: RoadmapMilestone[];
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
  avatarUrl?: string;
  profile: StudentProfile;
  assessments: AssessmentSubmission[];
  recommendations: CareerRecommendationItem[];
  recommendedCourses: CourseSuggestion[];
  roadmap: LearningRoadmap | null;
  lastAnalyzedAt: string | null;
}

export type PublicUser = Omit<UserRecord, 'passwordHash'>;

export interface CareerCatalogItem {
  id: string;
  title: string;
  domain: string;
  summary: string;
  dayInLife: string;
  entrySalary: string;
  midSalary: string;
  growthRate: string;
  demandLevel: 'High Demand' | 'Growing' | 'Steady';
  requiredSkills: string[];
  recommendedDegrees: string[];
  topCertifications: string[];
  starterCourses: Array<{
    title: string;
    provider: string;
    duration: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced';
  }>;
  workEnvironments: string[];
}

export interface CareerAdvisorResponse {
  answer: string;
  suggestedCareers: Array<{
    title: string;
    domain: string;
    whyItFits: string;
    skillsToBuild: string[];
  }>;
  actionChecklist: string[];
}

export interface AdminStats {
  totalStudents: number;
  assessmentsCompleted: number;
  studentsWithRecommendations: number;
  totalCareers: number;
  avgCgpa: number;
  topMajors: Array<{ major: string; count: number }>;
  topRecommendedCareers: Array<{ career: string; count: number }>;
  topSkillGaps: Array<{ skill: string; count: number }>;
}
