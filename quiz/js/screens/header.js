import { state } from '../state.js';
import { els } from '../dom.js';

export function updateHeaderScore() {
  const answered = Object.values(state.userAnswers).filter((a) => a.submitted);
  const correct = answered.filter((a) => a.isCorrect).length;
  els.liveScoreText.textContent = `${correct}/${answered.length}`;
}

export function showScoreBadge(visible) {
  els.headerScoreBadge.classList.toggle('hidden', !visible);
}

/** Flips Instant Check; returns the new value so callers can re-render if needed. */
export function toggleInstantFeedback() {
  state.instantFeedback = !state.instantFeedback;
  els.feedbackDot.classList.toggle('is-off', !state.instantFeedback);
  els.feedbackLabel.textContent = state.instantFeedback ? 'ON' : 'OFF';
  return state.instantFeedback;
}
