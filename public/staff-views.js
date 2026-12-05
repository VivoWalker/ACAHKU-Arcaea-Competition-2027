export const escape = (value = '') => String(value ?? '').replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

const n = (score) => score == null ? '—' : score.toLocaleString('en');
const section = (title, content) => `<section><h2>${escape(title)}</h2>${content}</section>`;
const name = (player) => player ? `#${player.number} ${player.name}` : 'Vacant';
const songLabel = (song) => song ? `${song.title} · ${song.chart}` : '—';

function options(entries, selected) {
  return entries.map(([value, label]) => `<option value="${escape(value)}"${value === selected ? ' selected' : ''}>${escape(label)}</option>`).join('');
}

function select(label, field, entries, selected, placeholder = 'Choose…') {
  return `<label>${escape(label)}<select name="${escape(field)}" required>${options([['', placeholder], ...entries], selected)}</select></label>`;
}

function form(command, label, values = {}, body = '', key = '') {
  const fields = Object.entries(values).map(([field, value]) => `<input type="hidden" name="${escape(field)}" value="${escape(value)}">`).join('');
  const identity = [command, ...Object.values(values), key].join('/');
  return `<form class="${body ? 'stack' : ''}" data-command="${escape(command)}" data-key="${escape(identity)}">${fields}${body}<button>${escape(label)}</button></form>`;
}

