// The single mutable object shared by all modules.
export const state = {
  modules: [],                 // loaded question modules (see data/loader.js)
  selectedModuleIds: new Set(),
  activeQuestions: [],         // the run currently in progress
  currentIndex: 0,
  instantFeedback: true,
  userAnswers: {},             // { [questionId]: { answer, isCorrect, submitted } }
  pendingMatches: {},          // matching question: { leftIndex: rightIndex } before submit
  selectedLeftIdx: null,
  selectedRightIdx: null,
  shuffledRightMaps: {},       // matching question: shuffled right-hand order per question id
  showAllInReview: false
};

export function setModules(modules) {
  state.modules = modules;
  state.selectedModuleIds = new Set(modules.map((m) => m.id));
}

/** Questions of every module ticked on the start screen. */
export function getPool() {
  return state.modules.filter((m) => state.selectedModuleIds.has(m.id)).flatMap((m) => m.questions);
}

export function getMissedQuestions() {
  return state.activeQuestions.filter((q) => !state.userAnswers[q.id]?.isCorrect);
}

/** Begin a fresh run over the given questions. */
export function resetRun(questions) {
  state.activeQuestions = [...questions];
  state.currentIndex = 0;
  state.userAnswers = {};
  state.pendingMatches = {};
  state.selectedLeftIdx = null;
  state.selectedRightIdx = null;
  state.shuffledRightMaps = {};
  state.showAllInReview = false;
}
