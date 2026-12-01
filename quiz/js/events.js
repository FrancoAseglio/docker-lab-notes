import { state, getPool, getMissedQuestions } from './state.js';
import { els } from './dom.js';
import { startQuiz, renderCurrentQuestion, submitCurrentQuestion, goPrevious, goNext } from './screens/quiz.js';
import { setAllModules, showStartScreen } from './screens/start.js';
import { toggleReviewFilter } from './screens/results.js';
import { toggleInstantFeedback } from './screens/header.js';
import { initKeyboard } from './keyboard.js';

/** Connects every button to its handler. Called once at startup. */
export function bindEvents() {
  els.startQuizBtn.addEventListener('click', () => startQuiz(getPool()));
  els.selectAllBtn.addEventListener('click', () => setAllModules(true));
  els.selectNoneBtn.addEventListener('click', () => setAllModules(false));

  els.instantFeedbackBtn.addEventListener('click', () => {
    toggleInstantFeedback();
    // refresh the open question so colours/buttons match the new mode
    if (!els.quizScreen.classList.contains('hidden')) renderCurrentQuestion();
  });

  els.hintToggleBtn.addEventListener('click', () => els.hintBanner.classList.toggle('hidden'));
  els.prevBtn.addEventListener('click', goPrevious);
  els.checkAnswerBtn.addEventListener('click', submitCurrentQuestion);
  els.nextBtn.addEventListener('click', goNext);

  els.retakeAllBtn.addEventListener('click', () => startQuiz(getPool()));
  els.retryMissedBtn.addEventListener('click', () => startQuiz(getMissedQuestions()));
  els.menuBtn.addEventListener('click', showStartScreen);
  els.toggleReviewFilterBtn.addEventListener('click', toggleReviewFilter);

  initKeyboard();
}
