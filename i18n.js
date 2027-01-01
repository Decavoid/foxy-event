(function () {
  'use strict';

  const isArchive = window.location.search === '?archive=2026';
  const messages = {
    ru: {
      pageTitle: isArchive ? 'Ретро-марафон · Архив 2–4 октября 2026' : 'Ретро-марафон · 4–6 и 8–10 января 2027',
      description: isArchive ? 'Архив марафона 2–4 октября 2026. Участники, игры и расписание в вашем часовом поясе.' : 'Шесть дней любимых ретро-игр с FoxyShadow. Расписание марафона 4–6 и 8–10 января 2027 и трансляции на Twitch и YouTube.',
      skipLink: 'Перейти к расписанию',
      homeLabel: 'Ретро-марафон — главная',
      brand: 'Ретро<span class="accent">Марафон</span>',
      headerDate: isArchive ? '2–4 октября 2026' : '4–6 и 8–10 января 2027',
      navigation: 'Основная навигация',
      otherEvent: isArchive ? 'Марафон 2027' : 'Архив 2026',
      streamLink: 'Трансляция',
      languageLabel: 'Язык',
      darkTheme: 'Тёмная тема',
      enableDarkTheme: 'Включить тёмную тему',
      enableLightTheme: 'Включить светлую тему',
      viewSchedule: 'К расписанию',
      viewStream: isArchive ? 'Каналы трансляции' : 'Смотреть эфир',
      eventFacts: 'Об ивенте',
      durationLabel: 'Продолжительность марафона',
      hostLabel: 'Канал марафона',
      streamPlatforms: 'Площадки трансляций',
      timesPending: 'Время начала эфиров объявим позже',
      timePending: 'Время уточняется',
      timezoneNote: 'Время — в вашем часовом поясе',
      streamTitle: 'Прямая трансляция',
      streamDescription: 'Старые игры. Новая встреча. Смотри марафон вместе с FoxyShadow на Twitch и YouTube.',
      newTab: ' (откроется в новой вкладке)',
      broadcastLabel: 'Текущая и следующая игра',
      scheduleTitle: isArchive ? 'Архив игр' : 'Расписание',
      jumpCurrent: 'К текущей игре',
      jumpNext: 'К следующей игре',
      jumpLast: 'К последней игре',
      dayLabel: 'День марафона',
      searchLabel: 'Найти игру или участника',
      searchPlaceholder: 'Найти игру или участника…',
      platform: 'Платформа',
      allPlatforms: 'Все платформы',
      emptyTitle: 'Ничего не нашлось',
      emptyDescription: 'Попробуй другую игру, участника или платформу.',
      resetFilters: 'Сбросить фильтры',
      scheduleNote: 'Вкладки — дни программы марафона. Если местная дата начала игры отличается от дня программы, она указана рядом со временем.',
      closingTitle: 'Сохраняй расписание. Возвращайся за ностальгией.',
      closingDescription: 'Текущая игра подсвечивается автоматически. Время указано по расписанию и может отличаться от фактического эфира.',
      downloadSchedule: 'Расписание .txt (UTC+3)',
      footerTagline: 'Играем вместе. Как раньше.',
      backToTop: 'Наверх ↑',
      hourShort: 'ч',
      minuteShort: 'мин',
      dayShort: 'д',
      games: { one: 'игра', few: 'игры', many: 'игр', other: 'игры' },
      participants: { one: 'участник', few: 'участника', many: 'участников', other: 'участника' },
      platforms: { one: 'платформа', few: 'платформы', many: 'платформ', other: 'платформы' },
      days: { one: 'день', few: 'дня', many: 'дней', other: 'дня' },
      marathonDays: { one: 'день марафона', few: 'дня марафона', many: 'дней марафона', other: 'дня марафона' },
      unknownEndTime: 'Время окончания неизвестно',
      liveNow: 'Идёт сейчас',
      allDays: 'Все дни',
      streamActive: 'Марафон в прямом эфире',
      streamBefore: 'Сейчас не в эфире',
      streamEnded: 'Трансляция завершена',
      streamUnknown: 'Статус эфира неизвестен',
      joinStream: 'Присоединяйся к трансляции FoxyShadow.',
      nextStream: 'Следующий эфир — {date} в {time} по вашему времени.',
      lastEndMissing: 'Время окончания последней игры не указано.',
      marathonFinished: 'Марафон завершён. Спасибо всем, кто был с нами!',
      lastScheduledGame: 'ПОСЛЕДНЯЯ ЗАПЛАНИРОВАННАЯ ИГРА',
      currentGame: 'СЕЙЧАС ПО РАСПИСАНИЮ · ИГРА #{number}',
      unknownEnd: 'Окончание неизвестно',
      gameProgress: 'Время текущей игры',
      beforeTitle: 'Скоро нажмём START.',
      breakTitle: 'Эфир завершён.',
      beforeCopy: 'Марафон начнётся {date} в {time}. Выбирай, что посмотреть.',
      breakCopy: 'Сейчас перерыв. Вернёмся к началу следующей игры.',
      beforeEyebrow: 'ДО НАЧАЛА МАРАФОНА',
      breakEyebrow: 'МЕЖДУ ЭФИРАМИ',
      localTime: 'Местное время',
      nextLevel: 'СЛЕДУЮЩИЙ УРОВЕНЬ',
      finalLevel: 'ФИНАЛЬНЫЙ УРОВЕНЬ',
      finalTitle: 'Вот это марафон.',
      finalUnknown: 'Это последняя игра программы. Время её завершения не указано.',
      finalCopy: 'Впереди нет запланированных игр. Спасибо всем, кто был с нами!',
      currentAnnouncement: 'Сейчас по расписанию, игра #{number}: {participant}, {game}',
      unknownAnnouncement: 'Последняя запланированная игра: {participant}. Время окончания неизвестно.',
      rowNow: 'СЕЙЧАС',
      rowGame: 'ИГРА #{number}',
      rowUnknown: 'Окончание<br>неизвестно',
      rowPast: 'Игра завершена',
      rowUpcoming: 'Впереди',
      untilDate: 'до {date}',
      endMissing: 'конец не указан',
      tableCaption: 'Программа на {date}. Время в вашем часовом поясе.',
      timeColumn: 'Время · местное',
      gameColumn: 'Игра / участник',
      statusColumn: 'Статус',
      clockTitle: 'Ваше местное время · {zone}',
      gameRemaining: 'До конца игры {time}',
      streamRemaining: 'До начала эфира: {time}',
      nextRemaining: 'через {time}',
      localNotice: 'Локальный просмотр: используется сохранённая копия расписания. На сайте данные загружаются из Schedule.txt.',
      fallbackNotice: 'Не удалось обновить Schedule.txt. Показана сохранённая версия; повторим попытку через минуту.',
      unavailableStatus: 'Статус эфира недоступен',
      unavailableDescription: 'Не удалось загрузить расписание. Попробуй обновить страницу.',
      errorTitle: 'Не удалось загрузить расписание',
      errorCopy: 'Проверьте файл Schedule.txt и обновите страницу.',
      openSchedule: 'Открыть текстовое расписание'
    },
    en: {
      pageTitle: isArchive ? 'Retro Marathon · 2–4 October 2026 archive' : 'Retro Marathon · 4–6 and 8–10 January 2027',
      description: isArchive ? 'The 2–4 October 2026 marathon archive. Games, players and the schedule in your timezone.' : 'Six days of favourite retro games with FoxyShadow. The 4–6 and 8–10 January 2027 marathon schedule and streams on Twitch and YouTube.',
      skipLink: 'Skip to schedule',
      homeLabel: 'Retro Marathon — home',
      brand: 'Retro<span class="accent">Marathon</span>',
      headerDate: isArchive ? '2–4 October 2026' : '4–6 and 8–10 January 2027',
      navigation: 'Main navigation',
      otherEvent: isArchive ? '2027 marathon' : '2026 archive',
      streamLink: 'Stream',
      languageLabel: 'Language',
      darkTheme: 'Dark theme',
      enableDarkTheme: 'Switch to dark theme',
      enableLightTheme: 'Switch to light theme',
      viewSchedule: 'View schedule',
      viewStream: isArchive ? 'Stream channels' : 'Watch stream',
      eventFacts: 'About the event',
      durationLabel: 'Marathon length',
      hostLabel: 'Marathon channel',
      streamPlatforms: 'Streaming platforms',
      timesPending: 'Start times to be announced',
      timePending: 'Time to be announced',
      timezoneNote: 'All times in your timezone',
      streamTitle: 'Live stream',
      streamDescription: 'Old games. New memories. Join FoxyShadow for the marathon on Twitch and YouTube.',
      newTab: ' (opens in a new tab)',
      broadcastLabel: 'Current and next game',
      scheduleTitle: isArchive ? 'Game archive' : 'Schedule',
      jumpCurrent: 'Current game',
      jumpNext: 'Next game',
      jumpLast: 'Last game',
      dayLabel: 'Marathon day',
      searchLabel: 'Find a game or player',
      searchPlaceholder: 'Find a game or player…',
      platform: 'Platform',
      allPlatforms: 'All platforms',
      emptyTitle: 'No results found',
      emptyDescription: 'Try another game, player or platform.',
      resetFilters: 'Reset filters',
      scheduleNote: 'Tabs group games by marathon programme day. If a game starts on a different date in your timezone, that date appears beside its time.',
      closingTitle: 'Save the schedule. Come back for the nostalgia.',
      closingDescription: 'The current game is highlighted automatically. Times follow the schedule and may differ from the actual stream.',
      downloadSchedule: 'Schedule .txt (Russian, UTC+3)',
      footerTagline: 'Playing together. Just like old times.',
      backToTop: 'Back to top ↑',
      hourShort: 'h',
      minuteShort: 'min',
      dayShort: 'd',
      games: { one: 'game', other: 'games' },
      participants: { one: 'player', other: 'players' },
      platforms: { one: 'platform', other: 'platforms' },
      days: { one: 'day', other: 'days' },
      marathonDays: { one: 'marathon day', other: 'marathon days' },
      unknownEndTime: 'End time unknown',
      liveNow: 'On now',
      allDays: 'All days',
      streamActive: 'The marathon is live',
      streamBefore: 'Currently offline',
      streamEnded: 'The stream has ended',
      streamUnknown: 'Stream status unknown',
      joinStream: 'Join the FoxyShadow stream.',
      nextStream: 'Next stream: {date} at {time} in your timezone.',
      lastEndMissing: 'The last game has no scheduled end time.',
      marathonFinished: 'The marathon is over. Thanks to everyone who joined us!',
      lastScheduledGame: 'LAST SCHEDULED GAME',
      currentGame: 'ON NOW · GAME #{number}',
      unknownEnd: 'End time unknown',
      gameProgress: 'Current game progress',
      beforeTitle: 'Pressing START soon.',
      breakTitle: 'The stream has ended.',
      beforeCopy: 'The marathon starts on {date} at {time}. Pick something to watch.',
      breakCopy: 'We’re taking a break. See you at the start of the next game.',
      beforeEyebrow: 'BEFORE THE MARATHON',
      breakEyebrow: 'BETWEEN STREAMS',
      localTime: 'Local time',
      nextLevel: 'NEXT LEVEL',
      finalLevel: 'FINAL LEVEL',
      finalTitle: 'What a marathon.',
      finalUnknown: 'This is the last game in the programme. Its end time is not specified.',
      finalCopy: 'No more games are scheduled. Thanks to everyone who joined us!',
      currentAnnouncement: 'On now, game #{number}: {participant}, {game}',
      unknownAnnouncement: 'Last scheduled game: {participant}. End time unknown.',
      rowNow: 'ON NOW',
      rowGame: 'GAME #{number}',
      rowUnknown: 'End time<br>unknown',
      rowPast: 'Game finished',
      rowUpcoming: 'Upcoming',
      untilDate: 'until {date}',
      endMissing: 'end not specified',
      tableCaption: 'Programme for {date}. All times in your timezone.',
      timeColumn: 'Time · local',
      gameColumn: 'Game / player',
      statusColumn: 'Status',
      clockTitle: 'Your local time · {zone}',
      gameRemaining: '{time} left in this game',
      streamRemaining: 'Stream starts in: {time}',
      nextRemaining: 'in {time}',
      localNotice: 'Local preview: using a saved schedule. The website loads the latest data from Schedule.txt.',
      fallbackNotice: 'Could not update Schedule.txt. Showing the saved schedule; we’ll try again in a minute.',
      unavailableStatus: 'Stream status unavailable',
      unavailableDescription: 'Could not load the schedule. Try refreshing the page.',
      errorTitle: 'Could not load the schedule',
      errorCopy: 'Check Schedule.txt and refresh the page.',
      openSchedule: 'Open the schedule text (Russian, UTC+3)'
    }
  };

  const storageKey = 'retro-marathon-language';
  let language = 'ru';
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (Object.hasOwn(messages, saved)) language = saved;
  } catch {
    // Language switching also works when browser storage is unavailable.
  }

  function t(key, values = {}) {
    return messages[language][key].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
  }

  function plural(key, count) {
    const forms = messages[language][key];
    return forms[new Intl.PluralRules(language).select(count)] || forms.other;
  }

  function translatePage() {
    document.documentElement.lang = language;
    document.title = t('pageTitle');
    document.querySelector('meta[name="description"]').content = t('description');
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = t(element.dataset.i18n);
    }
    // HTML translations contain only trusted, static markup from this dictionary.
    for (const element of document.querySelectorAll('[data-i18n-html]')) {
      element.innerHTML = t(element.dataset.i18nHtml);
    }
    for (const attribute of ['aria-label', 'placeholder']) {
      for (const element of document.querySelectorAll('[data-i18n-' + attribute + ']')) {
        element.setAttribute(attribute, t(element.getAttribute('data-i18n-' + attribute)));
      }
    }
    document.getElementById('language-select').value = language;
  }

  function setLanguage(value, persist = true) {
    if (!Object.hasOwn(messages, value)) return;
    if (persist) {
      try { window.localStorage.setItem(storageKey, value); } catch { /* Keep the choice for this page. */ }
    }
    if (value === language) return;
    language = value;
    translatePage();
    window.dispatchEvent(new Event('retro-languagechange'));
  }

  window.RetroI18n = {
    isArchive,
    get language() { return language; },
    get locale() { return language === 'en' ? 'en-GB' : 'ru-RU'; },
    t, plural, setLanguage
  };
  translatePage();
  document.getElementById('language-control').hidden = false;
  document.getElementById('language-select').addEventListener('change', event => setLanguage(event.target.value));
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) setLanguage(event.newValue || 'ru', false);
  });
})();
