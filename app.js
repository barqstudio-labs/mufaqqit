/* مُفقِّط — تفقيط المبالغ بالعربية (واجهة + عملات)
   المحرّك في tafqit.js (مستمد من مشروع tafqit، رخصة MIT). */
(function (root) {
  'use strict';
  var tafqit = (typeof require === 'function' && typeof module !== 'undefined') ? require('./tafqit.js') : root.tafqit;

  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

  /* صيغ اسم العملة: [مفرد، مثنى، جمع (3-10)، منصوب (11+) ] */
  var CURRENCIES = {
    EGP: { label: 'جنيه مصري', unit: ['جنيه', 'جنيهان', 'جنيهات', 'جنيهًا'], sub: ['قرش', 'قرشان', 'قروش', 'قرشًا'], dec: 2 },
    SAR: { label: 'ريال سعودي', unit: ['ريال', 'ريالان', 'ريالات', 'ريالًا'], sub: ['هللة', 'هللتان', 'هللات', 'هللةً'], dec: 2 },
    AED: { label: 'درهم إماراتي', unit: ['درهم', 'درهمان', 'دراهم', 'درهمًا'], sub: ['فلس', 'فلسان', 'فلوس', 'فلسًا'], dec: 2 },
    KWD: { label: 'دينار كويتي', unit: ['دينار', 'ديناران', 'دنانير', 'دينارًا'], sub: ['فلس', 'فلسان', 'فلوس', 'فلسًا'], dec: 3 },
    QAR: { label: 'ريال قطري', unit: ['ريال', 'ريالان', 'ريالات', 'ريالًا'], sub: ['درهم', 'درهمان', 'دراهم', 'درهمًا'], dec: 2 },
    JOD: { label: 'دينار أردني', unit: ['دينار', 'ديناران', 'دنانير', 'دينارًا'], sub: ['قرش', 'قرشان', 'قروش', 'قرشًا'], dec: 3 },
    USD: { label: 'دولار أمريكي', unit: ['دولار', 'دولاران', 'دولارات', 'دولارًا'], sub: ['سنت', 'سنتان', 'سنتات', 'سنتًا'], dec: 2 },
    EUR: { label: 'يورو', unit: ['يورو', 'يوروان', 'يوروات', 'يورو'], sub: ['سنت', 'سنتان', 'سنتات', 'سنتًا'], dec: 2 }
  };

  function toLatinDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return String(AR_DIGITS.indexOf(d)); });
  }

  /* يقبل: ١٢٣٤٫٥٦ / 1,234.56 / 1 234,56 / 12.5 */
  function parseAmount(raw, dec) {
    var s = toLatinDigits(String(raw == null ? '' : raw)).trim();
    if (!s) return null;
    s = s.replace(/[٬\s,]/g, function (ch) { return ch === ',' ? (s.indexOf('.') === -1 && s.indexOf(',') > -1 && s.split(',').length === 2 && s.split(',')[1].length <= (dec || 2) ? '.' : '') : ''; });
    s = s.replace(/[٫،]/g, '.');
    if (!/^\d*(\.\d*)?$/.test(s) || s === '' || s === '.') return null;
    var parts = s.split('.');
    var intPart = (parts[0] || '0').replace(/^0+(?=\d)/, '');
    var fracRaw = (parts[1] || '');
    var d = dec == null ? 2 : dec;
    var frac = fracRaw ? parseInt((fracRaw + '000').slice(0, d), 10) : 0;
    // تقريب بسيط: لو فيه أرقام بعد الخانة الأخيرة نقرّب لأقرب خانة
    if (fracRaw.length > d && +fracRaw.charAt(d) >= 5) frac += 1;
    var carry = 0;
    if (frac >= Math.pow(10, d)) { frac -= Math.pow(10, d); carry = 1; }
    var intNum = parseInt(intPart || '0', 10) + carry;
    return { int: intNum, frac: frac, dec: d };
  }

  function words(n, forms, opts) {
    if (n === 0) return '';
    if (n === 1) return forms[0] + ' واحد';
    if (n === 2) return forms[1];
    return tafqit(n, { Subject: forms, Miah: opts.miah, SplitHund: opts.splitHund, Billions: opts.billions, Comma: opts.comma });
  }

  function tafqitAmount(parsed, code, opts) {
    opts = opts || {};
    var cur = CURRENCIES[code] || CURRENCIES.EGP;
    var intWords = words(parsed.int, cur.unit, opts);
    var fracWords = words(parsed.frac, cur.sub, opts);
    var body;
    if (intWords && fracWords) body = intWords + ' و' + fracWords;
    else if (intWords) body = intWords;
    else if (fracWords) body = fracWords;
    else body = 'صفر ' + cur.unit[0];
    if (opts.legal) return 'فقط ' + body + ' لا غير';
    return body;
  }

  function toArabicDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); });
  }

  /* الرقم المنسّق بأرقام عربية هندية وفواصل عربية: ١٬٢٥٠٫٥٠ */
  function formatNumber(parsed, code) {
    var f = String(parsed.frac);
    while (f.length < parsed.dec) f = '0' + f;
    var grouped = String(parsed.int).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return toArabicDigits(grouped) + '٫' + toArabicDigits(f);
  }

  var API = { parseAmount: parseAmount, tafqitAmount: tafqitAmount, words: words, formatNumber: formatNumber, CURRENCIES: CURRENCIES, tafqit: tafqit };

  if (typeof module !== 'undefined' && module.exports) { module.exports = API; return; }
  root.MF = API;
  if (typeof document === 'undefined') return;

  /* ---------- الواجهة ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var amountEl = $('#amount'), curEl = $('#currency'), outEl = $('#words'), digitsEl = $('#digits');
  var legalEl = $('#legal'), miahEl = $('#miah'), splitEl = $('#splitHund'), billionsEl = $('#billions');
  var errEl = $('#err'), copyBtn = $('#btnCopy'), printBtn = $('#btnPrint');

  var order = ['EGP', 'SAR', 'AED', 'KWD', 'QAR', 'JOD', 'USD', 'EUR'];
  order.forEach(function (code) {
    var o = document.createElement('option');
    o.value = code; o.textContent = CURRENCIES[code].label + ' (' + code + ')';
    curEl.appendChild(o);
  });

  function opts() {
    return { legal: legalEl.checked, miah: miahEl.checked ? 'on' : '', splitHund: splitEl.checked ? 'on' : '', billions: billionsEl.checked ? 'on' : '', comma: false };
  }

  function render() {
    var code = curEl.value;
    var cur = CURRENCIES[code];
    var parsed = parseAmount(amountEl.value, cur.dec);
    if (!parsed) {
      outEl.textContent = 'اكتب مبلغًا صحيحًا، مثل 1250.50';
      errEl.textContent = amountEl.value.trim() ? 'الصيغة غير مفهومة. استخدم أرقامًا فقط، وعلامة عشرية واحدة.' : '';
      digitsEl.textContent = '—';
      return;
    }
    errEl.textContent = '';
    digitsEl.textContent = formatNumber(parsed, code) + ' ' + code;
    outEl.textContent = tafqitAmount(parsed, code, opts());
  }

  function flash(btn, txt) {
    var old = btn.textContent; btn.textContent = txt;
    setTimeout(function () { btn.textContent = old; }, 1300);
  }

  copyBtn.addEventListener('click', function () {
    var t = outEl.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { flash(copyBtn, 'تم النسخ'); }, function () { flash(copyBtn, 'تعذّر النسخ'); });
    } else { flash(copyBtn, 'تعذّر النسخ'); }
  });
  printBtn.addEventListener('click', function () { window.print(); });

  [amountEl, curEl, legalEl, miahEl, splitEl, billionsEl].forEach(function (el) {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-example]'), function (b) {
    b.addEventListener('click', function () { amountEl.value = b.dataset.example; render(); });
  });

  amountEl.value = '1250.50';
  render();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})(typeof window !== 'undefined' ? window : this);
