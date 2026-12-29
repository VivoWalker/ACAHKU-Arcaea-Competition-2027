// Run with node --test test/rehearse-competition.js. Always uses fresh, isolated data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { createTournamentStore } from '../lib/store.js';
import { applyAction, buildOperatorState, buildPublicState } from '../lib/tournament-engine.js';
import { createPoller } from '../lib/vote-poller.js';
import { RulesBriefingData } from '../lib/load-umd.js';
import { finishPV } from './media-clock.js';

const step = vm.runInNewContext(readFileSync(new URL('../public/control/workflow.js', import.meta.url), 'utf8')
  + '\nproductionStep', { RulesBriefingData });

for (const count of [12, 24]) test('Check-in through podium, ' + count + ' players', async t => {
  const dataDir = mkdtempSync(join(tmpdir(), 'arc-full-rehearsal-'));
  t.after(() => rmSync(dataDir, { recursive: true, force: true }));
  const store = createTournamentStore({dataDir});
  const state = store.getState;
  const operator = () => buildOperatorState(state());
  const match = () => state().tournament.matches.find(m => m.id === state().tournament.currentMatchId);
  let now = Date.now();
  let scores = 0;
  const act = (type, payload = {}) => {
    now += 60000;
    store.mutate(s => applyAction(s, {type, payload:{ ...payload, expectedRevision:s.revision }}, {now}));
  };
  function advance(scene) {
    const action = step(operator());
    assert.equal(action.scene, scene, state().scene + ' → ' + action.label);
    act('take-cue', action);
    assert.equal(state().scene, scene);
  }

  act('replace-roster', {names:Array.from({length:count}, (_,i) => 'Entrant ' + (i+1))});
  act('draw-qualifier-order', {useNumbers:true});
  const plan = count === 12 ? 'plan-a' : 'plan-b';
  assert.equal(operator().derived.plan, plan);
  act('take-cue', {scene:'rules-briefing', restartBriefing:true});
  for (let i=0; state().broadcast.briefing.stepId !== 'F9'; i++) {
    assert.ok(i < 60);
    const fromStepId = state().broadcast.briefing.stepId;
    const action = step(operator()).briefingMissingPlan ? 'confirm-plan' : 'next';
    act('briefing-action', {action, fromStepId, plan});
  }
  advance('qualifier-waiting');
  for (const round of plan === 'plan-a' ? ['stage1','revival'] : ['groupA','groupB']) {
    const groups = operator().derived.linkPlayGroups;
    assert.equal(operator().derived.activeRound, round);
    for (const group of groups) {
      if (group.groupIndex) advance('qualifier-waiting');
      assert.equal(state().qualifier.currentGroupIndex, group.groupIndex);
      for (let slot=0; slot<3; slot++) {
        if (slot) advance('qualifier-waiting');
        assert.equal(state().qualifier.currentSongSlot, slot);
        advance('qualifier-match');
        advance('qualifier-processing');
        for (const player of group.players) {
          // Ten competitors share third place in Stage 1. Two spots remain.
          const position = round === 'stage1' ? Math.min(3, player.checkInNo) : player.checkInNo;
          act('record-qualifier-score', {playerId:player.id, round, slot, score:9900000-position*1000-slot});
          scores++;
        }
        advance('qualifier-result');
        if (!slot && !group.groupIndex) {
          act('take-cue', {scene:'intermission'});
          advance('qualifier-result');
          assert.equal(state().qualifier.currentSongSlot, 0);
        }
      }
      advance('qualifier-standings');
    }
    t.diagnostic(round + ': ' + groups.length + ' batches, ' + scores + ' scores so far');
    if (round === 'stage1') {
      assert.ok(step(operator()).addTie);
      const playerIds = operator().derived.qualifierRankings.stage1.tiedPlayerIds;
      assert.equal(playerIds.length, 10);
      act('add-qualifier-tiebreak',{round, playerIds, auto:true});
      advance('qualifier-tiebreak-announcement');
      const tie = operator().derived.tie;
      for (const [i, group] of tie.groups.entries()) {
        advance('qualifier-waiting');
        assert.equal(operator().derived.tie.index,i);
        if (i === 1) {
          act('take-cue',{scene:'intermission'});
          advance('qualifier-waiting');
          assert.equal(operator().derived.tie.index,i);
        }
        advance('qualifier-match');
        advance('qualifier-processing');
        const entries = group.map(id => [id, 9600000 + playerIds.indexOf(id)*1000]);
        act('record-qualifier-tiebreak-score',{tiebreakId:tie.id,scores:Object.fromEntries(entries)});
        scores += entries.length;
      }
      assert.ok(step(operator()).confirmTie);
      act('record-qualifier-tiebreak-score',{tiebreakId:tie.id,confirmed:true});
      advance('qualifier-result');
      advance('qualifier-standings');
      act('confirm-qualifier-stage1');
      const winners = playerIds.slice(-2).reverse();
      assert.deepEqual(state().qualifier.stage1Qualified.slice(2),winners);
      const revival = operator().derived.qualifierRankings.revival.rows;
      assert.equal(revival.length,8);
      assert.ok(revival.every(row=>!state().qualifier.stage1Qualified.includes(row.playerId)));
      t.diagnostic('10-player cutoff in ' + tie.groups.length + ' batches, two qualifiers, eight in Revival');
    }
    if (round === 'stage1' || round === 'groupA') advance('qualifier-waiting');
  }
  act('lock-qualifier-top8');
  assert.equal(state().qualifier.seededTop8.length, 8);
  advance('intermission');
  advance('bracket');
  const voting = createPoller(store, () => {}, {
    simulation:true, fixed:false, now:()=>now, stableMs:2500, verifyMs:30000,
  });
  t.after(() => voting.close());
  const vote = (type, data = {}) => voting.action('control', 'vote-' + type, {
    expectedRevision:state().revision, roundId:state().vote?.roundId, ...data,
  });
  for (const {id} of RulesBriefingData.DE_FIXTURE.matches) {
    act('select-match',{matchId:id,songSlot:0});
    assert.ok(match().players.every(Boolean),id);
    if (id === 'GF') {
      if (plan === 'plan-a') {
        await vote('manual-count');
        assert.equal(state().scene,'song-vote');
        assert.deepEqual(match().songs,[null,null,null]);
        const [audiencePick1,audiencePick2] = match().songSelection.drawnPool;
        act('ban-pick-action',{audiencePick1,audiencePick2,audienceMethod:'mc'});
        assert.deepEqual(match().songs,[audiencePick1,audiencePick2,null]);
      } else {
        act('take-cue',{scene:'grand-final-announcement',matchId:id,songSlot:0});
        act('draw-match-pool',{seed:id});
        const pool = match().songSelection.drawnPool;
        await vote('configure',{mode:'simulation',seconds:120,mapping:pool.map(chartId=>({chartId,option:chartId}))});
        await vote('open');
        act('take-cue',{scene:'song-vote'});
        const roundId = state().vote.roundId;
        for (const choices of [[pool[0],pool[2]], [pool[0]], [pool[2]]])
          assert.ok(voting.submit({roundId,choices}));
        await voting.tick();
        now += 1000;
        await vote('close');
        await voting.tick();
        assert.equal(state().vote.phase,'Verifying');
        now += 2500;
        await voting.tick();
        assert.equal(state().vote.phase,'Ready');
        const picks = [pool[2],pool[0]];
        const version = state().vote.version;
        await vote('rule',{picks,version});
        assert.deepEqual(match().songs,[null,null,null]);
        await vote('confirm',{version});
        assert.deepEqual(match().songs,[...picks,null]);
      }
      t.diagnostic('Grand Final selection: ' + match().songSelection.audienceMethod);
      assert.ok(operator().derived.finalHostOptions.includes('reserve-1'));
      act('ban-pick-action',{hostPick:'reserve-1'});
    } else {
      advance('match-call');
      advance('song-selection');
      act('draw-match-pool',{seed:id});
      const [p1Ban,p1Pick,p2Pick] = match().songSelection.drawnPool;
      for (const choice of [{p1Ban},{p2Ban:null},{p1Pick},{p2Pick}]) act('ban-pick-action',choice);
      assert.equal(step(operator()).startHostChoice,id);
      act('ban-pick-action',{revealHostPick:true});
      const finished = await finishPV(state());
      store.mutate(() => finished);
      assert.equal(match().songSelection.hostRevealed,true);
    }
    for (let slot=0; slot<3; slot++) {
      if (id === 'GF') {
        assert.equal(buildPublicState(state()).tournament.matches.find(m=>m.id===id).songs[2],null);
        if (slot === 2) {
          advance('grand-final-totals');
          advance('grand-final-announcement');
          act('ban-pick-action',{revealHostPick:true});
          assert.equal(match().songSelection.hostRevealed,true);
        }
      }
      advance('double-elimination-waiting');
      assert.equal(state().tournament.currentSongSlot,slot);
      if (id !== 'GF') assert.equal(state().broadcast.readyPreview.slot,slot);
      advance('double-elimination-match');
      advance('double-elimination-processing');
      for (const playerIndex of [0,1]) {
        act('record-match-score',{matchId:id,slot,playerIndex,manualScore:true,score:9900000-10000*playerIndex-slot});
        scores++;
      }
      advance('song-result');
    }
    advance('result');
    act('complete-match',{matchId:id});
    assert.equal(match().status,'completed');
    if (id !== 'GF') advance('bracket');
  }
  advance('final-standings');
  const podium = operator().derived.finalStandings.slice(0,3);
  assert.equal(new Set(podium.map(x=>x.playerId)).size,3);
  assert.equal(podium[0].playerId,match().winnerId);
  assert.equal(podium[1].playerId,match().loserId);
  assert.equal(podium[2].playerId,state().tournament.matches.find(m=>m.id==='L-F').loserId);
  assert.equal(state().tournament.matches.filter(m=>m.status==='completed').length,14);
  assert.equal(scores,(plan==='plan-a'?70:72)+84);
  const restored = createTournamentStore({dataDir}).getState();
  assert.equal(restored.scene,'final-standings');
  assert.deepEqual(buildPublicState(restored).derived.finalStandings,operator().derived.finalStandings);
  t.diagnostic('14 matches, ' + scores + ' scores, podium restored at revision ' + restored.revision);
});
