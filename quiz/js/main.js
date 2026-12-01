// Entry point: load the question JSON, draw the start screen, wire up the buttons.
import { setModules } from './state.js';
import { loadQuizData } from './data/loader.js';
import { renderStartScreen, showLoadError } from './screens/start.js';
import { bindEvents } from './events.js';

async function main() {
  bindEvents();
  try {
    const { modules, problems } = await loadQuizData();
    setModules(modules);
    renderStartScreen(problems);
  } catch (error) {
    showLoadError(error);
  }
}

main();
