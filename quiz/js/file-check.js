// Classic (non-module) script on purpose: browsers refuse to run ES modules from file://,
// so this is the only code that can still explain what's wrong in that case.
(function () {
  if (location.protocol !== 'file:') return;
  var box = document.getElementById('loadError');
  box.classList.remove('hidden');
  box.innerHTML =
    '<strong>Open this page through a local server.</strong>' +
    'Browsers block JavaScript modules and <code>fetch()</code> on pages opened straight from disk (<code>file://</code>). ' +
    'Run <code>python3 -m http.server</code> inside this folder, then open <code>http://localhost:8000</code>. ' +
    '(VS Code Live Server and GitHub Pages work too.)';
  document.getElementById('repoBadge').textContent = 'no data';
  document.getElementById('startQuizBtn').disabled = true;
  document.getElementById('startQuizBtnLabel').textContent = 'Questions unavailable';
})();
