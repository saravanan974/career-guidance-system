import React from 'react';
import { Download, Printer } from 'lucide-react';
import type { PublicUser } from '../types';

interface ReportViewProps {
  user: PublicUser;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export const ReportView: React.FC<ReportViewProps> = ({ user }) => {
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadText = () => {
    const lines: string[] = [
      'PATHFINDER — AI CAREER RECOMMENDATION REPORT',
      `Generated: ${generatedDate}`,
      '============================================================',
      '',
      'STUDENT PROFILE',
      `Name: ${user.name}`,
      `Email: ${user.email}`,
      `College: ${user.profile.college}`,
      `Degree & Major: ${user.profile.degree} in ${user.profile.major}`,
      `Year of Study: ${user.profile.yearOfStudy} | CGPA: ${user.profile.cgpa} | Grad Year: ${user.profile.graduationYear}`,
      `Technical Skills: ${user.profile.technicalSkills.map((s) => `${s.name} (${s.level})`).join(', ') || 'None'}`,
      `Interests: ${user.profile.interests.join(', ') || 'None'}`,
      `Goal Type: ${user.profile.careerGoalType} | Work Mode: ${user.profile.preferredWorkMode}`,
      '',
      'AI CAREER RECOMMENDATIONS',
      '------------------------------------------------------------',
    ];

    if (user.recommendations.length === 0) {
      lines.push('No AI career recommendations generated yet.');
    } else {
      user.recommendations.forEach((rec, i) => {
        lines.push(`${i + 1}. ${rec.careerTitle} (${rec.matchScore}% Match) — ${rec.domain}`);
        lines.push(`   Salary: ${rec.salaryRange} | Outlook: ${rec.growthOutlook}`);
        lines.push(`   Reasoning: ${rec.reasoning}`);
        lines.push(`   Matched Skills: ${rec.matchedSkills.join(', ')}`);
        lines.push(`   Skills to Learn: ${rec.skillsToLearn.join(', ')}`);
        lines.push(`   Next Action: ${rec.recommendedNextStep}`);
        lines.push('');
      });
    }

    lines.push('COURSE & CERTIFICATION SUGGESTIONS');
    lines.push('------------------------------------------------------------');
    if (user.recommendedCourses.length === 0) {
      lines.push('No courses suggested yet.');
    } else {
      user.recommendedCourses.forEach((c, i) => {
        lines.push(
          `${i + 1}. ${c.title} (${c.provider} / ${c.platform}) — ${c.difficulty}, ${c.estimatedHours} hrs [${c.status || 'suggested'}]`
        );
        lines.push(`   Skill Targeted: ${c.skillTargeted} — ${c.reason}`);
      });
    }

    lines.push('');
    lines.push('PERSONALIZED LEARNING ROADMAP');
    lines.push('------------------------------------------------------------');
    if (!user.roadmap) {
      lines.push('No learning roadmap generated yet.');
    } else {
      lines.push(`Target Career: ${user.roadmap.targetCareer}`);
      lines.push(`Summary: ${user.roadmap.summary}`);
      lines.push('');
      user.roadmap.milestones.forEach((ms) => {
        lines.push(`[${ms.completed ? 'DONE' : 'TODO'}] ${ms.phase} (${ms.weeks}): ${ms.title}`);
        lines.push(`       ${ms.description}`);
        lines.push(`       Deliverable: ${ms.deliverable}`);
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.name.toLowerCase().replace(/\s+/g, '_')}_career_report.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadHtml = () => {
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Career Recommendation Report — ${escapeHtml(user.name)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 860px; margin: 40px auto; padding: 0 24px; line-height: 1.55; }
  h1 { font-size: 26px; margin-bottom: 4px; }
  h2 { font-size: 18px; margin-top: 28px; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; }
  .meta { color: #475569; font-size: 13px; margin-bottom: 24px; }
  .card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 12px 0; }
  .row { display: flex; justify-content: space-between; gap: 16px; font-weight: 600; }
  .muted { color: #475569; font-size: 13px; }
</style>
</head>
<body>
  <h1>Pathfinder Career Recommendation Report</h1>
  <div class="meta">Prepared for ${escapeHtml(user.name)} (${escapeHtml(user.email)}) · Generated ${escapeHtml(generatedDate)}</div>

  <h2>Academic Profile</h2>
  <div class="card">
    <div><strong>${escapeHtml(user.profile.college)}</strong></div>
    <div class="muted">${escapeHtml(user.profile.degree)} in ${escapeHtml(user.profile.major)} · ${escapeHtml(user.profile.yearOfStudy)} · CGPA ${user.profile.cgpa}</div>
    <p><strong>Technical Skills:</strong> ${escapeHtml(user.profile.technicalSkills.map((s) => `${s.name} (${s.level})`).join(', ') || 'None')}</p>
    <p><strong>Interests:</strong> ${escapeHtml(user.profile.interests.join(', ') || 'None')}</p>
  </div>

  <h2>AI Career Recommendations</h2>
  ${user.recommendations
    .map(
      (r, idx) => `
    <div class="card">
      <div class="row"><span>${idx + 1}. ${escapeHtml(r.careerTitle)}</span><span>${r.matchScore}% Match</span></div>
      <div class="muted">${escapeHtml(r.domain)} · ${escapeHtml(r.salaryRange)} · ${escapeHtml(r.growthOutlook)}</div>
      <p>${escapeHtml(r.reasoning)}</p>
      <p class="muted"><strong>Matched:</strong> ${escapeHtml(r.matchedSkills.join(', '))} | <strong>To Learn:</strong> ${escapeHtml(r.skillsToLearn.join(', '))}</p>
    </div>`
    )
    .join('')}

  <h2>Suggested Courses & Certifications</h2>
  ${user.recommendedCourses
    .map(
      (c) => `
    <div class="card">
      <div class="row"><span>${escapeHtml(c.title)}</span><span>${c.estimatedHours} hrs</span></div>
      <div class="muted">${escapeHtml(c.provider)} · ${escapeHtml(c.platform)} · ${escapeHtml(c.difficulty)}</div>
      <p>${escapeHtml(c.reason)}</p>
    </div>`
    )
    .join('')}

  <h2>Personalized Learning Roadmap</h2>
  ${
    user.roadmap
      ? `<p><strong>Target Career:</strong> ${escapeHtml(user.roadmap.targetCareer)} — ${escapeHtml(user.roadmap.summary)}</p>
      ${user.roadmap.milestones
        .map(
          (m) => `
        <div class="card">
          <div class="row"><span>${escapeHtml(m.phase)}: ${escapeHtml(m.title)}</span><span>${escapeHtml(m.weeks)}</span></div>
          <p>${escapeHtml(m.description)}</p>
          <div class="muted"><strong>Deliverable:</strong> ${escapeHtml(m.deliverable)}</div>
        </div>`
        )
        .join('')}`
      : '<p class="muted">No roadmap generated yet.</p>'
  }
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${user.name.toLowerCase().replace(/\s+/g, '_')}_career_report.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Career Recommendation Report
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Print to PDF or download a portable copy of your complete career guidance dossier.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadText}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download TXT
          </button>
          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download HTML
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <article className="print-container bg-white border border-slate-200 rounded-xl p-8 lg:p-10 space-y-8">
        <header className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Pathfinder Academic Career Guidance Report
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">{user.name}</h2>
            <p className="text-sm text-slate-600 mt-0.5">
              {user.profile.college} · {user.profile.degree} in {user.profile.major}
            </p>
          </div>
          <div className="text-xs text-slate-500 sm:text-right space-y-0.5">
            <div>Generated: {generatedDate}</div>
            <div className="font-mono tabular-nums">
              CGPA: {user.profile.cgpa.toFixed(2)} · Class of {user.profile.graduationYear}
            </div>
          </div>
        </header>

        {/* Section 1: Skills & Profile */}
        <section className="space-y-3">
          <h3 className="font-display text-base font-semibold text-slate-900">
            01. Academic & Skill Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500">Technical Skills: </span>
              <span className="text-slate-900 font-medium">
                {user.profile.technicalSkills.map((s) => `${s.name} (${s.level})`).join(' · ') ||
                  'Not specified'}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Interests: </span>
              <span className="text-slate-900 font-medium">
                {user.profile.interests.join(' · ') || 'Not specified'}
              </span>
            </div>
            <div>
              <span className="text-slate-500">Career Goal: </span>
              <span className="text-slate-900 font-medium">
                {user.profile.careerGoalType} ({user.profile.preferredWorkMode})
              </span>
            </div>
            <div>
              <span className="text-slate-500">Assessments Completed: </span>
              <span className="font-mono tabular-nums text-slate-900 font-medium">
                {user.assessments.length}
              </span>
            </div>
          </div>
        </section>

        {/* Section 2: Career Recommendations */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            02. Recommended Career Paths
          </h3>
          {user.recommendations.length === 0 ? (
            <p className="text-sm text-slate-500">
              No AI career recommendations generated yet. Run an analysis in the Career Matches
              tab first.
            </p>
          ) : (
            <div className="divide-y divide-slate-200">
              {user.recommendations.map((rec, i) => (
                <div key={rec.careerTitle} className="py-4 first:pt-1 last:pb-0 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="font-semibold text-slate-900">
                      {i + 1}. {rec.careerTitle}
                    </div>
                    <span className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                      {rec.matchScore}% Match
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    {rec.domain} · {rec.salaryRange} · {rec.growthOutlook}
                  </div>
                  <p className="text-sm text-slate-700">{rec.reasoning}</p>
                  <p className="text-xs text-slate-600">
                    <strong>Skills to Build:</strong> {rec.skillsToLearn.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 3: Courses */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            03. Suggested Courses & Certifications
          </h3>
          {user.recommendedCourses.length === 0 ? (
            <p className="text-sm text-slate-500">No course suggestions recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-200">
              {user.recommendedCourses.map((c) => (
                <div
                  key={c.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-medium text-slate-900">{c.title}</span>
                    <span className="text-slate-500">
                      {' '}
                      — {c.provider} ({c.skillTargeted})
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                    {c.estimatedHours} hrs · {c.status || 'suggested'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 4: Roadmap */}
        <section className="space-y-3 pt-4 border-t border-slate-200">
          <h3 className="font-display text-base font-semibold text-slate-900">
            04. Personalized 12-Week Learning Roadmap
          </h3>
          {!user.roadmap ? (
            <p className="text-sm text-slate-500">No learning roadmap generated yet.</p>
          ) : (
            <div className="space-y-3">
              <div className="text-sm text-slate-700">
                <strong className="text-slate-900">{user.roadmap.targetCareer}:</strong>{' '}
                {user.roadmap.summary}
              </div>
              <div className="divide-y divide-slate-200">
                {user.roadmap.milestones.map((m) => (
                  <div key={m.id} className="py-3 space-y-1 text-sm">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-slate-900">
                        {m.phase}: {m.title}
                      </span>
                      <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                        {m.weeks} · {m.completed ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-slate-600 text-xs">{m.description}</p>
                    <p className="text-slate-700 text-xs">
                      <strong>Deliverable:</strong> {m.deliverable}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </article>
    </div>
  );
};
