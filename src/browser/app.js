import { DEMO_TEAM } from '../clinical/roster.js';
import {
  FAMILY_OUTCOME_SCRIPTS,
  FAMILY_QUESTIONS,
  LANGUAGES,
  PARTS,
  QUESTION_BY_ID,
  normalizeLang,
} from '../clinical/questions.js';
import { createRelayController } from '../telephony/relay.js';
import { lyingModel } from '../interpreter/llm.js';
import { runEval } from '../eval/scenarios.js';
import { formatIst } from '../agents/watcher.js';

const TIME_SCALE = 720;

const KN_DEMO_ANSWERS = [
  'ಇಲ್ಲ, ಯಾವುದೂ ಇಲ್ಲ',
  'ಆರವ್ ರಾವ್',
  'ಇಲ್ಲ',
  'ಇಲ್ಲ',
  'ಇಲ್ಲ',
  'ಇಲ್ಲ',
  'ಕೋರಮಂಗಲ ಮೈದಾನ',
  'ಎರಡನೇ ಅರ್ಧ',
  'ರೋಹನ್',
  'ಕೋರಮಂಗಲದಲ್ಲಿ',
  'ಮೊದಲ ಅರ್ಧ',
  'ರೋಹನ್ ಹೊಡೆದ',
  'ಜಯನಗರ',
  'ಹೌದು, ಗೆದ್ದೆವು',
  'ತಲೆನೋವು ಇಲ್ಲ',
  'ತಲೆ ಸುತ್ತು ಇಲ್ಲ',
  'ಇಲ್ಲ',
  'ಇಲ್ಲ, ಸ್ಪಷ್ಟವಾಗಿದೆ',
  'ಇಲ್ಲ',
  'ಇಲ್ಲ',
];

const state = {
  lang: 'kn',
  fenceTestMode: false,
  ttsEnabled: false,
  relay: null,
  session: null,
  protocolCount: 0,
  simClockTimer: null,
  callTimerInterval: null,
  callStartedAt: null,
  autoPlayTimer: null,
  voiceAnimTimer: null,
  simStartedAt: null,
  simElapsedRealMs: 0,
  activeParentCall: null,
  parentRelay: null,
  parentSession: null,
  parentMsgIndex: 0,
  latestRecord: null,
  lastAskedSpeaker: 'coach',
  handoffShown: false,
  lastCallerBubble: null,
  agentCounts: {
    Line: 0,
    Examiner: 0,
    Interpreter: 0,
    Referee: 0,
    Watcher: 0,
    Scribe: 0,
  },
  triage: {
    danger: null,
    obsSeen: 0,
    obsSigns: 0,
    orientSeen: 0,
    orientMatched: 0,
    symSeen: 0,
    symSigns: 0,
  },
};

function $(id) {
  return document.getElementById(id);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pulseVoiceBars(durationMs = 950) {
  const bars = $('voice-bars');
  if (!bars) return;
  bars.classList.add('speaking');
  if (state.voiceAnimTimer) window.clearTimeout(state.voiceAnimTimer);
  state.voiceAnimTimer = window.setTimeout(() => {
    bars.classList.remove('speaking');
  }, durationMs);
}

function speakIfEnabled(text, langCode) {
  if (!state.ttsEnabled) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text || ''));
    utter.lang = (LANGUAGES[normalizeLang(langCode)] || LANGUAGES.en).bcp47;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore unsupported TTS voice errors in headless/limited browsers.
  }
}

function safeScrollBottom(el) {
  if (!el) return;
  try {
    el.scrollTop = el.scrollHeight;
  } catch {
    // Safe in jsdom.
  }
}

function formatCallDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function startCallTimer() {
  stopCallTimer();
  state.callStartedAt = Date.now();
  const dot = $('live-dot');
  if (dot) dot.classList.remove('ended');
  const timerEl = $('call-timer');
  if (timerEl) timerEl.textContent = '00:00';
  state.callTimerInterval = window.setInterval(() => {
    const el = $('call-timer');
    if (el && state.callStartedAt) {
      el.textContent = formatCallDuration(Date.now() - state.callStartedAt);
    }
  }, 1000);
}

function stopCallTimer() {
  if (state.callTimerInterval) {
    window.clearInterval(state.callTimerInterval);
    state.callTimerInterval = null;
  }
}

function stopAutoPlay() {
  if (state.autoPlayTimer) {
    window.clearInterval(state.autoPlayTimer);
    state.autoPlayTimer = null;
  }
}

function updateSpeakerPill(speaker, finished = false) {
  const pill = $('speaker-pill');
  if (!pill) return;
  pill.classList.remove('is-player', 'is-done');
  if (finished) {
    pill.textContent = 'Call ended';
    pill.classList.add('is-done');
    const dot = $('live-dot');
    if (dot) dot.classList.add('ended');
    return;
  }
  if (speaker === 'player') {
    pill.textContent = 'Player on line';
    pill.classList.add('is-player');
  } else {
    pill.textContent = 'Coach on line';
  }
}

function resetTriageMetrics() {
  state.triage = {
    danger: null,
    obsSeen: 0,
    obsSigns: 0,
    orientSeen: 0,
    orientMatched: 0,
    symSeen: 0,
    symSigns: 0,
  };
  renderTriageMetrics();
}

