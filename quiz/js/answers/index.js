// Maps a question type to its renderer. To add a new type: add a file here, a case below,
// a rule in data/validate.js, and handle it in format.js.
import { renderTrueFalse } from './true-false.js';
import { renderMultipleChoice } from './multiple-choice.js';
import { renderMatch } from './match.js';
import { renderCommand } from './command.js';

const RENDERERS = {
  tf: renderTrueFalse,
  mcq: renderMultipleChoice,
  match: renderMatch,
  command: renderCommand
};

/** Returns a DOM node for the question's answer area. `ctx` = { select, submit, refresh }. */
export function renderAnswer(q, saved, ctx) {
  return RENDERERS[q.type](q, saved, ctx);
}
