import ApiError from '../../utils/ApiError.js';

const AI_SERVICE_URL = (process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const shuffleOptions = (q) => {
  if (!Array.isArray(q.options) || q.options.length < 2) return q;
  const items = q.options.map((text, idx) => ({
    text: String(text),
    ok: idx === Number(q.correctAnswer),
  }));
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return {
    ...q,
    options: items.map((x) => x.text),
    correctAnswer: Math.max(0, items.findIndex((x) => x.ok)),
  };
};

export const generateQuizQuestions = async (params) => {
  let response;
  try {
    response = await fetch(`${AI_SERVICE_URL}/api/quiz/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: params.topic || 'Full-Stack Development',
        techStack: params.techStack || '',
        focusAreas: params.focusAreas || '',
        difficulty: params.difficulty || 'medium',
        numberOfQuestions: Math.min(Math.max(Number(params.numberOfQuestions) || 5, 1), 15),
      }),
      signal: AbortSignal.timeout(30000),
    });
  } catch (err) {
    throw ApiError.aiFailure(`Python AI service unreachable (${AI_SERVICE_URL}): ${err.message}`);
  }

  if (!response.ok) {
    const detail = await response.text();
    throw ApiError.aiFailure(`Python AI service error (${response.status}): ${detail}`);
  }

  const data = await response.json();
  const questions = Array.isArray(data?.questions) ? data.questions.map(shuffleOptions) : [];
  if (!questions.length) {
    throw ApiError.aiFailure('Python AI service returned no quiz questions.');
  }

  return { questions };
};

export default { generateQuizQuestions };