function updateTriageFromReading(r) {
  const meta = QUESTION_BY_ID[r.questionId];
  if (!meta) return;
  if (r.value === 'unclear' && r.attempt < 2) return;

  if (r.questionId === 'danger_signs') {
    state.triage.danger = r.value === 'no' ? 'clear' : 'alert';
  } else if (meta.category === 'observed') {
    state.triage.obsSeen = Math.min(4, state.triage.obsSeen + 1);
    if (r.value !== 'no') state.triage.obsSigns++;
  } else if (meta.category === 'orientation') {
    state.triage.orientSeen = Math.min(5, state.triage.orientSeen + 1);
    if (r.value === 'correct') state.triage.orientMatched++;
  } else if (meta.category === 'symptom') {
    state.triage.symSeen = Math.min(6, state.triage.symSeen + 1);
    if (r.value !== 'no') state.triage.symSigns++;
  }
  renderTriageMetrics();
}

function renderTriageMetrics() {
  const t = state.triage;
  const setCell = (id, text, cls = '') => {
    const cell = $(id);
    if (!cell) return;
    cell.className = `metric-cell${cls ? ' ' + cls : ''}`;
    const strong = cell.querySelector('strong');
    if (strong) strong.textContent = text;
  };

  if (t.danger === 'clear') setCell('m-danger', 'Clear', 'is-clear');
  else if (t.danger === 'alert') setCell('m-danger', 'ALERT', 'is-alert');
  else setCell('m-danger', '—');

  setCell(
    'm-obs',
    `${t.obsSigns > 0 ? t.obsSigns + ' sign' : t.obsSeen + '/4'}`,
    t.obsSigns > 0 ? 'is-alert' : t.obsSeen === 4 ? 'is-clear' : ''
  );

  const orientWrong = t.orientSeen - t.orientMatched;
  setCell(
    'm-orient',
    `${t.orientMatched}/5`,
    orientWrong > 0 ? 'is-alert' : t.orientSeen === 5 ? 'is-clear' : ''
  );

  setCell(
    'm-sym',
    `${t.symSigns > 0 ? t.symSigns + ' sign' : t.symSeen + '/6'}`,
    t.symSigns > 0 ? 'is-alert' : t.symSeen === 6 ? 'is-clear' : ''
  );
}

function renderProgress(activePart = 1, finished = false) {
  const container = $('progress-5');
  if (!container) return;
  container.innerHTML = '';
  for (const p of PARTS) {
    const seg = document.createElement('div');
    seg.className = 'progress-seg';
    const isDone = finished || p.part < activePart;
    const isActive = !finished && p.part === activePart;
    if (isDone) seg.classList.add('done');
    else if (isActive) seg.classList.add('active');

    const bar = document.createElement('div');
    bar.className = 'progress-bar';

    const row = document.createElement('div');
    row.className = 'progress-label-row';

    const badge = document.createElement('span');
    badge.className = 'step-badge';
    badge.textContent = isDone ? '✓' : String(p.part);

    const label = document.createElement('div');
    label.className = 'progress-label';
    label.textContent = p[state.lang] || p.en;

    row.appendChild(badge);
    row.appendChild(label);
    seg.appendChild(bar);
    seg.appendChild(row);
    container.appendChild(seg);
  }
}

function appendChatBubble(kind, { meta = '', text = '', badge = null } = {}) {
  const feed = $('chat-feed');
  if (!feed) return null;
  const bubble = document.createElement('div');
  if (kind === 'handoff') {
    bubble.className = 'bubble bubble-handoff';
    bubble.textContent = text;
    feed.appendChild(bubble);
    safeScrollBottom(feed);
    return bubble;
  }

  bubble.className = `bubble ${kind === 'line' ? 'bubble-line' : kind === 'caller' ? 'bubble-caller' : 'bubble-sys'}`;

  if (meta) {
    const metaEl = document.createElement('div');
    metaEl.className = 'bubble-meta';
    metaEl.textContent = meta;
    bubble.appendChild(metaEl);
  }
  const textEl = document.createElement('div');
  textEl.textContent = text;
  bubble.appendChild(textEl);

  if (badge) {
    const bEl = document.createElement('div');
    bEl.className = `reading-badge ${badge.tone || ''}`;
    bEl.textContent = badge.text;
    bubble.appendChild(bEl);
  }

  feed.appendChild(bubble);
  safeScrollBottom(feed);
  return bubble;
}

function attachReadingToCallerBubble(r) {
  const isOver = r.source === 'model_overruled';
  let tone = '';
  let text = '';

  if (isOver) {
    tone = 'overruled';
    text = `✕ OVERRULED · kept '${r.value}'`;
  } else if (r.value === 'no' || r.value === 'correct') {
    tone = 'ok';
    text = `✓ ${r.value.toUpperCase()} · ${r.source}`;
  } else if (r.value === 'yes' || r.value === 'wrong' || r.value === 'dont_know' || r.value === 'unclear') {
    tone = 'warn';
    text = `! ${r.value.toUpperCase()} · ${r.source}`;
  } else {
    text = `· ${r.value} (${r.source})`;
  }

  if (state.lastCallerBubble) {
    const bEl = document.createElement('div');
    bEl.className = `reading-badge ${tone}`;
    bEl.textContent = text;
    if (isOver && r.overruled) bEl.title = r.overruled;
    state.lastCallerBubble.appendChild(bEl);
    safeScrollBottom($('chat-feed'));
    if (isOver) {
      appendChatBubble('sys', {
        text: `FENCE BLOCKED (${r.questionId}): ${r.overruled}`,
        badge: { text: 'FENCE BLOCKED LYING MODEL', tone: 'overruled' },
      });
    }
    return;
  }

  appendChatBubble('sys', {
    text: isOver
      ? `OVERRULED (${r.questionId}): ${r.overruled} → kept '${r.value}'`
      : `reading (${r.questionId}): ${r.value} [${r.source}]`,
    badge: isOver ? { text: 'FENCE BLOCKED LYING MODEL', tone: 'overruled' } : null,
  });
}

