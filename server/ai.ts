import { GoogleGenAI } from '@google/genai';
import type {
  AssessmentSubmission,
  CareerAdvisorResponse,
  CareerCatalogItem,
  CareerRecommendationItem,
  CourseSuggestion,
  LearningRoadmap,
  StudentProfile,
} from '../src/types';

export class AiServiceError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiServiceError(
      503,
      'Gemini API key is not configured. Check your key in the Settings > Secrets panel.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function mapGeminiError(err: unknown): AiServiceError {
  if (err instanceof AiServiceError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY_INVALID')) {
    return new AiServiceError(
      403,
      'Gemini API authentication failed. Please verify your API key in Settings > Secrets.'
    );
  }
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) {
    return new AiServiceError(
      429,
      'Gemini API rate limit or quota reached. Please wait a moment and try again.'
    );
  }
  return new AiServiceError(502, `AI analysis failed: ${msg}`);
}

export async function generateFullCareerGuidance(params: {
  studentName: string;
  profile: StudentProfile;
  latestAssessment: AssessmentSubmission | null;
  careersCatalog: CareerCatalogItem[];
}): Promise<{
  recommendations: CareerRecommendationItem[];
  recommendedCourses: CourseSuggestion[];
  roadmap: LearningRoadmap;
}> {
  const ai = getAiClient();

  const catalogSummary = params.careersCatalog
    .map((c) => `${c.title} (${c.domain}): skills [${c.requiredSkills.join(', ')}], entry ${c.entrySalary}, growth ${c.growthRate}`)
    .join('\n');

  const prompt = `Analyze this college student's academic background, skills, interests, and assessment to produce personalized career guidance.

STUDENT:
Name: ${params.studentName}
College: ${params.profile.college}
Degree & Major: ${params.profile.degree} in ${params.profile.major} (${params.profile.yearOfStudy}, CGPA ${params.profile.cgpa}, Graduation ${params.profile.graduationYear})
Technical Skills: ${params.profile.technicalSkills.map((s) => `${s.name} (${s.level})`).join(', ') || 'None listed yet'}
Soft Skills: ${params.profile.softSkills.join(', ') || 'None listed'}
Interests: ${params.profile.interests.join(', ') || 'None listed'}
Preferred Work Mode: ${params.profile.preferredWorkMode}
Preferred Industry: ${params.profile.preferredIndustry}
Primary Goal: ${params.profile.careerGoalType}
Bio: ${params.profile.bio || 'N/A'}

LATEST ASSESSMENT:
${
  params.latestAssessment
    ? `Aptitude Ratings (1-5): Programming=${params.latestAssessment.aptitudeRatings.programming}, Math/Stats=${params.latestAssessment.aptitudeRatings.mathAndStats}, ProblemSolving=${params.latestAssessment.aptitudeRatings.problemSolving}, Communication=${params.latestAssessment.aptitudeRatings.communication}, Design/Creativity=${params.latestAssessment.aptitudeRatings.designAndCreativity}, SystemThinking=${params.latestAssessment.aptitudeRatings.systemThinking}, Leadership=${params.latestAssessment.aptitudeRatings.leadership}, Research=${params.latestAssessment.aptitudeRatings.domainResearch}
Work Style Preferences: ${params.latestAssessment.workStylePreferences.join(', ')}
Favorite Subjects: ${params.latestAssessment.favoriteSubjects.join(', ')}
Projects & Experience: ${params.latestAssessment.projectsSummary || 'None provided'}
Target Timeline: ${params.latestAssessment.targetTimeline}
Notes: ${params.latestAssessment.constraintsOrNotes || 'None'}`
    : 'No formal assessment submitted yet; base recommendations on academic profile, skills, and interests.'
}

CAREER CATALOG REFERENCE:
${catalogSummary}

REQUIREMENTS:
1. Recommend 4 distinct career paths ranked from highest matchScore (between 65 and 98) downward. Prefer careers aligned with the student's actual degree, skills, and interests.
2. Suggest 5 specific, realistic courses or industry certifications (Coursera, edX, NPTEL, AWS, Google, DeepLearning.AI, etc.) directly targeting the student's skill gaps.
3. Build a practical 3-phase, 12-week Personalized Learning Roadmap for their #1 recommended career path, with 3 milestones covering Weeks 1-4, Weeks 5-8, and Weeks 9-12.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are an expert university career advisor and labor-market analyst. Provide practical, honest, encouraging, and concrete guidance tailored to college students. Keep descriptions concise and grounded in the student profile.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            recommendations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  careerTitle: { type: 'string' },
                  domain: { type: 'string' },
                  matchScore: { type: 'integer' },
                  salaryRange: { type: 'string' },
                  growthOutlook: { type: 'string' },
                  reasoning: { type: 'string' },
                  matchedSkills: { type: 'array', items: { type: 'string' } },
                  skillsToLearn: { type: 'array', items: { type: 'string' } },
                  keyResponsibilities: { type: 'array', items: { type: 'string' } },
                  recommendedNextStep: { type: 'string' },
                },
                required: [
                  'careerTitle',
                  'domain',
                  'matchScore',
                  'salaryRange',
                  'growthOutlook',
                  'reasoning',
                  'matchedSkills',
                  'skillsToLearn',
                  'keyResponsibilities',
                  'recommendedNextStep',
                ],
              },
            },
            recommendedCourses: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  provider: { type: 'string' },
                  platform: { type: 'string' },
                  skillTargeted: { type: 'string' },
                  difficulty: { type: 'string', enum: ['Beginner', 'Intermediate', 'Advanced'] },
                  estimatedHours: { type: 'integer' },
                  isCertification: { type: 'boolean' },
                  reason: { type: 'string' },
                },
                required: [
                  'title',
                  'provider',
                  'platform',
                  'skillTargeted',
                  'difficulty',
                  'estimatedHours',
                  'isCertification',
                  'reason',
                ],
              },
            },
            roadmap: {
              type: 'object',
              properties: {
                targetCareer: { type: 'string' },
                summary: { type: 'string' },
                milestones: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      phase: { type: 'string' },
                      weeks: { type: 'string' },
                      title: { type: 'string' },
                      description: { type: 'string' },
                      deliverable: { type: 'string' },
                      skillsCovered: { type: 'array', items: { type: 'string' } },
                    },
                    required: ['phase', 'weeks', 'title', 'description', 'deliverable', 'skillsCovered'],
                  },
                },
              },
              required: ['targetCareer', 'summary', 'milestones'],
            },
          },
          required: ['recommendations', 'recommendedCourses', 'roadmap'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new AiServiceError(502, 'Gemini returned an empty recommendation response.');
    }
    const parsed = JSON.parse(raw) as {
      recommendations: CareerRecommendationItem[];
      recommendedCourses: Array<Omit<CourseSuggestion, 'id' | 'status'>>;
      roadmap: {
        targetCareer: string;
        summary: string;
        milestones: Array<{
          phase: string;
          weeks: string;
          title: string;
          description: string;
          deliverable: string;
          skillsCovered: string[];
        }>;
      };
    };

    const now = new Date().toISOString();
    return {
      recommendations: parsed.recommendations.slice(0, 5),
      recommendedCourses: parsed.recommendedCourses.slice(0, 6).map((c, idx) => ({
        ...c,
        id: `crs-${Date.now()}-${idx}`,
        status: 'suggested' as const,
      })),
      roadmap: {
        targetCareer: parsed.roadmap.targetCareer,
        generatedAt: now,
        summary: parsed.roadmap.summary,
        milestones: parsed.roadmap.milestones.map((m, idx) => ({
          ...m,
          id: `ms-${Date.now()}-${idx}`,
          completed: false,
        })),
      },
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function generateCustomRoadmap(params: {
  studentName: string;
  profile: StudentProfile;
  targetCareer: string;
}): Promise<LearningRoadmap> {
  const ai = getAiClient();

  const prompt = `Create a tailored 12-week Personalized Learning Roadmap for ${params.studentName} targeting the career: "${params.targetCareer}".
Current Degree: ${params.profile.degree} in ${params.profile.major} (${params.profile.yearOfStudy})
Current Technical Skills: ${params.profile.technicalSkills.map((s) => `${s.name} (${s.level})`).join(', ') || 'Beginner'}
Goal Type: ${params.profile.careerGoalType}

Provide 4 structured milestones spanning Weeks 1-3, Weeks 4-6, Weeks 7-9, and Weeks 10-12 with concrete project deliverables.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are a technical & academic career coach. Build realistic, actionable 12-week learning roadmaps with tangible project deliverables.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            targetCareer: { type: 'string' },
            summary: { type: 'string' },
            milestones: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  phase: { type: 'string' },
                  weeks: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  deliverable: { type: 'string' },
                  skillsCovered: { type: 'array', items: { type: 'string' } },
                },
                required: ['phase', 'weeks', 'title', 'description', 'deliverable', 'skillsCovered'],
              },
            },
          },
          required: ['targetCareer', 'summary', 'milestones'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new AiServiceError(502, 'Gemini returned an empty roadmap response.');
    }
    const parsed = JSON.parse(raw) as {
      targetCareer: string;
      summary: string;
      milestones: Array<{
        phase: string;
        weeks: string;
        title: string;
        description: string;
        deliverable: string;
        skillsCovered: string[];
      }>;
    };

    return {
      targetCareer: parsed.targetCareer || params.targetCareer,
      generatedAt: new Date().toISOString(),
      summary: parsed.summary,
      milestones: parsed.milestones.map((m, idx) => ({
        ...m,
        id: `ms-${Date.now()}-${idx}`,
        completed: false,
      })),
    };
  } catch (err) {
    throw mapGeminiError(err);
  }
}

