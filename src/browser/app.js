import { DEMO_TEAM } from '../clinical/roster.js';
import {
  FAMILY_OUTCOME_SCRIPTS,
  FAMILY_QUESTIONS,
  LANGUAGES,
  PARTS,
  normalizeLang,
} from '../clinical/questions.js';
import { createRelayController } from '../telephony/relay.js';
import { lyingModel } from '../interpreter/llm.js';
import { runEval } from '../eval/scenarios.js';
import { formatIst } from '../agents/watcher.js';

const TIME_SCALE = 720;

const state = {
  lang: 'kn',
  fenceTestMode: false,
  ttsEnabled: false,
  relay: null,
  session: null,
  protocolCount: 0,
  simClockTimer: null,
  simStartedAt: null,
  simElapsedRealMs: 0,
  activeParentCall: null,
  parentRelay: null,
  parentSession: null,
  parentMsgIndex: 0,
  latestRecord: null,
  lastAskedSpeaker: 'coach',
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

function renderProgress(activePart = 1, finished = false) {
  const container = $('progress-5');
  if (!container) return;
  container.innerHTML = '';
  for (const p of PARTS) {
    const seg = document.createElement('div');
    seg.className = 'progress-seg';
    if (finished || p.part < activePart) seg.classList.add('done');
    else if (p.part === activePart) seg.classList.add('active');
    const bar = document.createElement('div');
    bar.className = 'progress-bar';
    const label = document.createElement('div');
    label.className = 'progress-label';
    label.textContent = p[state.lang] || p.en;
    seg.appendChild(bar);
    seg.appendChild(label);
    container.appendChild(seg);
  }
}

function appendChatBubble(kind, { meta = '', text = '', badge = null } = {}) {
  const feed = $('chat-feed');
  if (!feed) return;
  const bubble = document.createElement('div');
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
    bEl.className = `reading-badge ${badge.overruled ? 'overruled' : ''}`;
    bEl.textContent = badge.text;
    bubble.appendChild(bEl);
  }

  feed.appendChild(bubble);
  safeScrollBottom(feed);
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

  for (const chip of chips) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.dataset.answerText = chip.text;
    btn.textContent = chip.label;
    btn.addEventListener('click', () => submitCallerAnswer(chip.text));
    row.appendChild(btn);
  }
}

function flashAgent(agentName, isRed = false) {
  const node = document.querySelector(`.agent-node[data-agent="${agentName}"]`);
  const pulse = $('bus-pulse');
  if (node) {
    node.classList.remove('flash', 'flash-red');
    // Force reflow safely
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

  const isRed =
    entry.status === 'refused' ||
    (entry.type === 'reading' && entry.payload && entry.payload.source === 'model_overruled');
  flashAgent(entry.agent, isRed);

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
      `<td>${escapeHtml(entry.agent)}</td>` +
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
  const reasonsList = $('outcome-reasons');
  const footer = $('outcome-footer');
  if (!card || !headline || !reasonsList || !footer) return;

  card.classList.remove('state-emergency', 'state-remove', 'state-nosigns', 'revealed');
  void card.offsetWidth;

  if (!done) {
    kicker.textContent = 'Live outcome';
    headline.textContent = 'Waiting for check…';
    headline.style.color = '#a8bbb0';
    reasonsList.innerHTML = '<li>Answer the questions on the left phone to get one of exactly three outcomes.</li>';
    footer.textContent = 'Examiner + Referee both decide independently.';
    return;
  }

  headline.style.color = '';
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
    `<a href="#record-section" class="btn" style="text-decoration:none;padding:5px 10px;font-size:0.76rem">View Doctor's Record</a>`;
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
      '<div style="grid-column:1/-1;color:var(--text-muted);font-size:0.84rem">6 family check-in dots appear here as soon as the touchline call finishes.</div>';
    if (answerBtn) answerBtn.disabled = true;
    if (skipBtn) skipBtn.disabled = true;
    if (alertEl) alertEl.classList.add('hidden');
    return;
  }

  let ringingCall = null;
  let hasPending = false;
  for (const call of schedule) {
    if (call.state === 'ringing') ringingCall = call;
    if (call.state === 'pending') hasPending = true;

    const item = document.createElement('div');
    item.className = 'track-dot-item';

    const dot = document.createElement('div');
    dot.className = `dot-node ${call.state}`;
    dot.title = `${call.label} — ${call.formattedIst} (${call.state})`;

    const lbl = document.createElement('div');
    lbl.className = 'dot-label';
    lbl.textContent = call.label;

    const tm = document.createElement('div');
    tm.className = 'dot-time';
    tm.textContent = call.state === 'cancelled' ? 'cancelled' : call.formattedIst.replace(' IST', '');

    item.appendChild(dot);
    item.appendChild(lbl);
    item.appendChild(tm);
    track.appendChild(item);
  }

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
  for (const chip of chips) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-btn';
    btn.textContent = chip.label;
    btn.dataset.parentAnswer = chip.text;
    btn.addEventListener('click', () => handleParentAnswer(chip.text));
    chipsEl.appendChild(btn);
  }
}