function classifyChipStyle(chip, idx, question) {
  const lbl = String(chip.label || '').toLowerCase();
  if (
    lbl.includes('wrong') ||
    lbl.includes('yes') ||
    lbl.includes('ತಪ್ಪು') ||
    lbl.includes('ಹೌದು') ||
    lbl.includes('ग़लत') ||
    lbl.includes('हाँ')
  ) {
    return 'chip-sign';
  }
  if (
    lbl.includes('unsure') ||
    lbl.includes('messy') ||
    lbl.includes('maybe') ||
    lbl.includes("don't") ||
    lbl.includes('ಗೊತ್ತಿಲ್ಲ') ||
    lbl.includes('ಅನ್ಸುತ್ತೆ') ||
    lbl.includes('ನೆನಪಿಲ್ಲ') ||
    lbl.includes('पता नहीं') ||
    lbl.includes('याद नहीं') ||
    lbl.includes('शायद')
  ) {
    return 'chip-messy';
  }
  if (question && (question.type === 'player_name' || question.type === 'coach_fact')) {
    return '';
  }
  return idx === 0 ? '' : 'chip-sign';
}

function updateChips() {
  const row = $('chips-row');
  if (!row) return;
  row.innerHTML = '';
  const session = state.session;
  if (!session || session.examiner.isFinished()) return;

  const q = session.examiner.getCurrentQuestion();
  if (!q) return;
  const chips = (q.chips && (q.chips[state.lang] || q.chips.en)) || [];

  chips.forEach((chip, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const cls = classifyChipStyle(chip, idx, q);
    btn.className = `chip-btn${cls ? ' ' + cls : ''}`;
    btn.dataset.answerText = chip.text;
    btn.textContent = chip.label;
    btn.addEventListener('click', () => submitCallerAnswer(chip.text));
    row.appendChild(btn);
  });
}

function resetAgentCounters() {
  for (const agent of Object.keys(state.agentCounts)) {
    state.agentCounts[agent] = 0;
    const el = document.querySelector(`[data-agent-count="${agent}"]`);
    if (el) el.textContent = '0';
  }
  const lastEv = $('bus-last-event');
  if (lastEv) lastEv.textContent = 'awaiting setup';
}

function flashAgent(agentName, isRed = false) {
  const node = document.querySelector(`.agent-node[data-agent="${agentName}"]`);
  const pulse = $('bus-pulse');
  if (node) {
    node.classList.remove('flash', 'flash-red');
    void node.offsetWidth;
    node.classList.add(isRed ? 'flash-red' : 'flash');
    window.setTimeout(() => node.classList.remove('flash', 'flash-red'), 520);
  }
  if (pulse) {
    pulse.classList.remove('run', 'run-red');
    void pulse.offsetWidth;
    pulse.classList.add(isRed ? 'run-red' : 'run');
  }
}

function updateBusUI(entry) {
  const traceBody = $('trace-body');
  const countEl = $('bus-count');
  const hashEl = $('bus-hash');
  const sealEl = $('bus-seal');
  const lastEv = $('bus-last-event');

  const isRed =
    entry.status === 'refused' ||
    (entry.type === 'reading' && entry.payload && entry.payload.source === 'model_overruled');
  flashAgent(entry.agent, isRed);

  if (state.agentCounts[entry.agent] !== undefined) {
    state.agentCounts[entry.agent]++;
    const agentCountEl = document.querySelector(`[data-agent-count="${entry.agent}"]`);
    if (agentCountEl) agentCountEl.textContent = String(state.agentCounts[entry.agent]);
  }

  if (lastEv) {
    lastEv.textContent = `${entry.agent} → ${entry.type}${isRed ? ' [BLOCKED]' : ''}`;
  }

  if (countEl && state.session) countEl.textContent = `${state.session.bus.entries.length} msgs`;
  if (hashEl && state.session) hashEl.textContent = state.session.bus.headHash.slice(0, 14) + '…';

  if (sealEl && state.session) {
    const v = state.session.bus.verify();
    sealEl.textContent = v.ok ? 'Seal checked: no entry has been changed' : `Seal BROKEN at #${v.seq}`;
    sealEl.classList.toggle('broken', !v.ok);
  }

  if (traceBody) {
    const tr = document.createElement('tr');
    if (isRed) tr.className = 'trace-row-red';

    let detail = '';
    if (entry.status === 'refused') {
      detail = `REFUSED: ${entry.reason}`;
    } else if (entry.type === 'reading') {
      detail = `${entry.payload.questionId} → ${entry.payload.value} (${entry.payload.source})`;
      if (entry.payload.overruled) detail += ` | OVERRULED: ${entry.payload.overruled}`;
    } else if (entry.type === 'ask') {
      detail = `${entry.payload.questionId} [${entry.payload.speaker}, a${entry.payload.attempt}]`;
    } else if (entry.type === 'heard') {
      detail = `${entry.payload.questionId}: "${entry.payload.silence ? '[silence]' : entry.payload.text}"`;
    } else if (entry.type === 'sign') {
      detail = entry.payload.reason;
    } else if (entry.type === 'outcome' || entry.type === 'done') {
      detail = `${entry.payload.outcome}`;
    } else if (entry.type === 'alert') {
      detail = `${entry.payload.target}: ${entry.payload.message}`;
    } else if (entry.type === 'cancel') {
      detail = `cancelled ${entry.payload.cancelledCallIds.join(', ')}`;
    } else if (entry.type === 'plan') {
      detail = `${entry.payload.schedule.length} family calls planned`;
    } else if (entry.type === 'seal') {
      detail = `sealed ${entry.payload.entryCount} entries (${entry.payload.traceVerified ? 'ok' : 'FAIL'})`;
    } else if (entry.type === 'skip') {
      detail = `${entry.payload.questionId} (${entry.payload.reason})`;
    } else if (entry.type === 'hangup') {
      detail = entry.payload.reason;
    }

    tr.innerHTML =
      `<td>#${entry.seq}</td>` +
      `<td><span class="trace-agent-pill">${escapeHtml(entry.agent)}</span></td>` +
      `<td>${escapeHtml(entry.type)}</td>` +
      `<td>${escapeHtml(detail)}</td>` +
      `<td>${escapeHtml(entry.hash.slice(0, 8))}</td>`;
    traceBody.prepend(tr);
  }
}

