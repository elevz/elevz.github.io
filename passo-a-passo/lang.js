(function () {
  var CHOICE_KEY = 'passo-a-passo.lang';
  var DISMISSED_KEY = 'passo-a-passo.lang-banner-dismissed';
  var MESSAGES = {
    pt: { text: 'Esta página também está disponível em português.', action: 'Ver em português', close: 'Fechar' },
    en: { text: 'This page is also available in English.', action: 'View in English', close: 'Close' },
    es: { text: 'Esta página también está disponible en español.', action: 'Ver en español', close: 'Cerrar' },
  };

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {}
  }

  function alternates() {
    var map = {};
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach(function (link) {
      var lang = link.getAttribute('hreflang').slice(0, 2).toLowerCase();
      if (link.getAttribute('hreflang') !== 'x-default') {
        map[lang] = new URL(link.href).pathname;
      }
    });
    return map;
  }

  var current = document.documentElement.lang.slice(0, 2).toLowerCase();
  var pages = alternates();
  var choice = read(CHOICE_KEY);

  if (choice && choice !== current && pages[choice]) {
    window.location.replace(pages[choice] + window.location.search + window.location.hash);
    return;
  }

  function preferredLanguage() {
    var languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < languages.length; i++) {
      var lang = languages[i].slice(0, 2).toLowerCase();
      if (MESSAGES[lang]) {
        return lang;
      }
    }
    return null;
  }

  function showBanner(lang) {
    var messages = MESSAGES[lang];
    var banner = document.createElement('div');
    banner.className = 'lang-banner';
    banner.setAttribute('role', 'note');
    banner.lang = lang;

    var text = document.createElement('span');
    text.textContent = messages.text;

    var link = document.createElement('a');
    link.href = pages[lang];
    link.hreflang = lang;
    link.textContent = messages.action;
    link.addEventListener('click', function () {
      write(CHOICE_KEY, lang);
    });

    var close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', messages.close);
    close.textContent = '×';
    close.addEventListener('click', function () {
      write(DISMISSED_KEY, '1');
      banner.remove();
    });

    banner.append(text, link, close);
    document.body.prepend(banner);
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-lang]').forEach(function (link) {
      link.addEventListener('click', function () {
        write(CHOICE_KEY, link.getAttribute('data-lang'));
      });
    });

    if (choice || read(DISMISSED_KEY)) {
      return;
    }
    var preferred = preferredLanguage();
    if (preferred && preferred !== current && pages[preferred]) {
      showBanner(preferred);
    }
  });
})();