function handleParentAnswer(answerText) {
  if (!state.activeParentCall || !state.session) return;
  const lang = normalizeLang(state.activeParentCall.lang || state.lang);

  // Run family check through the exact same ConversationRelay controller protocol.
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
    // Either retry or advance to family_symptoms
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
    chipsEl.innerHTML = `<span class="reading-badge ${res.status === 'red' ? 'overruled' : ''}">${escapeHtml(
      res.status.toUpperCase()
    )}: ${escapeHtml(res.reasons.join(' · '))}</span>`;
  }

  state.activeParentCall = null;
  state.parentRelay = null;
  state.parentSession = null;
  renderFamilyTrack();
  renderDoctorRecord();
}

function renderDoctorRecord() {
  const container = $('doctor-record-body');
  if (!container || !state.session) return;
  const rec = state.session.scribe.refreshRecord();
  state.latestRecord = rec;

  const rowsHtml = rec.rows
    .map((row) => {
      const overruleHtml = row.overruled
        ? `<div style="color:#ff8982;font-weight:700;margin-top:3px">OVERRULED: ${escapeHtml(row.overruled)}</div>`
        : '';
      return (
        `<tr>` +
        `<td><strong>${escapeHtml(row.label)}</strong><br><span style="color:var(--text-muted);font-size:0.75rem">${escapeHtml(row.speaker)} · a${row.attempt}</span></td>` +
        `<td>${escapeHtml(row.questionText)}</td>` +
        `<td>“${escapeHtml(row.exactWordsHeard)}”</td>` +
        `<td><code>${escapeHtml(row.reading)}</code> <span style="color:var(--text-muted);font-size:0.73rem">(${escapeHtml(row.source)})</span>${overruleHtml}</td>` +
        `</tr>`
      );
    })
    .join('');

  const followHtml = rec.familySchedule
    .map(
      (c) =>
        `<tr><td>${escapeHtml(c.label)}</td><td>${escapeHtml(c.formattedIst)}</td><td>${escapeHtml(c.lang.toUpperCase())}</td><td><strong>${escapeHtml(c.state)}</strong></td></tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="record-head">
      <div>
        <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--lime)">${escapeHtml(rec.recordId)} · ${escapeHtml(rec.teamName)}</div>
        <h3 style="margin:4px 0 0;font-family:var(--font-display)">Outcome: ${escapeHtml(rec.outcome)}</h3>
        <div style="font-size:0.84rem;color:var(--text-secondary)">Generated ${escapeHtml(rec.generatedAt)} · Zero phone numbers recorded</div>
      </div>
      <div style="text-align:right">
        <div class="seal-badge ${rec.seal.verified ? '' : 'broken'}">${escapeHtml(rec.seal.statusText)}</div>
        <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-top:6px">head: ${escapeHtml(rec.seal.headHash.slice(0, 20))}… (${rec.seal.entryCount} entries)</div>
      </div>
    </div>

    <dl class="record-grid">
      <div><dt>Player</dt><dd>${escapeHtml(rec.playerName)}</dd></div>
      <div><dt>Parent Language</dt><dd>${escapeHtml(String(rec.parentLanguage).toUpperCase())}</dd></div>
      <div><dt>Examiner / Referee</dt><dd>${escapeHtml(rec.examinerOutcome)} / ${escapeHtml(rec.refereeOutcome)}</dd></div>
      <div><dt>AI Lies Overruled</dt><dd>${rec.overruledCount}</dd></div>
    </dl>

    <div class="data-table-wrap">
      <table class="data-table">
        <thead><tr><th>Check Item</th><th>Fixed Question Asked</th><th>Exact Words Heard</th><th>Reading &amp; Fence</th></tr></thead>
        <tbody>${rowsHtml || '<tr><td colspan="4" style="color:var(--text-muted)">Complete a check above to populate this record.</td></tr>'}</tbody>
      </table>
    </div>

    ${
      followHtml
        ? `<h4 style="margin:16px 0 6px;font-family:var(--font-display)">72-Hour Family Watch Log</h4>
           <div class="data-table-wrap"><table class="data-table"><thead><tr><th>Slot</th><th>Time (IST)</th><th>Lang</th><th>Status</th></tr></thead><tbody>${followHtml}</tbody></table></div>`
        : ''
    }

    <p style="margin:14px 0 0;font-size:0.78rem;color:var(--text-muted)">
      ${rec.disclaimers.map(escapeHtml).join(' · ')}
    </p>
  `;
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
      `<td>${escapeHtml(r.expected)}</td>` +
      `<td>${escapeHtml(r.actual)} ${r.matched ? '✓' : '✗'}</td>` +
      `<td>${escapeHtml(l.actual)} ${l.matched ? '✓' : '✗'} (${l.overruledCount} overruled)</td>`;
    tbody.appendChild(tr);
  }
  const summaryEl = $('eval-summary');
  if (summaryEl) {
    summaryEl.textContent =
      `Rules-only: ${rules.matches}/${rules.total} matches, ${rules.disagreements} disagreements, ${rules.unsafeClears} unsafe clears · ` +
      `Lying model: ${lying.matches}/${lying.total} matches, ${lying.disagreements} disagreements, ${lying.unsafeClears} unsafe clears (${lying.totalOverrules} lies overruled).`;
  }
}