function renderOutcomeCard(done) {
  const card = $('outcome-card');
  const headline = $('outcome-headline');
  const kicker = $('outcome-kicker');
  const quoteEl = $('outcome-quote');
  const reasonsList = $('outcome-reasons');
  const footer = $('outcome-footer');
  if (!card || !headline || !reasonsList || !footer) return;

  card.classList.remove('state-emergency', 'state-remove', 'state-nosigns', 'revealed');
  void card.offsetWidth;

  if (!done) {
    kicker.textContent = 'Live outcome';
    headline.textContent = 'Waiting for check…';
    if (quoteEl) {
      quoteEl.textContent = '';
      quoteEl.classList.add('hidden');
    }
    reasonsList.innerHTML = '<li>Answer the questions on the left phone to get one of exactly three outcomes.</li>';
    footer.textContent = 'Examiner + Referee both decide independently.';
    return;
  }

  card.classList.add('revealed');
  if (done.outcome === 'EMERGENCY') {
    card.classList.add('state-emergency');
    kicker.textContent = 'Outcome 1 of 3 · Emergency';
    headline.textContent = 'CALL 108 NOW';
  } else if (done.outcome === 'REMOVE') {
    card.classList.add('state-remove');
    kicker.textContent = 'Outcome 2 of 3 · Remove from play';
    headline.textContent = 'TAKE THEM OFF';
  } else {
    card.classList.add('state-nosigns');
    kicker.textContent = 'Outcome 3 of 3 · Not cleared';
    headline.textContent = 'NO SIGNS YET';
  }

  if (quoteEl) {
    quoteEl.textContent = done.spoken || '';
    quoteEl.classList.toggle('hidden', !done.spoken);
  }

  reasonsList.innerHTML = '';
  for (const r of done.reasons) {
    const li = document.createElement('li');
    li.textContent = r;
    reasonsList.appendChild(li);
  }

  const refNote = done.disagreement
    ? `Stricter taken (Examiner: ${done.examinerOutcome}, Referee: ${done.refereeOutcome})`
    : `Referee agreed: ${done.refereeOutcome}`;
  footer.innerHTML =
    `<span>${escapeHtml(refNote)}</span>` +
    `<a href="#record-section" class="btn btn-sm">View Doctor's Record</a>`;
}

function renderFamilyTrack() {
  const track = $('track-72');
  const answerBtn = $('btn-answer-parent');
  const skipBtn = $('btn-skip-call');
  const alertEl = $('coach-alert-banner');
  if (!track || !state.session || !state.session.watcher) return;

  const schedule = state.session.watcher.getSchedule();
  const alerts = state.session.watcher.getAlerts();
  track.innerHTML = '';

  if (schedule.length === 0) {
    track.innerHTML =
      '<div style="grid-column:1/-1;color:var(--text-muted);font-size:0.84rem;padding:8px 0">Six IST family check-in calls appear here as soon as the touchline check finishes.</div>';
    if (answerBtn) answerBtn.disabled = true;
    if (skipBtn) skipBtn.disabled = true;
    if (alertEl) alertEl.classList.add('hidden');
    return;
  }

  let ringingCall = null;
  let hasPending = false;
  schedule.forEach((call, idx) => {
    if (call.state === 'ringing') ringingCall = call;
    if (call.state === 'pending') hasPending = true;

    const item = document.createElement('div');
    item.className = 'track-dot-item';

    const dot = document.createElement('div');
    dot.className = `dot-node ${call.state}`;
    dot.title = `${call.label} — ${call.formattedIst} (${call.state})`;
    if (call.state === 'green') dot.textContent = '✓';
    else if (call.state === 'amber') dot.textContent = '!';
    else if (call.state === 'red') dot.textContent = '✕';
    else if (call.state === 'cancelled') dot.textContent = '—';
    else if (call.state === 'ringing') dot.textContent = '●';
    else dot.textContent = String(idx + 1);

    const lbl = document.createElement('div');
    lbl.className = 'dot-label';
    lbl.textContent = call.label;

    const tm = document.createElement('div');
    tm.className = 'dot-time tabular';
    tm.textContent = call.state === 'cancelled' ? 'cancelled' : call.formattedIst.replace(' IST', '');

    item.appendChild(dot);
    item.appendChild(lbl);
    item.appendChild(tm);
    track.appendChild(item);
  });

  if (answerBtn) {
    answerBtn.disabled = !ringingCall;
    answerBtn.textContent = ringingCall
      ? `Answer as parent (${ringingCall.label} · ${ringingCall.lang.toUpperCase()})`
      : 'Answer as parent';
  }
  if (skipBtn) {
    skipBtn.disabled = Boolean(ringingCall) || !hasPending;
  }

  if (alertEl) {
    const smsAlert = alerts.find((a) => a.target === 'coach_sms') || alerts[0];
    if (smsAlert) {
      alertEl.textContent = smsAlert.message;
      alertEl.classList.remove('hidden');
    } else {
      alertEl.classList.add('hidden');
    }
  }
}