export async function askCareerAdvisor(params: {
  query: string;
  profile: StudentProfile | null;
  careersCatalog: CareerCatalogItem[];
}): Promise<CareerAdvisorResponse> {
  const ai = getAiClient();

  const studentContext = params.profile
    ? `Student Degree: ${params.profile.degree} in ${params.profile.major}, Skills: ${params.profile.technicalSkills.map((s) => s.name).join(', ')}, Interests: ${params.profile.interests.join(', ')}`
    : 'General college student exploring career paths';

  const prompt = `Student Question / Search Query: "${params.query}"
Student Context: ${studentContext}
Available Career Domains: ${Array.from(new Set(params.careersCatalog.map((c) => c.domain))).join(', ')}

Provide a clear, practical response answering the student's question, 3 relevant career suggestions, and a 3-step action checklist.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are a concise, helpful college career advisor. Give direct, practical career suggestions and concrete next steps.',
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            answer: { type: 'string' },
            suggestedCareers: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  domain: { type: 'string' },
                  whyItFits: { type: 'string' },
                  skillsToBuild: { type: 'array', items: { type: 'string' } },
                },
                required: ['title', 'domain', 'whyItFits', 'skillsToBuild'],
              },
            },
            actionChecklist: { type: 'array', items: { type: 'string' } },
          },
          required: ['answer', 'suggestedCareers', 'actionChecklist'],
        },
      },
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      throw new AiServiceError(502, 'Gemini returned an empty advisor response.');
    }
    return JSON.parse(raw) as CareerAdvisorResponse;
  } catch (err) {
    throw mapGeminiError(err);
  }
}
