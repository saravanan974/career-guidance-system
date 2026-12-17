import React, { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { api } from '../api';
import type { PublicUser, SkillEntry, StudentProfile } from '../types';

interface ProfileViewProps {
  user: PublicUser;
  onUserUpdated: (user: PublicUser) => void;
}

const SUGGESTED_TECH_SKILLS = [
  'Python',
  'TypeScript',
  'React',
  'SQL',
  'Machine Learning',
  'PyTorch',
  'Docker',
  'C++',
  'Figma',
  'Excel',
  'Tableau',
  'AWS',
  'Node.js',
  'Control Systems',
  'R',
];

const SUGGESTED_INTERESTS = [
  'Artificial Intelligence',
  'Full-Stack Web',
  'Data Science & Analytics',
  'Product Management',
  'UX & Interaction Design',
  'Cloud & DevOps',
  'Cybersecurity',
  'Quantitative Finance',
  'Robotics & IoT',
  'Bioinformatics',
];

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUserUpdated }) => {
  const [name, setName] = useState(user.name);
  const [profile, setProfile] = useState<StudentProfile>(user.profile);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillEntry['level']>('Intermediate');
  const [newSoftSkill, setNewSoftSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addTechSkill = (skillLabel: string, level: SkillEntry['level'] = newSkillLevel) => {
    const trimmed = skillLabel.trim();
    if (!trimmed) return;
    if (profile.technicalSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      return;
    }
    setProfile((prev) => ({
      ...prev,
      technicalSkills: [...prev.technicalSkills, { name: trimmed, level }],
    }));
    setNewSkillName('');
  };

  const updateSkillLevel = (skillName: string, level: SkillEntry['level']) => {
    setProfile((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.map((s) =>
        s.name === skillName ? { ...s, level } : s
      ),
    }));
  };

  const removeTechSkill = (skillName: string) => {
    setProfile((prev) => ({
      ...prev,
      technicalSkills: prev.technicalSkills.filter((s) => s.name !== skillName),
    }));
  };

  const toggleInterest = (interest: string) => {
    setProfile((prev) => {
      const exists = prev.interests.includes(interest);
      return {
        ...prev,
        interests: exists
          ? prev.interests.filter((i) => i !== interest)
          : [...prev.interests, interest],
      };
    });
  };

  const addCustomInterest = () => {
    const trimmed = newInterest.trim();
    if (!trimmed || profile.interests.includes(trimmed)) return;
    setProfile((prev) => ({ ...prev, interests: [...prev.interests, trimmed] }));
    setNewInterest('');
  };

  const addSoftSkill = () => {
    const trimmed = newSoftSkill.trim();
    if (!trimmed || profile.softSkills.includes(trimmed)) return;
    setProfile((prev) => ({ ...prev, softSkills: [...prev.softSkills, trimmed] }));
    setNewSoftSkill('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      const res = await api.updateProfile(name, profile);
      onUserUpdated(res.user);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Student Academic Profile
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Keep your qualifications, skills, and preferences current so AI recommendations stay accurate.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <Check className="w-4 h-4" />
              Profile saved
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      {/* Academic Credentials */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          01. Personal & Academic Details
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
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
              value={profile.college}
              onChange={(e) => setProfile({ ...profile, college: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Degree</label>
            <input
              type="text"
              required
              value={profile.degree}
              onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Major / Branch</label>
            <input
              type="text"
              required
              value={profile.major}
              onChange={(e) => setProfile({ ...profile, major: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Year / Semester
            </label>
            <input
              type="text"
              value={profile.yearOfStudy}
              onChange={(e) => setProfile({ ...profile, yearOfStudy: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">CGPA</label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="10"
                value={profile.cgpa}
                onChange={(e) =>
                  setProfile({ ...profile, cgpa: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Grad Year</label>
              <input
                type="number"
                value={profile.graduationYear}
                onChange={(e) =>
                  setProfile({ ...profile, graduationYear: parseInt(e.target.value, 10) || 2027 })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Academic & Career Bio
          </label>
          <textarea
            rows={2}
            value={profile.bio}
            onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
            placeholder="Briefly summarize your academic focus, projects, or career ambitions..."
            className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </section>

      {/* Technical Skills */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            02. Technical Skills & Proficiency
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Add your programming languages, tools, frameworks, or domain methods and rate your current level.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newSkillName}
            onChange={(e) => setNewSkillName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTechSkill(newSkillName);
              }
            }}
            placeholder="Add a technical skill (e.g., PyTorch, AutoCAD, SQL)"
            className="flex-1 min-w-[220px] px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <select
            value={newSkillLevel}
            onChange={(e) => setNewSkillLevel(e.target.value as SkillEntry['level'])}
            className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
          <button
            type="button"
            onClick={() => addTechSkill(newSkillName)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Skill
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Quick add:</span>
          {SUGGESTED_TECH_SKILLS.filter(
            (s) => !profile.technicalSkills.some((t) => t.name.toLowerCase() === s.toLowerCase())
          )
            .slice(0, 8)
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => addTechSkill(s, 'Intermediate')}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded-md hover:bg-slate-200 transition-colors"
              >
                + {s}
              </button>
            ))}
        </div>

        {profile.technicalSkills.length > 0 ? (
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
            {profile.technicalSkills.map((skill) => (
              <div
                key={skill.name}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
              >
                <span className="text-sm font-medium text-slate-900">{skill.name}</span>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                    {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => updateSkillLevel(skill.name, lvl)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                          skill.level === lvl
                            ? 'bg-white text-blue-700 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeTechSkill(skill.name)}
                    aria-label={`Remove ${skill.name}`}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            No technical skills added yet. Use the input or quick-add buttons above.
          </p>
        )}
      </section>

      {/* Interests, Soft Skills & Career Preferences */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          03. Interests & Career Preferences
        </h2>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Select Domain Interests
          </label>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_INTERESTS.map((interest) => {
              const selected = profile.interests.includes(interest);
              return (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleInterest(interest)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    selected
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
            {profile.interests
              .filter((i) => !SUGGESTED_INTERESTS.includes(i))
              .map((custom) => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleInterest(custom)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-700 text-white border border-blue-700"
                >
                  {custom} ×
                </button>
              ))}
          </div>
          <div className="flex gap-2 max-w-md pt-1">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomInterest();
                }
              }}
              placeholder="Add custom interest..."
              className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={addCustomInterest}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200"
            >
              Add
            </button>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-200 pt-5">
          <label className="block text-sm font-medium text-slate-700">Soft Skills</label>
          <div className="flex flex-wrap gap-2 text-sm text-slate-700">
            {profile.softSkills.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setProfile({
                    ...profile,
                    softSkills: profile.softSkills.filter((item) => item !== s),
                  })
                }
                className="px-2.5 py-1 text-xs font-medium bg-slate-100 text-slate-800 rounded-md hover:bg-red-50 hover:text-red-700 transition-colors"
              >
                {s} ×
              </button>
            ))}
          </div>
          <div className="flex gap-2 max-w-md pt-1">
            <input
              type="text"
              value={newSoftSkill}
              onChange={(e) => setNewSoftSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSoftSkill();
                }
              }}
              placeholder="Add soft skill (e.g., Public Speaking)"
              className="flex-1 px-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={addSoftSkill}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 border border-slate-300 rounded-lg hover:bg-slate-200"
            >
              Add
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Preferred Work Mode
            </label>
            <select
              value={profile.preferredWorkMode}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  preferredWorkMode: e.target.value as StudentProfile['preferredWorkMode'],
                })
              }
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="Hybrid">Hybrid</option>
              <option value="Remote">Remote</option>
              <option value="Onsite">Onsite</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Target Industry
            </label>
            <input
              type="text"
              value={profile.preferredIndustry}
              onChange={(e) => setProfile({ ...profile, preferredIndustry: e.target.value })}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Post-Graduation Goal
            </label>
            <select
              value={profile.careerGoalType}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  careerGoalType: e.target.value as StudentProfile['careerGoalType'],
                })
              }
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="Industry Job">Industry Job</option>
              <option value="Higher Studies">Higher Studies</option>
              <option value="Startup / Entrepreneurship">Startup / Entrepreneurship</option>
              <option value="Research">Research</option>
            </select>
          </div>
        </div>
      </section>
    </form>
  );
};