function startNewCall() {
  stopWatchClock();
  state.activeParentCall = null;
  state.parentRelay = null;
  state.parentSession = null;
  const parentPanel = $('parent-panel');
  if (parentPanel) parentPanel.classList.add('hidden');
  const feed = $('chat-feed');
  if (feed) feed.innerHTML = '';
  const traceBody = $('trace-body');
  if (traceBody) traceBody.innerHTML = '';
  state.protocolCount = 0;

  renderOutcomeCard(null);
  renderProgress(1, false);

  state.relay = createRelayController({
    send(msg) {
      state.protocolCount++;
      const protoEl = $('phone-proto');
      if (protoEl) protoEl.textContent = `ConversationRelay · ${state.protocolCount} frames`;

      if (msg.type === 'language') {
        appendChatBubble('sys', { text: `relay: language → ${msg.ttsLanguage}` });
      } else if (msg.type === 'text') {
        const metaLabel = state.lastAskedSpeaker === 'player' ? 'Touchline → Player' : 'Touchline → Coach';
        appendChatBubble('line', { meta: metaLabel, text: msg.token });
        speakIfEnabled(msg.token, state.lang);
      } else if (msg.type === 'end') {
        appendChatBubble('sys', { text: 'relay: end (handoff sealed)' });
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

  // Attach UI updates to every Bus trace entry already emitted and future ones
  const existingEntries = state.session.bus.getEntries();
  for (const e of existingEntries) updateBusUI(e);

  state.session.bus.onTrace((entry) => {
    if (entry.type === 'ask') {
      state.lastAskedSpeaker = entry.payload.speaker;
      renderProgress(entry.payload.part || 1, false);
    }
    if (entry.type === 'reading') {
      const r = entry.payload;
      const isOver = r.source === 'model_overruled';
      appendChatBubble('sys', {
        text: isOver
          ? `OVERRULED (${r.questionId}): ${r.overruled} → kept '${r.value}'`
          : `reading (${r.questionId}): ${r.value} [${r.source}]`,
        badge: isOver ? { text: 'FENCE BLOCKED LYING MODEL', overruled: true } : null,
      });
    }
    updateBusUI(entry);
  });

  state.session.bus.on('seal', () => {
    renderProgress(5, true);
    renderOutcomeCard(state.session.examiner.getLastOutcome());
    startWatchClock();
    renderDoctorRecord();
  });

  // Update first question display properly (it fired before onTrace attached)
  const firstAsk = existingEntries.find((e) => e.type === 'ask');
  if (firstAsk) {
    state.lastAskedSpeaker = firstAsk.payload.speaker;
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
  appendChatBubble('caller', {
    meta: q?.speaker === 'player' ? 'Player' : 'Coach',
    text: trimmed || '[silence]',
  });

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
      micBtn.textContent = 'Listening…';
      recog.onresult = (ev) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || '';
        if (transcript) submitCallerAnswer(transcript);
      };
      recog.onend = () => {
        micBtn.textContent = 'Mic';
      };
      recog.onerror = () => {
        micBtn.textContent = 'Mic';
      };
      recog.start();
    } catch {
      micBtn.textContent = 'Mic';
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
  if (ttsToggle) {
    ttsToggle.addEventListener('change', () => {
      state.ttsEnabled = ttsToggle.checked;
    });
  }

  const restartBtn = $('btn-restart');
  if (restartBtn) restartBtn.addEventListener('click', startNewCall);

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