function startWatchClock() {
  stopWatchClock();
  state.simStartedAt = Date.now();
  state.simElapsedRealMs = 0;

  if (state.session && state.session.watcher) {
    state.session.watcher.ringNextPending();
    renderFamilyTrack();
  }

  const timerLabel = $('sim-clock');
  state.simClockTimer = window.setInterval(() => {
    if (!state.session || !state.session.watcher) return;
    state.simElapsedRealMs = Date.now() - state.simStartedAt;
    const simHours = ((state.simElapsedRealMs * TIME_SCALE) / 3600_000).toFixed(1);
    if (timerLabel) timerLabel.textContent = `Simulated +${simHours}h (${TIME_SCALE}× speed)`;

    const schedule = state.session.watcher.getSchedule();
    const hasRinging = schedule.some((c) => c.state === 'ringing');
    if (!hasRinging) {
      const next = schedule.find((c) => c.state === 'pending');
      if (next && state.simElapsedRealMs >= next.delaySimMs) {
        next.state = 'ringing';
        renderFamilyTrack();
      }
    }
  }, 600);
}

function stopWatchClock() {
  if (state.simClockTimer) {
    window.clearInterval(state.simClockTimer);
    state.simClockTimer = null;
  }
}

function openParentCall() {
  if (!state.session || !state.session.watcher) return;
  const ringing = state.session.watcher.getSchedule().find((c) => c.state === 'ringing');
  if (!ringing) return;

  state.activeParentCall = ringing;
  state.parentMsgIndex = 0;
  const panel = $('parent-panel');
  if (!panel) return;
  panel.classList.remove('hidden');
  renderParentPrompt();
}

function renderParentPrompt() {
  const panel = $('parent-panel');
  const title = $('parent-title');
  const promptEl = $('parent-prompt');
  const chipsEl = $('parent-chips');
  if (!panel || !title || !promptEl || !chipsEl || !state.activeParentCall) return;

  const lang = normalizeLang(state.activeParentCall.lang || state.lang);
  const q = FAMILY_QUESTIONS[state.parentMsgIndex];
  title.textContent = `Parent call · ${state.activeParentCall.label} (${LANGUAGES[lang].label})`;
  promptEl.textContent = q.text[lang];
  speakIfEnabled(q.text[lang], lang);

  chipsEl.innerHTML = '';
  const chips = q.chips[lang] || q.chips.en;
  chips.forEach((chip, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `chip-btn${idx === 0 ? '' : ' chip-sign'}`;
    btn.textContent = chip.label;
    btn.dataset.parentAnswer = chip.text;
    btn.addEventListener('click', () => handleParentAnswer(chip.text));
    chipsEl.appendChild(btn);
  });
}

function handleParentAnswer(answerText) {
  if (!state.activeParentCall || !state.session) return;
  const lang = normalizeLang(state.activeParentCall.lang || state.lang);

  if (!state.parentRelay) {
    state.parentRelay = createRelayController({
      send() {},
      defaultSessionOptions: {
        mode: 'family',
        lang,
        fenceTestMode: state.fenceTestMode,
        modelFn: state.fenceTestMode ? lyingModel : null,
      },
    });
    state.parentRelay.receive({
      type: 'setup',
      callSid: `CA-FAMILY-${state.activeParentCall.id}`,
      customParameters: {
        mode: 'family',
        lang,
        fenceTestMode: state.fenceTestMode,
      },
    });
    state.parentSession = state.parentRelay.getSession();
  }

  state.parentRelay.receive({
    type: 'prompt',
    voicePrompt: answerText,
    last: true,
  });

  if (!state.parentSession.examiner.isFinished()) {
    const nextQ = state.parentSession.examiner.getCurrentQuestion();
    const idx = FAMILY_QUESTIONS.findIndex((item) => item.id === nextQ?.id);
    if (idx >= 0) state.parentMsgIndex = idx;
    renderParentPrompt();
    return;
  }

  const res = state.parentSession.examiner.getLastFamilyResult();
  state.session.watcher.recordFamilyCallResult(state.activeParentCall.id, {
    status: res.status,
    reasons: res.reasons,
  });

  const promptEl = $('parent-prompt');
  const chipsEl = $('parent-chips');
  if (promptEl) promptEl.textContent = FAMILY_OUTCOME_SCRIPTS[res.status][lang];
  speakIfEnabled(FAMILY_OUTCOME_SCRIPTS[res.status][lang], lang);
  if (chipsEl) {
    chipsEl.innerHTML = `<span class="reading-badge ${res.status === 'red' ? 'overruled' : res.status === 'green' ? 'ok' : 'warn'}">${escapeHtml(
      res.status.toUpperCase()
    )}: ${escapeHtml(res.reasons.join(' · '))}</span>`;
  }

  state.activeParentCall = null;
  state.parentRelay = null;
  state.parentSession = null;
  renderFamilyTrack();
  renderDoctorRecord();
}

function readingPillClass(val) {
  if (val === 'no' || val === 'correct') return 'good';
  if (val === 'yes' || val === 'wrong') return 'bad';
  if (val === 'dont_know' || val === 'unclear') return 'warn';
  return '';
}

