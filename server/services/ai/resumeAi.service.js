import ApiError from '../../utils/ApiError.js';

const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const postToAI = async (path, payload) => {
  let response;
  try {
    response = await fetch(`${AI_SERVICE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    });
  } catch (err) {
    throw ApiError.aiFailure(`Python AI service unreachable (${AI_SERVICE_URL}): ${err.message}`);
  }

  if (!response.ok) {
    const detail = await response.text();
    throw ApiError.aiFailure(`Python AI service error (${response.status}): ${detail}`);
  }

  return response.json();
};

export const scoreResumeATS = (resumeData) =>
  postToAI('/api/resume/score', {
    targetRole: resumeData.targetRole || 'Software Engineer',
    personalInfo: resumeData.personalInfo || {},
    summary: resumeData.summary || '',
    experience: resumeData.experience || [],
    education: resumeData.education || [],
    skills: resumeData.skills || [],
    projects: resumeData.projects || [],
    certifications: resumeData.certifications || [],
  });

export const rewriteBulletSTAR = ({ bullet, role, company }) =>
  postToAI('/api/resume/rewrite-bullet', {
    bullet,
    role: role || '',
    company: company || '',
  });

export const improveEntryDescription = ({ current, type }) =>
  postToAI('/api/resume/improve', {
    current,
    type: type || 'experience',
  });

export default { scoreResumeATS, rewriteBulletSTAR, improveEntryDescription };

