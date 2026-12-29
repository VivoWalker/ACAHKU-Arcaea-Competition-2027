(function () {
  'use strict';

  const difficultyNames = { PST: 'Past', PRS: 'Present', FTR: 'Future', BYD: 'Beyond', ETR: 'Eternal', INS: 'Inscribed' };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);

  function matchLevel(s) {
    if (!s) return '';
    const name = difficultyNames[s.difficulty] || s.difficulty;
    const rating = String(s.level).replace(/\+$/, '');
    const plus = s.plus || String(s.level).endsWith('+');
    return `<span class="match-level" data-difficulty="${esc(s.difficulty)}"><em>${esc(name)}</em><b>${esc(rating)}${plus ? '<sup>+</sup>' : ''}</b></span>`;
  }

  window.ArcaeaMatchLevel = matchLevel;
})();
