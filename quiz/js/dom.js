// One place for every element the scripts touch. Modules run after the HTML is parsed.
const $ = (id) => document.getElementById(id);

export const els = {
  // header
  repoBadge: $('repoBadge'),
  instantFeedbackBtn: $('instantFeedbackBtn'),
  feedbackDot: $('feedbackDot'),
  feedbackLabel: $('feedbackLabel'),
  headerScoreBadge: $('headerScoreBadge'),
  liveScoreText: $('liveScoreText'),

  // screens
  startScreen: $('startScreen'),
  quizScreen: $('quizScreen'),
  resultsScreen: $('resultsScreen'),

  // start screen
  syllabusTitle: $('syllabusTitle'),
  moduleList: $('moduleList'),
  selectAllBtn: $('selectAllBtn'),
  selectNoneBtn: $('selectNoneBtn'),
  problemsBanner: $('problemsBanner'),
  problemsList: $('problemsList'),
  loadError: $('loadError'),
  startQuizBtn: $('startQuizBtn'),
  startQuizBtnLabel: $('startQuizBtnLabel'),

  // question screen
  questionCounter: $('questionCounter'),
  questionDifficulty: $('questionDifficulty'),
  questionCategory: $('questionCategory'),
  questionTypeBadge: $('questionTypeBadge'),
  progressBar: $('progressBar'),
  questionCard: $('questionCard'),
  terminalTabTitle: $('terminalTabTitle'),
  hintToggleBtn: $('hintToggleBtn'),
  questionPrompt: $('questionPrompt'),
  codeContextBlock: $('codeContextBlock'),
  codeContextContent: $('codeContextContent'),
  hintBanner: $('hintBanner'),
  hintText: $('hintText'),
  answerContainer: $('answerContainer'),
  feedbackBox: $('feedbackBox'),
  feedbackIcon: $('feedbackIcon'),
  feedbackTitle: $('feedbackTitle'),
  feedbackExplanation: $('feedbackExplanation'),
  correctAnswerReveal: $('correctAnswerReveal'),
  prevBtn: $('prevBtn'),
  checkAnswerBtn: $('checkAnswerBtn'),
  nextBtn: $('nextBtn'),
  nextBtnText: $('nextBtnText'),

  // results screen
  rankBadge: $('rankBadge'),
  resultSummaryText: $('resultSummaryText'),
  finalPercent: $('finalPercent'),
  finalFraction: $('finalFraction'),
  categoryBreakdownGrid: $('categoryBreakdownGrid'),
  retakeAllBtn: $('retakeAllBtn'),
  menuBtn: $('menuBtn'),
  retryMissedBtn: $('retryMissedBtn'),
  missedCountBadge: $('missedCountBadge'),
  reviewSectionTitle: $('reviewSectionTitle'),
  toggleReviewFilterBtn: $('toggleReviewFilterBtn'),
  reviewList: $('reviewList')
};
