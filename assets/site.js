(function () {
  var TG = 'andrey_digita_ai';
  var d = document;

  function openTg(text) {
    var a = d.createElement('a');
    a.href = 'https://t.me/' + TG + '?text=' + encodeURIComponent(text);
    a.target = '_blank';
    a.rel = 'noopener';
    d.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* price calculator */
  var calc = d.querySelector('.calc');
  if (calc) {
    var lang = calc.getAttribute('data-lang') || 'en';
    var cur = calc.getAttribute('data-cur') || 'usd';
    var inputs = Array.prototype.slice.call(calc.querySelectorAll('input[data-key]'));
    var by = {};
    inputs.forEach(function (i) { by[i.getAttribute('data-key')] = i; });
    var once = d.getElementById('sum-once');
    var month = d.getElementById('sum-month');
    var send = d.getElementById('sum-send');

    var money = function (n) {
      if (cur === 'usd') return '$' + n.toLocaleString('en-US');
      return n.toLocaleString('ru-RU').replace(/[  ]/g, ' ') + ' ₽';
    };
    var from = lang === 'ru' ? 'от ' : 'from ';
    var price = function (k) { return parseInt(by[k].getAttribute('data-price'), 10); };

    var update = function () {
      var funnel = by.funnel.checked;
      ['landing', 'bot'].forEach(function (k) {
        by[k].disabled = funnel;
        by[k].closest('.opt').classList.toggle('off', funnel);
        if (funnel) by[k].checked = false;
      });
      var total = 0;
      if (funnel) total = price('funnel');
      else {
        if (by.landing.checked) total += price('landing');
        if (by.bot.checked) total += price('bot');
      }
      once.textContent = total ? from + money(total) : '—';
      month.textContent = by.support.checked ? money(price('support')) : '—';
    };
    inputs.forEach(function (i) { i.addEventListener('change', update); });
    update();

    send.addEventListener('click', function () {
      var names = [];
      inputs.forEach(function (i) {
        if (i.checked) names.push(i.getAttribute('data-label'));
      });
      var head = lang === 'ru' ? 'Здравствуйте! Хочу рассчитать проект: ' : 'Hello! I would like a quote for: ';
      var none = lang === 'ru' ? 'пока не выбрал' : 'not selected yet';
      var tot = once.textContent;
      var txt = head + (names.length ? names.join(', ') : none) + (tot && tot !== '—' ? ' (' + tot + ')' : '');
      openTg(txt);
    });
  }

  /* contact form */
  var form = d.getElementById('lead-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ru = form.getAttribute('data-lang') === 'ru';
      var name = form.querySelector('[name=name]').value.trim();
      var sel = form.querySelector('[name=type]');
      var type = sel.options[sel.selectedIndex].textContent;
      var msg = form.querySelector('[name=msg]').value.trim();
      var t = (ru ? 'Здравствуйте! ' : 'Hello! ') +
        (name ? (ru ? 'Меня зовут ' : 'My name is ') + name + '. ' : '') +
        (ru ? 'Интересует: ' : 'I am interested in: ') + type + '.' + (msg ? ' ' + msg : '');
      openTg(t);
    });
  }

  /* quick Telegram buttons with a ready message */
  Array.prototype.forEach.call(d.querySelectorAll('[data-tg-text]'), function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      openTg(el.getAttribute('data-tg-text'));
    });
  });

  /* enrollment countdown */
  Array.prototype.forEach.call(d.querySelectorAll('[data-deadline]'), function (el) {
    var end = new Date(el.getAttribute('data-deadline') + 'T23:59:59');
    var days = Math.ceil((end - new Date()) / 86400000);
    var ru = el.getAttribute('data-lang') === 'ru';
    if (isNaN(days)) return;
    if (days < 0) el.textContent = ru ? 'набор закрыт' : 'enrollment closed';
    else if (days === 0) el.textContent = ru ? 'последний день' : 'last day';
    else if (ru) {
      var m10 = days % 10, m100 = days % 100;
      var w = (m10 === 1 && m100 !== 11) ? 'день' : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) ? 'дня' : 'дней';
      el.textContent = 'осталось ' + days + ' ' + w;
    } else el.textContent = days + (days === 1 ? ' day left' : ' days left');
  });
})();
