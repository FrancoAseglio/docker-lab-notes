import { QUESTION_TYPES, DIFFICULTIES, MAX_PAIRS } from '../config.js';
import { normalizeCommand } from '../utils.js';

const isText = (v) => typeof v === 'string' && v.trim().length > 0;

/** Returns a list of human-readable problems (empty list = question is valid). */
export function validateQuestion(q) {
  const problems = [];
  if (!QUESTION_TYPES.includes(q.type)) return [`type must be one of ${QUESTION_TYPES.join(', ')}`];
  if (!isText(q.prompt)) problems.push('missing "prompt"');
  if (!isText(q.explanation)) problems.push('missing "explanation"');
  if (!DIFFICULTIES.includes(q.difficulty)) problems.push(`difficulty must be one of ${DIFFICULTIES.join(', ')}`);

  if (q.type === 'tf' && typeof q.correct !== 'boolean') {
    problems.push('tf: "correct" must be true or false');
  }

  if (q.type === 'mcq') {
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 9 || !q.options.every(isText)) {
      problems.push('mcq: "options" must be 2-9 non-empty strings');
    } else if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.options.length) {
      problems.push('mcq: "correct" must be the 0-based index of the right option');
    }
  }

  if (q.type === 'match') {
    if (!Array.isArray(q.pairs) || q.pairs.length < 2 || q.pairs.length > MAX_PAIRS) {
      problems.push(`match: "pairs" must hold 2-${MAX_PAIRS} items`);
    } else {
      if (!q.pairs.every((p) => p && isText(p.left) && isText(p.right))) problems.push('match: every pair needs "left" and "right" text');
      const rights = q.pairs.map((p) => normalizeCommand(p?.right ?? ''));
      if (new Set(rights).size !== rights.length) problems.push('match: "right" values must be unique');
    }
  }

  if (q.type === 'command') {
    if (!Array.isArray(q.acceptedAnswers) || q.acceptedAnswers.length === 0) {
      problems.push('command: "acceptedAnswers" must list at least one command');
    } else if (!isText(q.canonicalAnswer)) {
      problems.push('command: missing "canonicalAnswer"');
    } else if (!q.acceptedAnswers.some((a) => normalizeCommand(a) === normalizeCommand(q.canonicalAnswer))) {
      problems.push('command: "canonicalAnswer" must also appear in "acceptedAnswers"');
    }
  }
  return problems;
}