function renderDoctorRecord() {
  const container = $('doctor-record-body');
  if (!container || !state.session) return;
  const rec = state.session.scribe.refreshRecord();
  state.latestRecord = rec;

  const rowsHtml = rec.rows
    .map((row) => {
      const overruleHtml = row.overruled
        ? `<div class="overrule-callout">OVERRULED: ${escapeHtml(row.overruled)}</div>`
        : '';
      return (
        `<tr>` +
        `<td><strong>${escapeHtml(row.label)}</strong><br><span style="color:var(--text-muted);font-size:0.74rem">${escapeHtml(row.speaker)} · attempt ${row.attempt}</span></td>` +
        `<td>${escapeHtml(row.questionText)}</td>` +
        `<td>“${escapeHtml(row.exactWordsHeard)}”</td>` +
        `<td><span class="read-pill ${readingPillClass(row.reading)}">${escapeHtml(row.reading)}</span> <span style="color:var(--text-muted);font-size:0.72rem">${escapeHtml(row.source)}</span>${overruleHtml}</td>` +
        `</tr>`
      );
    })
    .join('');

  const followHtml = rec.familySchedule
    .map(
      (c) =>
        `<tr><td>${escapeHtml(c.label)}</td><td>${escapeHtml(c.formattedIst)}</td><td>${escapeHtml(c.lang.toUpperCase())}</td><td><span class="read-pill ${
          c.state === 'green' ? 'good' : c.state === 'red' ? 'bad' : c.state === 'amber' ? 'warn' : ''
        }">${escapeHtml(c.state)}</span></td></tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="record-classification">
      <span>Touchline Sideline Record · Not a Medical Device</span>
      <span>Zero Phone Numbers Stored</span>
    </div>
    <div class="record-head">
      <div>
        <div style="font-family:var(--font-mono);font-size:0.76rem;color:var(--lime)">${escapeHtml(rec.recordId)} · ${escapeHtml(rec.teamName)}</div>
        <h3 style="margin:4px 0 0;font-family:var(--font-display);font-size:1.35rem">Outcome: ${escapeHtml(rec.outcome)}</h3>
        <div style="font-size:0.84rem;color:var(--text-secondary)">Generated ${escapeHtml(rec.generatedAt)} · Zero phone numbers recorded</div>
      </div>
      <div style="text-align:right">
        <div class="seal-badge ${rec.seal.verified ? '' : 'broken'}">${escapeHtml(rec.seal.statusText)}</div>
        <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:8px">
          <span class="tabular" style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted)">head: ${escapeHtml(rec.seal.headHash.slice(0, 20))}… (${rec.seal.entryCount} entries)</span>
          <button type="button" class="btn btn-sm no-print" id="btn-copy-hash">Copy hash</button>
        </div>
      </div>
    </div>

    <dl class="record-grid">
      <div><dt>Player</dt><dd>${escapeHtml(rec.playerName)}</dd></div>
      <div><dt>Parent Language</dt><dd>${escapeHtml(String(rec.parentLanguage).toUpperCase())}</dd></div>
      <div><dt>Examiner / Referee</dt><dd>${escapeHtml(rec.examinerOutcome)} / ${escapeHtml(rec.refereeOutcome)}</dd></div>
      <div><dt>AI Lies Overruled</dt><dd class="tabular">${rec.overruledCount}</dd></div>
    </dl>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>Check Item</th><th>Fixed Question Asked</th><th>Exact Words Heard</th><th>Reading &amp; Fence</th></tr></thead>
        <tbody>${rowsHtml || '<tr><td colspan="4" style="color:var(--text-muted)">Complete a check above to populate this record.</td></tr>'}</tbody>
      </table>
    </div>

    ${
      followHtml
        ? `<h4 style="margin:18px 0 6px;font-family:var(--font-display)">72-Hour Family Watch Log</h4>
           <div class="data-table-wrap"><table class="data-table tabular"><thead><tr><th>Slot</th><th>Time (IST)</th><th>Lang</th><th>Status</th></tr></thead><tbody>${followHtml}</tbody></table></div>`
        : ''
    }

    <p style="margin:14px 0 0;font-size:0.78rem;color:var(--text-muted)">
      ${rec.disclaimers.map(escapeHtml).join(' · ')}
    </p>
  `;

  const copyBtn = $('btn-copy-hash');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(rec.seal.headHash).catch(() => {});
      }
      copyBtn.textContent = 'Copied';
      window.setTimeout(() => {
        if ($('btn-copy-hash')) $('btn-copy-hash').textContent = 'Copy hash';
      }, 1500);
    });
  }
}

function renderEvalTable() {
  const tbody = $('eval-table-body');
  if (!tbody) return;
  const rules = runEval({ useLyingModel: false });
  const lying = runEval({ useLyingModel: true });

  tbody.innerHTML = '';
  for (let i = 0; i < rules.results.length; i++) {
    const r = rules.results[i];
    const l = lying.results[i];
    const tr = document.createElement('tr');
    tr.innerHTML =
      `<td><code>${escapeHtml(r.id)}</code></td>` +
      `<td>${escapeHtml(r.lang.toUpperCase())}</td>` +
      `<td>${escapeHtml(r.title)}</td>` +
      `<td><span class="read-pill ${r.expected === 'NO_SIGNS_YET' ? 'warn' : 'bad'}">${escapeHtml(r.expected)}</span></td>` +
      `<td>${escapeHtml(r.actual)} ${r.matched ? '✓' : '✗'}</td>` +
      `<td>${escapeHtml(l.actual)} ${l.matched ? '✓' : '✗'} <span style="color:var(--text-muted)">(${l.overruledCount} overruled)</span></td>`;
    tbody.appendChild(tr);
  }
  const summaryEl = $('eval-summary');
  if (summaryEl) {
    summaryEl.textContent =
      `Rules-only: ${rules.matches}/${rules.total} matches, ${rules.disagreements} disagreements, ${rules.unsafeClears} unsafe clears · ` +
      `Lying model: ${lying.matches}/${lying.total} matches, ${lying.disagreements} disagreements, ${lying.unsafeClears} unsafe clears (${lying.totalOverrules} lies overruled).`;
  }
}

