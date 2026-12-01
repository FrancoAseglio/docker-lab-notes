import { state } from './state.js';
import { els } from './dom.js';
import { handleSelectAnswer, submitCurrentQuestion } from './screens/quiz.js';

/** 1-4 pick an option (true/false and multiple choice); Enter checks, then advances. */
export function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (els.quizScreen.classList.contains('hidden')) return;
    if (document.activeElement?.tagName === 'INPUT') return;

    const q = state.activeQuestions[state.currentIndex];
    const saved = state.userAnswers[q.id];

    if (!saved?.submitted) {
      if (q.type === 'tf') {
        if (e.key === '1') handleSelectAnswer(q, true);
        if (e.key === '2') handleSelectAnswer(q, false);
      } else if (q.type === 'mcq') {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= q.options.length) handleSelectAnswer(q, n - 1);
      }
    }

    if (e.key === 'Enter' && saved) {
      e.preventDefault();
      if (saved.submitted) els.nextBtn.click();
      else submitCurrentQuestion();
    }
  });
}
