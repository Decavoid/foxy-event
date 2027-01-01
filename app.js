(function () {
  'use strict';

  const core = window.ScheduleCore;
  const i18n = window.RetroI18n;
  const config = i18n.isArchive ? window.RETRO_SCHEDULE.archive : window.RETRO_SCHEDULE;
  const t = i18n.t;
  const $ = id => document.getElementById(id);
  if (i18n.isArchive) {
    $('other-event').href = './index.html';
    $('schedule-download').href = './archive/2026-10.txt';
  }

  let clockFormat, timeFormat, dateFormat, shortDateFormat, weekdayFormat, programmeDateFormat;
  let schedule = null;
  let selectedDay = null;
  let manualDay = false;
  let state = null;
  let signature = '';
  let source = '';
  let loading = false;
  let noticeKey = '';
  let loadFailed = false;

  function configureFormats() {
    const locale = i18n.locale;
    clockFormat = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
    timeFormat = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    dateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' });
    shortDateFormat = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    // Programme headings are calendar dates, not instants to convert to local time.
    weekdayFormat = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'long' });
    programmeDateFormat = new Intl.DateTimeFormat(locale, { timeZone: 'UTC', day: 'numeric', month: 'long' });
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  }

  function participant(value) {
    return escape(value).replace(/@/g, '<span class="handle">@</span>');
  }

  function prettyParticipant(value) {
    return escape(value.replace(/@/g, ''));
  }

  function badge(slot) {
    return '<span class="platform-badge">' + escape(slot.platform) + '</span>' + (slot.tags.length ? '<span class="platform-tag">' + escape(slot.tags.join(' · ')) + '</span>' : '');
  }

  function duration(minutes) {
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return [hours ? hours + ' ' + t('hourShort') : '', rest ? rest + ' ' + t('minuteShort') : ''].filter(Boolean).join(' ') || '0 ' + t('minuteShort');
  }

  function countdown(milliseconds) {
    const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
    if (totalMinutes >= 1440) return Math.floor(totalMinutes / 1440) + ' ' + t('dayShort') + ' ' + Math.floor((totalMinutes % 1440) / 60) + ' ' + t('hourShort');
    return duration(totalMinutes);
  }

  function countdownClock(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const days = Math.floor(seconds / 86400);
    const time = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
    return (days ? days + ' ' + t('dayShort') + ' ' : '') + time.map(value => String(value).padStart(2, '0')).join(':');
  }

  function dateLabel(timestamp, short) {
    return (short ? shortDateFormat : dateFormat).format(timestamp);
  }

  function localDate(timestamp) {
    const date = new Date(timestamp);
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }

  function timezoneLabel(timestamp) {
    const offset = -new Date(timestamp).getTimezoneOffset();
    const minutes = Math.abs(offset) % 60;
    return 'UTC' + (offset === 0 ? '' : (offset > 0 ? '+' : '−') + Math.floor(Math.abs(offset) / 60) + (minutes ? ':' + String(minutes).padStart(2, '0') : ''));
  }

  function crossesLocalMidnight(slot) {
    return slot.end !== null && localDate(slot.start) !== localDate(slot.end);
  }

  function slotDateLabel(slot) {
    return dateLabel(slot.start, true) + (crossesLocalMidnight(slot) ? ' — ' + dateLabel(slot.end, true) : '');
  }

  function timeRange(slot) {
    return timeFormat.format(slot.start) + ' — ' + (slot.end === null ? '?' : timeFormat.format(slot.end));
  }

  function slotTimeMarkup(slot) {
    return '<time datetime="' + new Date(slot.start).toISOString() + '">' + escape(timeFormat.format(slot.start)) + '</time> — ' + (slot.end === null ? '<span aria-label="' + t('unknownEndTime') + '">?</span>' : '<time datetime="' + new Date(slot.end).toISOString() + '">' + escape(timeFormat.format(slot.end)) + '</time>');
  }

  function pluralGames(count) {
    return count + ' ' + i18n.plural('games', count);
  }

  function renderTabs() {
    if (!schedule.slots.length) return;
    function tab(value, text, label, live) {
      return '<button class="day-tab" type="button" data-day="' + value + '" aria-controls="schedule-content" aria-pressed="' + (selectedDay === value) + '" aria-label="' + escape(label) + '">' +
        escape(text) + (live ? '<span class="tab-live-dot" aria-hidden="true"></span>' : '') + '</button>';
    }
    $('day-tabs').innerHTML = tab('all', t('allDays'), t('allDays')) + schedule.days.map(day => {
      const date = programmeDateFormat.format(day.date);
      const live = state.current?.dayId === day.id;
      const label = date + ', ' + weekdayFormat.format(day.date) + (live ? ', ' + t('liveNow') : '');
      return tab(day.id, date, label, live);
    }).join('');
  }

  function renderStreamBanner() {
    const titles = {
      pending: 'streamTitle',
      active: 'streamActive',
      before: 'streamBefore',
      break: 'streamEnded',
      finished: 'streamEnded',
      unknown: 'streamUnknown'
    };
    $('stream-banner').dataset.state = state.phase;
    $('stream-status').textContent = t(titles[state.phase]);
    $('stream-description').textContent = state.current
      ? t('joinStream')
      : state.next
        ? t('nextStream', { date: dateLabel(state.next.start), time: timeFormat.format(state.next.start) })
        : state.open
          ? t('lastEndMissing')
          : t(state.phase === 'pending' ? 'streamDescription' : 'marathonFinished');
    $('stream-countdown').hidden = !!state.current || !state.next;
    $('stream-countdown').textContent = '';
  }

  function renderBroadcast() {
    renderStreamBanner();
    $('slot-announcement').textContent = state.current ? t('currentAnnouncement', { number: state.current.numberInDay, participant: state.current.participant, game: state.current.game }) : state.open ? t('unknownAnnouncement', { participant: state.open.participant }) : $('stream-status').textContent + '. ' + $('stream-description').textContent;
    $('jump-label').textContent = t(state.current ? 'jumpCurrent' : state.next ? 'jumpNext' : 'jumpLast');
    $('jump-live-dot').hidden = !state.current;
    $('jump-current').disabled = !state.focus;

    // The date board and stream banner cover the pre-announcement and archive views.
    const current = state.current || state.open;
    $('broadcast').hidden = !current && !state.next;
    if ($('broadcast').hidden) {
      $('broadcast').innerHTML = '';
      return;
    }
    const isUnknown = state.phase === 'unknown';
    let nowCard;
    if (current) {
      nowCard = '<article class="now-card ' + (isUnknown ? 'is-unknown' : 'is-live') + '"><p class="eyebrow"><span class="live-dot"></span><span>' + (isUnknown ? t('lastScheduledGame') : t('currentGame', { number: current.numberInDay })) + '</span></p><h2>' + prettyParticipant(current.participant) + '</h2><p class="now-game">' + escape(current.game) + '<span class="inline-platform">' + escape(current.platform) + '</span></p><div class="now-bottom"><span class="now-time">' + slotTimeMarkup(current) + ' <span class="muted">· ' + escape(slotDateLabel(current)) + '</span></span><span id="now-remaining">' + (isUnknown ? t('unknownEnd') : '') + '</span></div>' + (isUnknown ? '' : '<div class="now-progress" role="progressbar" aria-label="' + t('gameProgress') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="now-progress"></span></div>') + '</article>';
    } else {
      const titles = { before: 'beforeTitle', break: 'breakTitle' };
      const copy = { before: 'beforeCopy', break: 'breakCopy' };
      const eyebrows = { before: 'beforeEyebrow', break: 'breakEyebrow' };
      nowCard = '<article class="now-card is-idle"><p class="eyebrow">' + t(eyebrows[state.phase]) + '</p><h2>' + t(titles[state.phase]) + '</h2><p class="now-game">' + escape(t(copy[state.phase], { date: state.next ? dateLabel(state.next.start) : '', time: state.next ? timeFormat.format(state.next.start) : '' })) + '</p><div class="now-bottom"><span id="now-remaining"></span><span>' + t('localTime') + '</span></div></article>';
    }
    let nextCard;
    if (state.next) {
      const next = state.next;
      nextCard = '<article class="next-card"><div class="next-heading"><p class="eyebrow">' + t('nextLevel') + '</p><span id="next-countdown" class="next-countdown"></span></div><h3>' + prettyParticipant(next.participant) + '</h3><p class="next-game">' + escape(next.game) + '</p><div class="next-footer"><span class="next-time">' + escape(timeRange(next)) + (localDate(next.start) !== localDate(Date.now()) || crossesLocalMidnight(next) ? '<br>' + escape(slotDateLabel(next)) : '') + '</span><span>' + badge(next) + '</span></div></article>';
    } else if (state.pendingDay) {
      nextCard = '<article class="next-card"><p class="eyebrow">' + t('nextLevel') + '</p>' +
        '<h3>' + escape(programmeDateFormat.format(state.pendingDay.date)) + '</h3>' +
        '<p class="next-game">' + t('timePending') + '</p></article>';
    } else {
      nextCard = '<article class="next-card"><p class="eyebrow">' + t('finalLevel') + '</p>' +
        '<h3>' + t('finalTitle') + '</h3><p class="next-game">' + t(isUnknown ? 'finalUnknown' : 'finalCopy') + '</p>' +
        '<div class="next-footer"><span class="next-time">' + pluralGames(schedule.slots.length) + ' · ' +
        schedule.days.length + ' ' + i18n.plural('days', schedule.days.length) + '</span></div></article>';
    }
    $('broadcast').innerHTML = nowCard + nextCard;
  }

  function renderRow(slot, now) {
    const status = core.slotStatus(slot, state, now);
    const statusText = { active: '<span class="live-dot"></span><span>' + t('rowNow') + ' · ' + t('rowGame', { number: slot.numberInDay }) + '</span>', open: t('rowUnknown'), past: '<span class="status-check" aria-hidden="true">✓</span>' + t('rowPast'), upcoming: t('rowUpcoming') }[status];
    const sub = [];
    const differentDate = localDate(slot.start) !== slot.dayId;
    const crossesMidnight = crossesLocalMidnight(slot);
    if (differentDate) sub.push(dateLabel(slot.start, true));
    if (crossesMidnight) sub.push(t('untilDate', { date: dateLabel(slot.end, true) }));
    if (slot.duration !== null) sub.push(duration(slot.duration));
    else if (status !== 'open') sub.push(t('endMissing'));
    return '<tr id="' + slot.id + '" class="is-' + status + '" tabindex="-1"' + (status === 'active' ? ' aria-current="true"' : '') + '><td><span class="slot-time">' + slotTimeMarkup(slot) + '</span><span class="slot-subtime ' + (differentDate || crossesMidnight ? 'slot-date' : '') + '">' + escape(sub.join(' · ')) + '</span></td><td><div class="slot-game">' + escape(slot.game) + '</div><span class="slot-participant">' + participant(slot.participant) + '</span></td><td>' + badge(slot) + '</td><td><span class="slot-status">' + statusText + '</span></td></tr>';
  }

  function renderSchedule() {
    if (!schedule) return;
    const query = $('search').value;
    const platform = $('platform').value;
    const now = Date.now();
    const days = selectedDay === 'all' ? schedule.days : schedule.days.filter(day => day.id === selectedDay);
    let count = 0;
    const content = days.map(day => {
      const dayTitle = escape(programmeDateFormat.format(day.date));
      const weekday = escape(weekdayFormat.format(day.date));
      if (!day.slots.length && !query.trim() && platform === 'all') {
        return '<article class="date-card"><div><h3><time datetime="' + day.id + '">' + dayTitle + '</time></h3>' +
          '<p>' + weekday + '</p></div><span class="pending-time" aria-hidden="true">--:--</span>' +
          '<span class="sr-only">' + t('timePending') + '</span></article>';
      }
      const visible = core.filterSlots(day.slots, query, platform);
      if (!visible.length) return '';
      count += visible.length;
      return '<div class="day-group"><h3 class="day-group-title"><time datetime="' + day.id + '">' + dayTitle + '</time>' +
        '<span>' + weekday + '</span><span class="day-total">' + pluralGames(visible.length) + '</span></h3>' +
        '<table class="schedule-table"><caption class="sr-only">' + escape(t('tableCaption', { date: dayTitle })) + '</caption>' +
        '<thead class="sr-only"><tr><th scope="col">' + t('timeColumn') + '</th><th scope="col">' + t('gameColumn') +
        '</th><th scope="col">' + t('platform') + '</th><th scope="col">' + t('statusColumn') + '</th></tr></thead>' +
        '<tbody>' + visible.map(slot => renderRow(slot, now)).join('') + '</tbody></table></div>';
    }).join('');
    $('schedule-content').innerHTML = content;
    $('schedule-content').setAttribute('aria-busy', 'false');
    $('empty-state').hidden = !!content;
    $('result-count').textContent = pluralGames(count);
  }

  function tick() {
    const now = Date.now();
    $('clock').textContent = clockFormat.format(now);
    $('clock').dateTime = new Date(now).toISOString();
    $('clock-zone').textContent = timezoneLabel(now);
    $('clock-zone').title = t('clockTitle', { zone: clockFormat.resolvedOptions().timeZone });
    if (!schedule) return;
    state = core.getState(schedule, now);
    const newSignature = [state.phase, state.current?.id, state.open?.id, state.next?.id, localDate(now)].join('|');
    if (signature !== newSignature) {
      signature = newSignature;
      // Show the full programme until the marathon starts, then follow the current broadcast.
      if (!manualDay) selectedDay = ['active', 'break', 'unknown'].includes(state.phase) ? state.focus.dayId : 'all';
      renderTabs();
      renderBroadcast();
      renderSchedule();
    }
    if (state.current) {
      const progress = Math.max(0, Math.min(100, 100 * (now - state.current.start) / (state.current.end - state.current.start)));
      $('now-remaining').textContent = t('gameRemaining', { time: countdown(state.current.end - now) });
      $('now-progress').style.width = progress.toFixed(2) + '%';
      $('now-progress').parentElement.setAttribute('aria-valuenow', String(Math.floor(progress)));
    } else if (state.next) {
      const remaining = t('streamRemaining', { time: countdownClock(state.next.start - now) });
      $('stream-countdown').textContent = remaining;
      if (state.phase !== 'unknown') $('now-remaining').textContent = remaining;
    }
    if (state.next) $('next-countdown').textContent = t('nextRemaining', { time: countdown(state.next.start - now) });
  }

  function applySchedule(text) {
    if (text === source && schedule) return;
    const parsed = core.parseSchedule(text, config.year);
    schedule = parsed;
    loadFailed = false;
    source = text;
    signature = '';
    if (!schedule.slots.length || (selectedDay !== 'all' && !schedule.days.some(day => day.id === selectedDay))) {
      manualDay = false;
      selectedDay = null;
    }
    renderScheduleLabels();
    tick();
  }

  function renderScheduleLabels() {
    const oldPlatform = $('platform').value;
    $('platform').innerHTML = '<option value="all">' + t('allPlatforms') + '</option>' + schedule.platforms.map(platform => '<option value="' + escape(platform) + '">' + escape(platform) + '</option>').join('');
    $('platform').value = schedule.platforms.includes(oldPlatform) ? oldPlatform : 'all';
    const pending = schedule.slots.length === 0;
    const days = schedule.days.length;
    $('event-facts').dataset.pending = String(pending);
    $('day-count').textContent = pending ? days + ' ' + i18n.plural('days', days) : String(days).padStart(2, '0');
    $('day-count-label').textContent = pending ? t('durationLabel') : i18n.plural('marathonDays', days);
    $('schedule-time-note').textContent = t(pending ? 'timesPending' : 'timezoneNote');
    for (const id of ['schedule-toolbar', 'schedule-note', 'closing-note', 'jump-current']) $(id).hidden = pending;
    if (pending) $('search').value = '';
    $('slot-count').textContent = String(schedule.slots.length).padStart(2, '0');
    $('slot-count-label').textContent = i18n.plural('games', schedule.slots.length);
    $('participant-count').textContent = String(schedule.participantCount).padStart(2, '0');
    $('participant-label').textContent = i18n.plural('participants', schedule.participantCount);
    $('platform-count').textContent = String(schedule.platforms.length).padStart(2, '0');
    $('platform-count-label').textContent = i18n.plural('platforms', schedule.platforms.length);
  }

  function showNotice(key) {
    noticeKey = key;
    $('source-notice').textContent = key ? t(key) : '';
    $('source-notice').hidden = !key;
  }

  function renderLoadError() {
    $('stream-status').textContent = t('unavailableStatus');
    $('stream-description').textContent = t('unavailableDescription');
    $('broadcast').hidden = false;
    $('broadcast').innerHTML = '<div class="error-panel"><h3>' + t('errorTitle') + '</h3><p>' + t('errorCopy') + '</p><a href="./Schedule.txt">' + t('openSchedule') + ' ↗</a></div>';
    $('schedule-content').setAttribute('aria-busy', 'false');
    $('jump-current').disabled = true;
  }

  async function loadSchedule() {
    if (loading) return;
    loading = true;
    try {
      if (i18n.isArchive || window.location.protocol === 'file:') {
        applySchedule(config.sourceText);
        if (!i18n.isArchive) showNotice('localNotice');
      } else {
        const response = await fetch('./Schedule.txt', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const text = await response.text();
        applySchedule(text);
        showNotice('');
      }
    } catch (error) {
      if (!schedule && config.sourceText) {
        try {
          applySchedule(config.sourceText);
        } catch (fallbackError) {
          console.error('Schedule fallback:', fallbackError);
        }
      }
      if (schedule) {
        showNotice('fallbackNotice');
      } else {
        loadFailed = true;
        renderLoadError();
      }
      console.error('Schedule:', error);
    } finally {
      loading = false;
    }
  }

  function resetFilters() {
    $('search').value = '';
    $('platform').value = 'all';
    renderSchedule();
  }

  $('day-tabs').addEventListener('click', event => {
    const button = event.target.closest('[data-day]');
    if (!button) return;
    selectedDay = button.dataset.day;
    manualDay = true;
    // Keep focus on the button when changing days with the keyboard.
    for (const tab of $('day-tabs').querySelectorAll('[data-day]')) tab.setAttribute('aria-pressed', String(tab.dataset.day === selectedDay));
    renderSchedule();
  });
  $('search').addEventListener('input', renderSchedule);
  $('platform').addEventListener('change', renderSchedule);
  $('reset-filters').addEventListener('click', () => {
    resetFilters();
    $('search').focus();
  });
  $('jump-current').addEventListener('click', () => {
    if (!state?.focus) return;
    manualDay = state.phase === 'finished';
    selectedDay = state.focus.dayId;
    resetFilters();
    renderTabs();
    const row = $(state.focus.id);
    if (row) {
      row.focus({ preventScroll: true });
      row.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
      row.classList.remove('highlight-pulse');
      requestAnimationFrame(() => row.classList.add('highlight-pulse'));
    }
  });
  document.addEventListener('keydown', event => {
    const editable = event.target.closest('input, textarea, select, [contenteditable]');
    if (event.key === '/' && !$('schedule-toolbar').hidden && !editable && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      $('search').focus();
    }
    if (event.key === 'Escape' && event.target === $('search')) {
      $('search').value = '';
      renderSchedule();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      tick();
      loadSchedule();
    }
  });
  window.addEventListener('pageshow', tick);
  window.addEventListener('retro-languagechange', () => {
    configureFormats();
    signature = '';
    if (schedule) renderScheduleLabels();
    else if (loadFailed) renderLoadError();
    showNotice(noticeKey);
    tick();
  });
  configureFormats();
  loadSchedule();
  tick();
  setInterval(tick, 1000);
  setInterval(() => { if (!document.hidden) loadSchedule(); }, 60000);
})();