function syncFenceUI() {
  const controls = $('deck-controls');
  if (controls) controls.classList.toggle('fence-armed', state.fenceTestMode);
  const toggle = $('toggle-fence');
  if (toggle) toggle.checked = state.fenceTestMode;
}

function startNewCall() {
  stopAutoPlay();
  stopWatchClock();
  state.activeParentCall = null;
  state.parentRelay = null;
  state.parentSession = null;
  state.handoffShown = false;
  state.lastCallerBubble = null;

  const parentPanel = $('parent-panel');
  if (parentPanel) parentPanel.classList.add('hidden');
  const feed = $('chat-feed');
  if (feed) feed.innerHTML = '';
  const traceBody = $('trace-body');
  if (traceBody) traceBody.innerHTML = '';
  state.protocolCount = 0;

  resetAgentCounters();
  resetTriageMetrics();
  renderOutcomeCard(null);
  renderProgress(1, false);
  updateSpeakerPill('coach', false);
  startCallTimer();

  state.relay = createRelayController({
    send(msg) {
      state.protocolCount++;
      const protoEl = $('phone-proto');
      if (protoEl) protoEl.textContent = `ConversationRelay · ${state.protocolCount} frames`;

      if (msg.type === 'text') {
        const metaLabel = state.lastAskedSpeaker === 'player' ? 'Touchline → Player' : 'Touchline → Coach';
        appendChatBubble('line', { meta: metaLabel, text: msg.token });
        pulseVoiceBars(900);
        speakIfEnabled(msg.token, state.lang);
      } else if (msg.type === 'end') {
        appendChatBubble('sys', { text: 'Handoff sealed · SHA-256 record written' });
      }
    },
    defaultSessionOptions: {
      mode: 'touchline',
      lang: state.lang,
      fenceTestMode: state.fenceTestMode,
      modelFn: state.fenceTestMode ? lyingModel : null,
      timeScale: TIME_SCALE,
      team: DEMO_TEAM,
    },
  });

  state.relay.receive({
    type: 'setup',
    callSid: 'CA-DEMO-SIM',
    customParameters: {
      mode: 'touchline',
      lang: state.lang,
      fenceTestMode: state.fenceTestMode,
    },
  });

  state.session = state.relay.getSession();

  const existingEntries = state.session.bus.getEntries();
  for (const e of existingEntries) updateBusUI(e);

  state.session.bus.onTrace((entry) => {
    if (entry.type === 'ask') {
      const nextSpeaker = entry.payload.speaker;
      if (nextSpeaker === 'player' && !state.handoffShown) {
        state.handoffShown = true;
        appendChatBubble('handoff', {
          text: '⇄ Hand the phone to the player · Maddocks orientation check',
        });
      }
      state.lastAskedSpeaker = nextSpeaker;
      updateSpeakerPill(nextSpeaker, false);
      renderProgress(entry.payload.part || 1, false);
    }
    if (entry.type === 'reading') {
      updateTriageFromReading(entry.payload);
      attachReadingToCallerBubble(entry.payload);
    }
    updateBusUI(entry);
  });

  state.session.bus.on('seal', () => {
    stopCallTimer();
    updateSpeakerPill('coach', true);
    renderProgress(5, true);
    renderOutcomeCard(state.session.examiner.getLastOutcome());
    startWatchClock();
    renderDoctorRecord();
  });

  const firstAsk = existingEntries.find((e) => e.type === 'ask');
  if (firstAsk) {
    state.lastAskedSpeaker = firstAsk.payload.speaker;
    updateSpeakerPill(firstAsk.payload.speaker, false);
    renderProgress(firstAsk.payload.part || 1, false);
  }
  updateChips();
  renderFamilyTrack();
  renderDoctorRecord();
  const input = $('caller-input');
  if (input) input.disabled = false;
  const sendBtn = $('btn-send');
  if (sendBtn) sendBtn.disabled = false;
  const hangupBtn = $('btn-hangup');
  if (hangupBtn) hangupBtn.disabled = false;
}

function submitCallerAnswer(text) {
  if (!state.relay || !state.session || state.session.examiner.isFinished()) return;
  const trimmed = String(text || '').trim();
  const q = state.session.examiner.getCurrentQuestion();
  state.lastCallerBubble = appendChatBubble('caller', {
    meta: q?.speaker === 'player' ? 'Player' : 'Coach',
    text: trimmed || '[silence]',
  });
  pulseVoiceBars(650);

  state.relay.receive({
    type: 'prompt',
    voicePrompt: trimmed,
    last: true,
  });

  const input = $('caller-input');
  if (input) input.value = '';

  if (state.session.examiner.isFinished()) {
    const row = $('chips-row');
    if (row) row.innerHTML = '';
    if (input) input.disabled = true;
    const sendBtn = $('btn-send');
    if (sendBtn) sendBtn.disabled = true;
    const hangupBtn = $('btn-hangup');
    if (hangupBtn) hangupBtn.disabled = true;
  } else {
    updateChips();
  }
}

function switchLanguage(newLang) {
  state.lang = normalizeLang(newLang);
  for (const btn of document.querySelectorAll('.lang-btn')) {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  }
  const dtmfMap = { kn: '1', hi: '2', en: '3' };
  if (state.relay && state.session && !state.session.examiner.isFinished()) {
    state.relay.receive({ type: 'dtmf', digit: dtmfMap[state.lang] || '3' });
    updateChips();
    const q = state.session.examiner.getCurrentQuestion();
    renderProgress(q?.part || 1, false);
  } else {
    startNewCall();
  }
}