function table(headers, rows, label) {
  return `<div class="table-wrap"><table aria-label="${escape(label)}"><thead><tr>${headers.map((heading) => `<th scope="col">${escape(heading)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}

const songChoices = (library) => library.map((song) => [song.id, songLabel(song)]);

function programButton(scene, label, values = {}) {
  return form('cue', label, { scene, ...values });
}

export function scoreSheet(scoring) {
  if (!scoring) return '<p class="muted">Main control has not called a batch or match.</p>';
  const context = scoring.type === 'qualifier' ? { type: 'qualifier', group: scoring.group, batch: scoring.batch } :
    { type: 'match', matchId: scoring.matchId };
  return `<h3>${escape(scoring.label)}${scoring.type === 'qualifier' ? ` · Batch ${scoring.batch + 1}` : ''}</h3>
    ${scoring.songs.map((song, songIndex) => {
      if (!song) return `<p class="muted">Song ${songIndex + 1} awaits selection or reveal.</p>`;
      const rows = scoring.players.map((player) => {
        const existing = scoring.scores[player.id][songIndex];
        const values = { ...context, playerId: player.id, songIndex };
        const input = (field, label) => `<label>${label}<input type="number" name="${field}" min="0" step="1" inputmode="numeric" value="${escape(existing?.[field])}"></label>`;
        const judgements = song.notes ? `<details${existing?.calculated !== undefined ? ' open' : ''}><summary>Judgements · ${n(song.notes)} notes</summary>
          <div class="grid">${input('pure', 'PURE (including shiny)')}${input('far', 'FAR')}${input('shiny', 'Shiny PURE')}</div>
          ${existing?.calculated !== undefined ? `<p class="muted">Formula score ${n(existing.calculated)}</p>` : ''}</details>` : '';
        const identity = ['score', ...Object.values(values)].join('/');
        const fields = Object.entries(values).map(([field, value]) => `<input type="hidden" name="${field}" value="${escape(value)}">`).join('');
        return `<tr><th scope="row">${escape(name(player))}</th><td><form data-command="score" data-key="${escape(identity)}">
          ${fields}<div class="row">${input('displayed', 'Game score')}<button>Save score</button>${existing ? '<button class="secondary" name="clear" value="1" formnovalidate>Clear</button>' : ''}</div>${judgements}</form></td>
          <td class="number">${n(existing?.score)}</td></tr>`;
      });
      return `<div class="sheet"><h3>${songIndex + 1}. ${escape(songLabel(song))}</h3>${table(['Competitor', 'Score entry', 'Saved'], rows, songLabel(song))}</div>`;
    }).join('')}${scoring.players.length ? '' : '<p class="muted">No eligible competitors remain in this batch.</p>'}`;
}

function setup({ state }, pick) {
  const { library, players, qualifier } = state;
  const editor = library.map((song) => `${song.title} | ${song.chart} | ${song.notes ?? ''}${song.pool ? ' | DE' : ''}`).join('\n');
  const libraryForm = form('library', 'Save library', {}, `<label>Charts <textarea name="lines" rows="8" spellcheck="false" placeholder="Song title | FTR 10 | 1042 | DE">${escape(editor)}</textarea></label>
    <p class="muted">One chart per line in the order title, difficulty, note count and DE marker. Separate fields with |. Leave the note count blank to use the game score. Mark announced Double Elimination charts with DE.</p>`);
  if (qualifier.plan) return section('Song library', libraryForm) + section('Qualifier setup', `<p>Plan ${qualifier.plan} · ${players.length} drawn competitors</p><button type="button" data-section="qualifiers">Open qualifiers</button>`);
  const configured = [...qualifier.rounds.A.songs, ...qualifier.rounds.B.songs];
  const choices = songChoices(library);
  const set = (start, label) => `<fieldset><legend>${label}</legend><div class="stack">${Array.from({ length: 3 }, (_, i) =>
    select(`Song ${i + 1}`, `song${start + i}`, choices, pick(configured[start + i])?.id)).join('')}</div></fieldset>`;
  const configure = choices.length ? form('qualifier-setup', 'Save roster and sets', {}, `<label>Registered nicknames <textarea name="names" rows="7" required>${escape(players.map(({ name }) => name).join('\n'))}</textarea></label>
    <div class="grid">${set(0, 'Set A · First round / Group A')}${set(3, 'Set B · Revival / Group B')}</div>`) :
    '<p class="muted">Add the six designated qualifier songs to the library to set up the roster.</p>';
  const draw = players.length ? `<p>${players.length} registered · Plan ${players.length <= 20 ? 'A' : 'B'}</p>${form('draw-qualifiers', 'Draw competitor numbers')}` : '';
  return section('Song library', libraryForm) + section('Qualifier setup', configure + draw);
}

function qualifierView(view, findPlayer, pick) {
  const { state, qualifier, scoring } = view;
  if (!state.qualifier.plan) return '<p>Save the roster and draw competitor numbers in Setup.</p>';
  const renderRound = (group) => {
    const round = state.qualifier.rounds[group];
    const current = scoring?.group === group ? scoring : null;
    if (group === 'B' && state.qualifier.plan === 'A' && !state.qualifier.rounds.A.qualified) {
      return section(qualifier[group].label, '<p class="muted">Confirm the first round to assign the remaining competitors to revival batches.</p>');
    }
    const rows = qualifier[group].rows;
    const missingScores = new Set(rows.filter((row) => row.total === null).map(({ id }) => id));
    const incomplete = round.batches.findIndex((batch) => batch.some((id) => missingScores.has(id)));
    const batches = round.batches.map((batch, index) => `<tr><th scope="row">${index + 1}</th><td>${batch.map((id) => {
      const player = findPlayer(id);
      return `${escape(name(player))}${player.disqualification ? ' (DQ)' : ''}`;
    }).join(' · ')}</td><td>${round.qualified ? '' : current?.batch === index ? 'Called' : incomplete === -1 || index <= incomplete ?
      form('call-qualifier', 'Call batch', { group, batch: index }) : 'Waiting'}</td></tr>`);
    const ranking = rows.map((row) => `<tr><th scope="row">${n(row.rank)}</th><td>${escape(name(findPlayer(row.id)))}</td>
      ${[0, 1, 2].map((index) => `<td class="number">${n(round.scores[row.id]?.[index]?.score)}</td>`).join('')}<td class="number">${n(row.total)}</td></tr>`);
    const ties = qualifier[group].ties;
    const note = '<label>ACA decision <input name="reason" maxlength="500" required></label>';
    const review = ties.length ? `<p class="muted">Tied positions affecting advancement or seeding · ${ties.map((id) => escape(name(findPlayer(id)))).join(' · ')}</p>
      <label>Competitor numbers in ACA-approved order <input name="order" placeholder="5, 12" required></label>${note}` : rows.length < 4 ?
      `<p class="muted">Record the ACA decision for the vacant seed slots.</p>${note}` : '';
    const confirmed = round.qualified ? `<p><strong>Advanced</strong> · ${round.qualified.map((id) => {
      const player = findPlayer(id);
      return player?.disqualification ? `${escape(name(player))} (DQ)` : escape(name(player));
    }).join(' · ')}</p>
      ${round.confirmation.note ? `<p class="muted">ACA decision · ${escape(round.confirmation.note)}</p>` : ''}` : '';
    const confirm = !round.qualified && incomplete === -1 ? form('confirm-qualifier', 'Confirm advancement', { group }, review) : '';
    const scoringForm = current ? `<details open data-open="qualifier-scorecard-${group}"><summary>Scorecard</summary>${scoreSheet(current)}</details>` : '';
    const songs = `<p class="muted">${round.songs.map((id) => escape(songLabel(pick(id)))).join(' / ')}</p>`;
    return section(qualifier[group].label, songs + confirmed + (batches.length ? table(['Batch', 'Competitors', 'Call'], batches, 'Call order') : '') +
      scoringForm + (ranking.length ? table(['Rank', 'Competitor', 'Song 1', 'Song 2', 'Song 3', 'Total'], ranking, 'Qualifier standings') : '') + confirm);
  };
  return `<p class="muted">Plan ${state.qualifier.plan} · Batches follow the drawn order.</p>${renderRound('A')}${renderRound('B')}`;
}

export function hostView({ library, match }) {
  if (!match) return '<p class="muted">Main control has not called a bracket match.</p>';
  const { id: matchId, players, candidates, bans, picks, hostSong, hostRevealed } = match;
  const context = { matchId };
  const song = (id) => library.find((entry) => entry.id === id);
  const label = (id) => songLabel(song(id));
  const setHost = form('host-song', 'Save host song privately', context, select('Host song', 'songId', songChoices(library), hostSong));
  const reveal = hostSong && !hostRevealed && picks.every(Boolean) ? form('reveal-host', 'Reveal host song to the scorekeeper', context) : '';
  const privateSong = hostSong ? `<p><strong>Host song</strong> · ${escape(label(hostSong))} · ${hostRevealed ? 'Revealed to scoring' : 'Sealed'}</p>` : '';
  const setList = candidates.map((id) => `<li>${escape(label(id))}</li>`).join('');
  const list = setList ? `<ol>${setList}</ol>` : '';
  let selection;
  if (matchId === 'GF') {
    const configure = !picks.some(Boolean) ? form('final-candidates', 'Save eight candidates', context,
      `<div class="grid">${Array.from({ length: 8 }, (_, i) => select(`Candidate ${i + 1}`, `song${i}`, songChoices(library), candidates[i])).join('')}</div>`) : '';
    const audience = candidates.length && !hostSong ? form('audience-picks', 'Save both audience picks', context,
      `<div class="grid">${[0, 1].map((i) => select(`Audience song ${i + 1}`, `song${i}`, songChoices(candidates.map(song)), picks[i])).join('')}
        ${select('Audience decision', 'method', [['vote', 'Vote'], ['mc', 'MC decision']], match.audienceMethod)}</div>`) : '';
    selection = configure + (picks.some(Boolean) ? list : '') + audience + (picks.every(Boolean) && !hostRevealed ? setHost : '');
  } else if (!candidates.length) {
    selection = setHost + (hostSong ? form('draw-candidates', 'Draw eight songs', context) : '');
  } else {
    const eligible = candidates.filter((id) => !bans.some((ban) => ban && song(ban).title.normalize('NFKC').toLowerCase() ===
      song(id).title.normalize('NFKC').toLowerCase()) && !picks.includes(id));
    const choices = [['pass', 'Pass'], ...songChoices(library.filter((entry) => entry.pool || candidates.includes(entry.id) || bans.includes(entry.id)))];
    const rows = players.map((player, side) => {
      const decision = bans[side] === null ? 'Awaiting decision' : bans[side] === '' ? 'Pass' : label(bans[side]);
      const ban = picks.some(Boolean) ? escape(decision) : form('ban', 'Save ban decision', { ...context, side },
        select(`Ban for ${name(player)}`, 'songId', choices, bans[side] === '' ? 'pass' : bans[side]));
      const pick = picks[side] ? escape(label(picks[side])) : bans.every((entry) => entry !== null) ? form('pick', 'Save pick', { ...context, side },
        select(`Pick for ${name(player)}`, 'songId', songChoices(eligible.map(song)))) : 'Awaiting bans';
      return `<tr><th scope="row">${escape(name(player))}</th><td>${ban}</td><td>${pick}</td></tr>`;
    });
    selection = list + `<div class="song-selection">${table(['Competitor', 'Ban or pass', 'Pick'], rows, 'Song selections')}</div>`;
  }
  const playList = picks.every(Boolean) ? `<p><strong>Play order</strong> · ${picks.map((id) => escape(label(id))).join(' / ')} / ${hostRevealed ? escape(label(hostSong)) : 'Host song sealed'}</p>` : '';
  return `<h3>${escape(match.label)} · ${escape(matchId)}</h3><p>${players.map((player) => escape(name(player))).join(' vs ')}</p>${privateSong}${selection}${playList}${reveal}`;
}

function bracketView(view, findPlayer) {
  const { state, vacancies, scoring, podium } = view;
  if (!state.bracket) {
    const ready = state.qualifier.rounds.A.qualified && state.qualifier.rounds.B.qualified;
    return ready ? section('Seeded double elimination', form('seed', 'Seed the eight slots')) : '<p>Confirm both qualifier rounds or groups before seeding.</p>';
  }
  const { bracket } = state;
  const current = scoring?.type === 'match' ? bracket.matches[scoring.matchId] : null;
  const results = (result) => {
    if (!result) return '—';
    if (!result.winnerId) return 'Vacant';
    const kind = { bye: ' · Bye', forfeit: ' · Walkover', decision: ' · ACA decision' };
    return escape(name(findPlayer(result.winnerId)) + (kind[result.kind] ?? '')) +
      (result.totals ? `<p class="muted">${result.totals.map(n).join(' – ')}</p>` : '') +
      (result.note ? `<p class="muted">${escape(result.note)}</p>` : '');
  };
  const rows = Object.values(bracket.matches).map((match) => `<tr><th scope="row">${escape(match.id)}<p class="muted">${escape(match.label)}</p></th>
    <td>${match.players ? match.players.map((id) => escape(name(findPlayer(id)))).join(' vs ') : 'Pending'}</td><td>${results(match.result)}</td>
    <td>${match.players && !match.result ? current?.id === match.id ? 'Called' : match.players.every((id) => id && !findPlayer(id).disqualification) ?
      form('call-match', 'Call match', { matchId: match.id }) : 'Awaiting attendance' : ''}</td></tr>`);
  const next = vacancies.map(({ id, label, entrants }) => `<div><h3>${escape(label)}</h3>
    <p>${entrants.map((entrant) => escape(name(findPlayer(entrant)))).join(' · ')}</p>${form('draw-vacancy', 'Draw byes', { fieldId: id })}</div>`).join('');
  const drawn = Object.entries(bracket.draws).map(([id, draw]) => `<p>${escape(id)} · Byes drawn for ${draw.byes.map((entrant) => escape(name(findPlayer(entrant)))).join(' · ')}</p>`).join('');
  let work = '';
  if (current) {
    const players = current.players.map(findPlayer);
    const totals = current.players.map((id) => {
      const scores = current.scores[id];
      return scores?.every(Boolean) ? scores.reduce((sum, record) => sum + record.score, 0) : null;
    });
    const review = totals.every((total) => total !== null) ? `<p><strong>Totals</strong> · ${players.map((player, i) => `${escape(name(player))} ${n(totals[i])}`).join(' / ')}</p>${form('confirm-match',
      'Confirm match result', { matchId: current.id }, totals[0] === totals[1] ? `<p class="muted">The total is tied. Record the ACA decision.</p>
      ${select('Advancing competitor', 'winnerId', players.map((player) => [player.id, name(player)]))}
      <label>ACA decision <input name="reason" maxlength="500" required></label>` : '')}` : '';
    work = section('Called match', hostView({ library: state.library, match: { ...current, players } }) +
      `<details data-open="bracket-scorecard-${current.id}"><summary>Scorecard</summary>${scoreSheet(scoring)}</details>${review}`);
  }
  const standings = podium ? section('Final standings', `<ol>${podium.map((id) => `<li>${escape(name(findPlayer(id)))}</li>`).join('')}</ol>`) : '';
  const seeds = `<details data-open="seeds"><summary>Qualifier seeds</summary><ol>${bracket.seeds.map((id) => `<li>${escape(name(findPlayer(id)))}</li>`).join('')}</ol></details>`;
  return work + (next || drawn ? section('Vacancy draws', next + drawn) : '') +
    section('Seeded double elimination', seeds + table(['Match', 'Competitors', 'Winner', 'Call'], rows, 'Double elimination bracket')) + standings;
}

function broadcast({ state, scoring, qualifier, podium }) {
  const live = `<p><strong>On air</strong> · ${escape(state.live.title ?? 'Standby')}</p>${programButton('standby', 'Cue standby')}`;
  const called = scoring ? `<h3>${escape(scoring.label)}</h3><div class="row">${scoring.songs.map((song, songIndex) => song ? programButton(scoring.type,
    `Cue ${song.title}`, scoring.type === 'qualifier' ? { group: scoring.group, batch: scoring.batch, songIndex } : { matchId: scoring.matchId, songIndex }) : '').join('')}</div>` : '';
  const candidates = scoring?.matchId && state.bracket.matches[scoring.matchId].candidates.length ? programButton('selection', 'Cue song selection', { matchId: scoring.matchId }) : '';
  const qualResults = ['A', 'B'].filter((group) => state.qualifier.rounds[group].qualified).map((group) =>
    programButton('qualifier-results', `Cue ${qualifier[group].label} results`, { group })).join('');
  const bracket = state.bracket ? programButton('bracket', 'Cue bracket') : '';
  const completed = Object.values(state.bracket?.matches ?? {}).filter((match) => match.result);
  const matchResults = completed.length ? form('cue', 'Cue match result', { scene: 'match-result' },
    select('Completed match', 'matchId', completed.map(({ id, label }) => [id, `${id} · ${label}`]))) : '';
  return section('Program', live + called + candidates + qualResults + bracket + matchResults + (podium ? programButton('podium', 'Cue podium') : ''));
}

function arbiter({ state, scoring }, findPlayer) {
  const waits = Object.entries(state.waits).map(([playerId, until]) => `<tr><th scope="row">${escape(name(findPlayer(playerId)))}</th>
    <td class="number" data-deadline="${until}"></td><td>${form('mark-present', 'Mark present', { playerId })}</td></tr>`);
  const called = scoring?.players.filter(({ id }) => !state.waits[id]) ?? [];
  const waiting = waits.length ? table(['Competitor', 'Time remaining', 'Arrival'], waits, 'Absence waits') : '';
  const start = called.length ? form('start-wait', 'Start ten-minute wait', {}, select('Absent competitor in the called batch or match', 'playerId',
    called.map((player) => [player.id, name(player)]))) : '<p class="muted">Call a batch or match to start an absence wait.</p>';
  const eligible = state.players.filter((player) => player.number && !player.disqualification);
  const manual = eligible.length && !state.bracket?.matches.GF.result ? form('disqualify', 'Record disqualification', {},
    select('Competitor', 'playerId', eligible.map((player) => [player.id, name(player)])) + '<label>Ruling and reason <input name="reason" maxlength="500" required></label>') : '';
  const removed = state.players.filter((player) => player.disqualification).map((player) =>
    `<tr><th scope="row">${escape(name(player))}</th><td>${escape(player.disqualification.reason)}</td></tr>`);
  const log = removed.length ? table(['Competitor', 'Reason'], removed, 'Disqualifications') : '';
  return section('Absence waits', waiting + start) + (manual || log ? section('Disqualifications', manual + log) : '') +
    section('State backup', '<button type="button" data-export>Export private backup</button>');
}

export const controlSections = { setup: 'Setup', qualifiers: 'Qualifiers', bracket: 'Bracket', broadcast: 'Broadcast', arbiter: 'Arbiter' };

export function controlView(view, tab) {
  const players = new Map(view.state.players.map((player) => [player.id, player]));
  const songs = new Map(view.state.library.map((song) => [song.id, song]));
  const findPlayer = (id) => players.get(id);
  const pick = (id) => songs.get(id);
  switch (tab) {
    case 'setup': return setup(view, pick);
    case 'qualifiers': return qualifierView(view, findPlayer, pick);
    case 'bracket': return bracketView(view, findPlayer);
    case 'broadcast': return broadcast(view);
    case 'arbiter': return arbiter(view, findPlayer);
  }
}
