import { z } from 'zod';

/**
 * Validation schemas for Interview endpoints
 */
export const createInterviewSchema = z.object({
  jobRole: z
    .string({ required_error: 'Job role is required' })
    .trim()
    .min(2, 'Job role must be at least 2 characters')
    .max(100, 'Job role cannot exceed 100 characters'),
  jobDescription: z
    .string({ required_error: 'Job description is required' })
    .trim()
    .min(10, 'Job description must be at least 10 characters')
    .max(3000, 'Job description cannot exceed 3000 characters'),
  experienceLevel: z
    .enum(['fresher', '1-2 years', '3-5 years', '5+ years'])
    .default('fresher'),
  techStack: z.string().trim().max(500).default(''),
  interviewType: z
    .enum(['technical', 'behavioral', 'hr', 'mixed'])
    .default('technical'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  numberOfQuestions: z.coerce.number().int().min(1).max(10).default(5),
});

export const submitAnswerSchema = z.object({
  questionId: z
    .string({ required_error: 'Question ID is required' })
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid Question ID format'),
  answer: z
    .string({ required_error: 'Answer is required' })
    .trim()
    .min(2, 'Answer must be at least 2 characters')
    .max(5000, 'Answer cannot exceed 5000 characters'),
});

/**
 * Validation schemas for MCQ Quiz endpoints
 */
export const createQuizSchema = z.object({
  title: z.string().trim().max(120).optional().default(''),
  topic: z
    .string({ required_error: 'Topic is required' })
    .trim()
    .min(2, 'Topic must be at least 2 characters')
    .max(100, 'Topic cannot exceed 100 characters'),
  techStack: z.string().trim().max(200).optional().default(''),
  focusAreas: z.string().trim().max(300).optional().default(''),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).default('medium'),
  numberOfQuestions: z.coerce.number().int().min(3).max(15).default(5),
  timeLimitMinutes: z.coerce.number().int().min(2).max(60).default(10),
});

export const submitQuizSchema = z.object({
  timeSpentSeconds: z.coerce.number().int().min(0).default(0),
  answers: z
    .array(
      z.object({
        questionId: z.string().nullable().optional(),
        questionIndex: z.coerce.number().int().min(0).optional(),
        selectedOption: z.coerce.number().int().min(0).max(10).nullable().optional(),
      })
    )
    .default([]),
});

/**
 * Validation schemas for Resume endpoints
 */
export const rewriteBulletSchema = z.object({
  experienceIndex: z.coerce.number().int().min(0),
  bulletIndex: z.coerce.number().int().min(0),
});

export const improveDescriptionSchema = z.object({
  current: z.string().trim().min(2, 'Please enter a description first').max(5000),
  type: z.string().trim().default('experience'),
});