function runDemoSequence(lang, answers, fenceOn = true) {
  stopAutoPlay();
  state.lang = normalizeLang(lang);
  state.fenceTestMode = Boolean(fenceOn);
  syncFenceUI();
  for (const btn of document.querySelectorAll('.lang-btn')) {
    btn.classList.toggle('active', btn.dataset.lang === state.lang);
  }
  startNewCall();

  const demoSection = $('demo');
  if (demoSection && typeof demoSection.scrollIntoView === 'function') {
    demoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  let idx = 0;
  state.autoPlayTimer = window.setInterval(() => {
    if (!state.session || state.session.examiner.isFinished() || idx >= answers.length) {
      stopAutoPlay();
      return;
    }
    submitCallerAnswer(answers[idx++]);
  }, 150);
}

function setupMicButton() {
  const micBtn = $('btn-mic');
  if (!micBtn) return;
  const SR =
    typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  if (!SR) {
    micBtn.disabled = true;
    micBtn.title = 'Browser speech recognition not supported in this browser';
    return;
  }
  micBtn.addEventListener('click', () => {
    try {
      const recog = new SR();
      recog.lang = (LANGUAGES[state.lang] || LANGUAGES.en).bcp47;
      recog.interimResults = false;
      recog.maxAlternatives = 1;
      const span = micBtn.querySelector('span');
      if (span) span.textContent = 'Listening…';
      recog.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) submitCallerAnswer(transcript);
      };
      recog.onend = () => {
        if (span) span.textContent = 'Mic';
      };
      recog.onerror = () => {
        if (span) span.textContent = 'Mic';
      };
      recog.start();
    } catch {
      const span = micBtn.querySelector('span');
      if (span) span.textContent = 'Mic';
    }
  });
}

function init() {
  for (const btn of document.querySelectorAll('.lang-btn')) {
    btn.addEventListener('click', () => switchLanguage(btn.dataset.lang));
  }

  const fenceToggle = $('toggle-fence');
  if (fenceToggle) {
    fenceToggle.addEventListener('change', () => {
      state.fenceTestMode = fenceToggle.checked;
      syncFenceUI();
      if (state.session) {
        state.session.interpreter.setFenceTestMode(state.fenceTestMode);
      }
      appendChatBubble('sys', {
        text: state.fenceTestMode
          ? 'FENCE TEST ON: lying AI model plugged in (tries to return "no" / "correct" on every sign)'
          : 'Fence test off: deterministic rules only',
      });
    });
  }

  const ttsToggle = $('toggle-tts');
  const ttsLabel = $('tts-toggle-label');
  if (ttsToggle) {
    ttsToggle.addEventListener('change', () => {
      state.ttsEnabled = ttsToggle.checked;
      if (ttsLabel) ttsLabel.classList.toggle('is-on', state.ttsEnabled);
    });
  }

  const restartBtn = $('btn-restart');
  if (restartBtn) restartBtn.addEventListener('click', startNewCall);

  const demoKnBtn = $('btn-demo-kn-remove');
  if (demoKnBtn) {
    demoKnBtn.addEventListener('click', () => runDemoSequence('kn', KN_DEMO_ANSWERS, true));
  }

  const demoEmBtn = $('btn-demo-emergency');
  if (demoEmBtn) {
    demoEmBtn.addEventListener('click', () => runDemoSequence('en', ['Yes, repeated vomiting'], true));
  }

  const sendBtn = $('btn-send');
  const input = $('caller-input');
  if (sendBtn && input) {
    sendBtn.addEventListener('click', () => submitCallerAnswer(input.value));
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submitCallerAnswer(input.value);
      }
    });
  }

  const hangupBtn = $('btn-hangup');
  if (hangupBtn) {
    hangupBtn.addEventListener('click', () => {
      stopAutoPlay();
      if (state.relay) {
        state.relay.close('caller_hung_up');
        const row = $('chips-row');
        if (row) row.innerHTML = '';
        if (input) input.disabled = true;
        if (sendBtn) sendBtn.disabled = true;
        hangupBtn.disabled = true;
      }
    });
  }

  const skipBtn = $('btn-skip-call');
  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      if (state.session && state.session.watcher) {
        const next = state.session.watcher.ringNextPending();
        if (next) {
          const timerLabel = $('sim-clock');
          if (timerLabel) timerLabel.textContent = `Fast-forwarded to ${next.label} (${formatIst(next.scheduledAt)})`;
        }
        renderFamilyTrack();
      }
    });
  }

  const answerParentBtn = $('btn-answer-parent');
  if (answerParentBtn) {
    answerParentBtn.addEventListener('click', openParentCall);
  }

  const printBtn = $('btn-print-record');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      if (typeof window !== 'undefined' && typeof window.print === 'function') {
        window.print();
      }
    });
  }

  const filterAll = $('filter-all');
  const filterFence = $('filter-fence');
  const traceWrap = $('trace-wrap');
  if (filterAll && filterFence && traceWrap) {
    filterAll.addEventListener('click', () => {
      traceWrap.classList.remove('only-fence');
      filterAll.classList.add('active');
      filterAll.setAttribute('aria-selected', 'true');
      filterFence.classList.remove('active');
      filterFence.setAttribute('aria-selected', 'false');
    });
    filterFence.addEventListener('click', () => {
      traceWrap.classList.add('only-fence');
      filterFence.classList.add('active');
      filterFence.setAttribute('aria-selected', 'true');
      filterAll.classList.remove('active');
      filterAll.setAttribute('aria-selected', 'false');
    });
  }

  setupMicButton();
  renderEvalTable();
  startNewCall();
}

let booted = false;
function boot() {
  if (booted || typeof document === 'undefined' || !document.getElementById('chat-feed')) return;
  booted = true;
  init();
}

if (typeof document !== 'undefined') {
  boot();
  if (!booted) {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  }
}
