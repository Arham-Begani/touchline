const IST_OFFSET_MS = 5.5 * 3600_000;

/**
 * Formats a UTC millisecond timestamp as a human-readable IST string
 * (without phone numbers or raw 10-digit epoch strings that look like phones).
 */
export function formatIst(ms) {
  const ist = new Date(ms + IST_OFFSET_MS);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const d = days[ist.getUTCDay()];
  const date = ist.getUTCDate();
  const mon = months[ist.getUTCMonth()];
  let hr = ist.getUTCHours();
  const min = String(ist.getUTCMinutes()).padStart(2, '0');
  const ampm = hr >= 12 ? 'PM' : 'AM';
  hr = hr % 12 || 12;
  return `${d} ${date} ${mon}, ${hr}:${min} ${ampm} IST`;
}

/**
 * Computes the 6 exact family follow-up calls in IST:
 *   1. Straight after
 *   2. +3 hours
 *   3. Next morning 9 AM IST
 *   4. +24 hours
 *   5. +48 hours
 *   6. +72 hours
 * Compressed by TIME_SCALE (default 720 -> 72h plays in 6 minutes).
 */
export function computeFamilySchedule(finishedAtMs, lang = 'en', timeScale = 720) {
  const istNow = new Date(finishedAtMs + IST_OFFSET_MS);
  const nextMorningIstMs =
    Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() + 1, 9, 0, 0, 0) -
    IST_OFFSET_MS;

  const raw = [
    { id: 'call_1', slot: 'immediate', label: 'Straight after', scheduledAt: finishedAtMs },
    { id: 'call_2', slot: 'plus_3h', label: '+3 hours', scheduledAt: finishedAtMs + 3 * 3600_000 },
    { id: 'call_3', slot: 'next_morning_9am_ist', label: 'Next morning 9 AM IST', scheduledAt: nextMorningIstMs },
    { id: 'call_4', slot: 'plus_24h', label: '+24 hours', scheduledAt: finishedAtMs + 24 * 3600_000 },
    { id: 'call_5', slot: 'plus_48h', label: '+48 hours', scheduledAt: finishedAtMs + 48 * 3600_000 },
    { id: 'call_6', slot: 'plus_72h', label: '+72 hours', scheduledAt: finishedAtMs + 72 * 3600_000 },
  ];

  raw.sort((a, b) => a.scheduledAt - b.scheduledAt);
  const scale = timeScale > 0 ? timeScale : 720;

  return raw.map((item) => ({
    ...item,
    formattedIst: formatIst(item.scheduledAt),
    delayRealMs: Math.max(0, item.scheduledAt - finishedAtMs),
    delaySimMs: Math.max(0, Math.round((item.scheduledAt - finishedAtMs) / scale)),
    lang,
    state: 'pending', // pending | ringing | green | amber | red | cancelled
  }));
}

/**
 * Watcher Agent: plans the 72-hour family check-in calls after the touchline check,
 * triggers hospital / coach SMS alerts on danger signs, and cancels remaining calls.
 * May emit only `plan`, `alert`, and `cancel`.
 */
export function createWatcherAgent({
  bus,
  getParentLang = () => 'en',
  timeScale = 720,
  clock = () => Date.now(),
}) {
  let schedule = [];
  const alerts = [];

  function handleDone(entry) {
    const { outcome, lang } = entry.payload;
    if (outcome === 'EMERGENCY') {
      const alert = {
        severity: 'EMERGENCY',
        target: 'hospital_108',
        message: 'Call 108 now — danger sign reported or unclear during touchline check.',
      };
      alerts.push(alert);
      bus.emit('Watcher', 'alert', alert);
    }

    const familyLang = getParentLang() || lang || 'en';
    const finishedAt = clock();
    schedule = computeFamilySchedule(finishedAt, familyLang, timeScale);
    bus.emit('Watcher', 'plan', {
      schedule: schedule.map((c) => ({
        id: c.id,
        slot: c.slot,
        label: c.label,
        scheduledAt: c.scheduledAt,
        delaySimMs: c.delaySimMs,
        lang: c.lang,
      })),
    });
  }

  function recordFamilyCallResult(callId, { status, reasons = [] }) {
    const target = schedule.find((c) => c.id === callId);
    if (!target) return { updated: false, cancelledIds: [] };
    if (target.state === 'cancelled') return { updated: false, cancelledIds: [] };

    target.state = status;
    target.reasons = reasons;
    target.answeredAt = formatIst(clock());

    if (status === 'red') {
      const alert = {
        severity: 'EMERGENCY',
        target: 'coach_sms',
        callId,
        message: `Coach SMS alert: parent reported a danger sign (${reasons[0] || 'emergency'}) during ${target.label} check-in. Family told to go to hospital now; remaining calls cancelled.`,
      };
      alerts.push(alert);
      bus.emit('Watcher', 'alert', alert);

      const cancelledIds = [];
      for (const call of schedule) {
        if (call.id !== callId && (call.state === 'pending' || call.state === 'ringing')) {
          call.state = 'cancelled';
          cancelledIds.push(call.id);
        }
      }
      if (cancelledIds.length > 0) {
        bus.emit('Watcher', 'cancel', {
          cancelledCallIds: cancelledIds,
          reason: `Danger sign reported on ${target.label} family call`,
        });
      }
      return { updated: true, cancelledIds, alert };
    }

    return { updated: true, cancelledIds: [] };
  }

  function ringNextPending() {
    const alreadyRinging = schedule.find((c) => c.state === 'ringing');
    if (alreadyRinging) return alreadyRinging;
    const next = schedule.find((c) => c.state === 'pending');
    if (!next) return null;
    next.state = 'ringing';
    return next;
  }

  bus.on('done', handleDone);

  return {
    getSchedule: () => schedule.map((c) => ({ ...c })),
    getAlerts: () => alerts.map((a) => ({ ...a })),
    ringNextPending,
    recordFamilyCallResult,
  };
}
