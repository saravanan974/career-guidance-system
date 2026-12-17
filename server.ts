import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  AdminStats,
  AssessmentSubmission,
  CareerCatalogItem,
  StudentProfile,
  UserRecord,
} from './src/types';
import {
  AiServiceError,
  askCareerAdvisor,
  generateCustomRoadmap,
  generateFullCareerGuidance,
} from './server/ai';
import {
  createCareer,
  createUser,
  deleteCareer,
  getAllCareers,
  getAllUsers,
  getCareerById,
  getUserByEmail,
  getUserById,
  sanitizeUser,
  updateCareer,
  updateUser,
} from './server/db';
import { hashPassword, verifyPassword } from './server/seed';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SECRET_FILE = path.join(DATA_DIR, '.session_secret');

function getSessionSecret(): string {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(SECRET_FILE)) {
    return fs.readFileSync(SECRET_FILE, 'utf-8').trim();
  }
  const secret = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(SECRET_FILE, secret, 'utf-8');
  return secret;
}

const SESSION_SECRET = getSessionSecret();

function signToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, iat: Date.now() }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as {
      uid: string;
    };
    return parsed.uid || null;
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  user?: UserRecord;
}

function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const userId = verifyToken(token);
  if (!userId) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  const user = getUserById(userId);
  if (!user) {
    res.status(401).json({ error: 'User account not found.' });
    return;
  }
  req.user = user;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Auth: Register Student
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, college, degree, major, yearOfStudy, cgpa, graduationYear } =
      req.body as {
        name?: string;
        email?: string;
        password?: string;
        college?: string;
        degree?: string;
        major?: string;
        yearOfStudy?: string;
        cgpa?: number;
        graduationYear?: number;
      };

    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      res.status(400).json({
        error: 'Name, valid email, and a password of at least 6 characters are required.',
      });
      return;
    }

    if (getUserByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: UserRecord = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role: 'student',
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
      profile: {
        college: college?.trim() || 'State Engineering University',
        degree: degree?.trim() || 'B.Tech',
        major: major?.trim() || 'Computer Science',
        yearOfStudy: yearOfStudy?.trim() || '3rd Year (Semester 5)',
        cgpa: typeof cgpa === 'number' && cgpa >= 0 && cgpa <= 10 ? cgpa : 8.0,
        graduationYear: typeof graduationYear === 'number' ? graduationYear : 2027,
        technicalSkills: [],
        softSkills: ['Problem Solving', 'Communication'],
        interests: [],
        preferredWorkMode: 'Hybrid',
        preferredIndustry: 'Software & AI',
        careerGoalType: 'Industry Job',
        bio: '',
      },
      assessments: [],
      recommendations: [],
      recommendedCourses: [],
      roadmap: null,
      lastAnalyzedAt: null,
    };

    createUser(newUser);
    const token = signToken(newUser.id);
    res.status(201).json({ token, user: sanitizeUser(newUser) });
  });

  // Auth: Login (Student or Admin)
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email?.trim() || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const user = getUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  });

  // Auth: Current User
  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.user!) });
  });

  // Student Profile Update
  app.put('/api/student/profile', requireAuth, (req: AuthedRequest, res) => {
    const { name, profile } = req.body as { name?: string; profile?: Partial<StudentProfile> };
    const updated = updateUser(req.user!.id, (existing) => ({
      ...existing,
      name: name?.trim() ? name.trim() : existing.name,
      profile: {
        ...existing.profile,
        ...(profile ?? {}),
      },
    }));
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  // Submit Assessment
  app.post('/api/student/assessment', requireAuth, (req: AuthedRequest, res) => {
    const body = req.body as Omit<AssessmentSubmission, 'id' | 'submittedAt'>;
    if (!body?.aptitudeRatings) {
      res.status(400).json({ error: 'Assessment aptitude ratings are required.' });
      return;
    }
    const submission: AssessmentSubmission = {
      id: `asm-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      aptitudeRatings: body.aptitudeRatings,
      workStylePreferences: body.workStylePreferences || [],
      favoriteSubjects: body.favoriteSubjects || [],
      projectsSummary: body.projectsSummary || '',
      targetTimeline: body.targetTimeline || '6–12 months',
      constraintsOrNotes: body.constraintsOrNotes || '',
    };

    const updated = updateUser(req.user!.id, (existing) => ({
      ...existing,
      assessments: [submission, ...existing.assessments].slice(0, 10),
    }));

    res.status(201).json({ user: sanitizeUser(updated!), assessment: submission });
  });

  // AI Career Recommendation + Courses + Roadmap
  app.post('/api/ai/recommend', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.user!.id)!;
      const latestAssessment = user.assessments[0] ?? null;
      const careersCatalog = getAllCareers();

      const result = await generateFullCareerGuidance({
        studentName: user.name,
        profile: user.profile,
        latestAssessment,
        careersCatalog,
      });

      const updated = updateUser(user.id, (existing) => ({
        ...existing,
        recommendations: result.recommendations,
        recommendedCourses: result.recommendedCourses,
        roadmap: result.roadmap,
        lastAnalyzedAt: new Date().toISOString(),
      }));

      res.json({ user: sanitizeUser(updated!) });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Unexpected error generating AI career recommendations.' });
    }
  });

  // AI Custom Roadmap for a specific target career
  app.post('/api/ai/roadmap', requireAuth, async (req: AuthedRequest, res) => {
    const { targetCareer } = req.body as { targetCareer?: string };
    if (!targetCareer?.trim()) {
      res.status(400).json({ error: 'Target career title is required.' });
      return;
    }
    try {
      const user = getUserById(req.user!.id)!;
      const roadmap = await generateCustomRoadmap({
        studentName: user.name,
        profile: user.profile,
        targetCareer: targetCareer.trim(),
      });
      const updated = updateUser(user.id, (existing) => ({
        ...existing,
        roadmap,
      }));
      res.json({ user: sanitizeUser(updated!) });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Failed to generate personalized roadmap.' });
    }
  });

  // Toggle Roadmap Milestone Completion
  app.patch('/api/student/roadmap/milestones/:milestoneId', requireAuth, (req: AuthedRequest, res) => {
    const { milestoneId } = req.params;
    const { completed } = req.body as { completed?: boolean };
    const updated = updateUser(req.user!.id, (existing) => {
      if (!existing.roadmap) return existing;
      return {
        ...existing,
        roadmap: {
          ...existing.roadmap,
          milestones: existing.roadmap.milestones.map((m) =>
            m.id === milestoneId ? { ...m, completed: Boolean(completed) } : m
          ),
        },
      };
    });
    res.json({ user: sanitizeUser(updated!) });
  });

  // Update Course Status (suggested / enrolled / completed) or Add Course from Catalog
  app.patch('/api/student/courses/:courseId', requireAuth, (req: AuthedRequest, res) => {
    const { courseId } = req.params;
    const { status } = req.body as { status?: 'suggested' | 'enrolled' | 'completed' };
    if (!status || !['suggested', 'enrolled', 'completed'].includes(status)) {
      res.status(400).json({ error: 'Valid course status is required.' });
      return;
    }
    const updated = updateUser(req.user!.id, (existing) => ({
      ...existing,
      recommendedCourses: existing.recommendedCourses.map((c) =>
        c.id === courseId ? { ...c, status } : c
      ),
    }));
    res.json({ user: sanitizeUser(updated!) });
  });

  app.post('/api/student/courses', requireAuth, (req: AuthedRequest, res) => {
    const { title, provider, platform, skillTargeted, difficulty, estimatedHours, isCertification, reason } =
      req.body as {
        title?: string;
        provider?: string;
        platform?: string;
        skillTargeted?: string;
        difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
        estimatedHours?: number;
        isCertification?: boolean;
        reason?: string;
      };
    if (!title?.trim()) {
      res.status(400).json({ error: 'Course title is required.' });
      return;
    }
    const updated = updateUser(req.user!.id, (existing) => {
      const exists = existing.recommendedCourses.some(
        (c) => c.title.toLowerCase() === title.trim().toLowerCase()
      );
      if (exists) return existing;
      return {
        ...existing,
        recommendedCourses: [
          {
            id: `crs-${Date.now()}`,
            title: title.trim(),
            provider: provider?.trim() || 'University / Online',
            platform: platform?.trim() || 'Coursera / edX',
            skillTargeted: skillTargeted?.trim() || 'Core Skill',
            difficulty: difficulty || 'Intermediate',
            estimatedHours: estimatedHours || 20,
            isCertification: Boolean(isCertification),
            reason: reason?.trim() || 'Saved from Career Catalog',
            status: 'enrolled',
          },
          ...existing.recommendedCourses,
        ],
      };
    });
    res.json({ user: sanitizeUser(updated!) });
  });

  // Public Career Catalog (Search & Information Dashboard)
  app.get('/api/careers', (_req, res) => {
    res.json({ careers: getAllCareers() });
  });

  // AI Career Search & Suggestions Advisor
  app.post('/api/ai/advisor', async (req, res) => {
    const { query } = req.body as { query?: string };
    if (!query?.trim()) {
      res.status(400).json({ error: 'Please enter a career question or skill combination.' });
      return;
    }
    let profile: StudentProfile | null = null;
    const token = extractToken(req);
    if (token) {
      const uid = verifyToken(token);
      if (uid) {
        const user = getUserById(uid);
        if (user) profile = user.profile;
      }
    }
    try {
      const response = await askCareerAdvisor({
        query: query.trim(),
        profile,
        careersCatalog: getAllCareers(),
      });
      res.json({ advisor: response });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.status).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: 'Failed to retrieve AI career suggestions.' });
    }
  });

  // Admin: Analytics + Students Directory
  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    const allUsers = getAllUsers();
    const students = allUsers.filter((u) => u.role === 'student').map(sanitizeUser);
    const careers = getAllCareers();

    const majorCounts = new Map<string, number>();
    const careerCounts = new Map<string, number>();
    const skillGapCounts = new Map<string, number>();
    let totalCgpa = 0;
    let assessmentsCompleted = 0;
    let studentsWithRecommendations = 0;

    for (const s of students) {
      totalCgpa += s.profile.cgpa || 0;
      if (s.assessments.length > 0) assessmentsCompleted += 1;
      if (s.recommendations.length > 0) {
        studentsWithRecommendations += 1;
        const top = s.recommendations[0];
        careerCounts.set(top.careerTitle, (careerCounts.get(top.careerTitle) || 0) + 1);
        for (const rec of s.recommendations.slice(0, 2)) {
          for (const skill of rec.skillsToLearn) {
            skillGapCounts.set(skill, (skillGapCounts.get(skill) || 0) + 1);
          }
        }
      }
      const maj = s.profile.major || 'Undeclared';
      majorCounts.set(maj, (majorCounts.get(maj) || 0) + 1);
    }

    const stats: AdminStats = {
      totalStudents: students.length,
      assessmentsCompleted,
      studentsWithRecommendations,
      totalCareers: careers.length,
      avgCgpa: students.length ? Number((totalCgpa / students.length).toFixed(2)) : 0,
      topMajors: Array.from(majorCounts.entries())
        .map(([major, count]) => ({ major, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
      topRecommendedCareers: Array.from(careerCounts.entries())
        .map(([career, count]) => ({ career, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
      topSkillGaps: Array.from(skillGapCounts.entries())
        .map(([skill, count]) => ({ skill, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6),
    };

    res.json({ stats, students, careers });
  });

  // Admin: Career Catalog CRUD
  app.post('/api/admin/careers', requireAuth, requireAdmin, (req, res) => {
    const body = req.body as Partial<CareerCatalogItem>;
    if (!body.title?.trim() || !body.domain?.trim() || !body.summary?.trim()) {
      res.status(400).json({ error: 'Career title, domain, and summary are required.' });
      return;
    }
    const created = createCareer({
      id: `car-${Date.now()}`,
      title: body.title.trim(),
      domain: body.domain.trim(),
      summary: body.summary.trim(),
      dayInLife: body.dayInLife?.trim() || 'Collaborate with cross-functional teams to solve domain problems.',
      entrySalary: body.entrySalary?.trim() || '₹6L – ₹12L / yr',
      midSalary: body.midSalary?.trim() || '₹14L – ₹26L / yr',
      growthRate: body.growthRate?.trim() || '+18% (5-yr outlook)',
      demandLevel: body.demandLevel || 'Growing',
      requiredSkills: body.requiredSkills?.length ? body.requiredSkills : ['Problem Solving'],
      recommendedDegrees: body.recommendedDegrees?.length ? body.recommendedDegrees : ['Bachelor Degree'],
      topCertifications: body.topCertifications || [],
      starterCourses: body.starterCourses || [],
      workEnvironments: body.workEnvironments?.length ? body.workEnvironments : ['Tech & Enterprise'],
    });
    res.status(201).json({ career: created });
  });

  app.put('/api/admin/careers/:id', requireAuth, requireAdmin, (req, res) => {
    const { id } = req.params;
    if (!getCareerById(id)) {
      res.status(404).json({ error: 'Career entry not found.' });
      return;
    }
    const updated = updateCareer(id, req.body as Partial<CareerCatalogItem>);
    res.json({ career: updated });
  });

  app.delete('/api/admin/careers/:id', requireAuth, requireAdmin, (req, res) => {
    const { id } = req.params;
    const removed = deleteCareer(id);
    if (!removed) {
      res.status(404).json({ error: 'Career entry not found.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Vite Dev Middleware or Static Production Build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pathfinder server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
