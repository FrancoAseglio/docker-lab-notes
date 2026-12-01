import { state } from '../state.js';
import { els } from '../dom.js';
import { escapeHtml } from '../utils.js';
import { formatCorrectAnswer } from '../answers/format.js';

/** Updates Previous / Check / Next buttons and the explanation box for the current question. */
export function updateFooterAndFeedback(q, saved) {
  const hasDraft = Boolean(saved);
  const submitted = Boolean(saved?.submitted);
  const isLast = state.currentIndex === state.activeQuestions.length - 1;

  els.prevBtn.disabled = state.currentIndex === 0;
  els.checkAnswerBtn.classList.toggle('hidden', submitted);
  els.nextBtn.classList.toggle('hidden', !submitted);
  if (!submitted) {
    els.checkAnswerBtn.disabled = !hasDraft;
    els.checkAnswerBtn.textContent = state.instantFeedback ? 'Check Answer' : 'Confirm Answer';
  } else {
    els.nextBtnText.textContent = isLast ? 'View Results' : 'Next Question';
  }

  if (!submitted) {
    els.feedbackBox.classList.add('hidden');
    return;
  }

  if (!state.instantFeedback) {
    show('feedback', '•', 'Answer recorded',
      'Instant Check is OFF. Full explanations will appear on your final results dashboard.');
    els.correctAnswerReveal.classList.add('hidden');
    return;
  }

  if (saved.isCorrect) {
    show('feedback feedback--ok animate-in', '✓', 'Correct!', q.explanation);
    els.correctAnswerReveal.classList.add('hidden');
  } else {
    show('feedback feedback--bad animate-in', '✕', 'Not quite right', q.explanation);
    els.correctAnswerReveal.classList.remove('hidden');
    els.correctAnswerReveal.innerHTML =
      `<span>Expected:</span> <span>${escapeHtml(formatCorrectAnswer(q))}</span>`;
  }
}

function show(boxClass, icon, title, text) {
  els.feedbackBox.className = boxClass;
  els.feedbackIcon.textContent = icon;
  els.feedbackTitle.textContent = title;
  els.feedbackExplanation.textContent = text;
}
