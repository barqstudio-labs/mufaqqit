const A = require('./app.js');
let pass = 0, fail = 0;
function eq(name, got, want) {
  if (JSON.stringify(got) === JSON.stringify(want)) pass++;
  else { fail++; console.log('FAIL ' + name + '\n  got : ' + JSON.stringify(got) + '\n  want: ' + JSON.stringify(want)); }
}
function t(amount, code, opts) {
  const p = A.parseAmount(amount, A.CURRENCIES[code].dec);
  return p && A.tafqitAmount(p, code, opts || { legal: true });
}

/* --- المحرّك: أرقام مجرّدة --- */
const U = ['جنيه', 'جنيهان', 'جنيهات', 'جنيهًا'];
eq('engine 0', A.tafqit(0), 'صفر');
eq('engine 3', A.tafqit(3, { Subject: U }), 'ثلاثة جنيهات');
eq('engine 11', A.tafqit(11, { Subject: U }), 'أحد عشر جنيهًا');
eq('engine 12', A.tafqit(12, { Subject: U }), 'اثنا عشر جنيهًا');
eq('engine 21', A.tafqit(21, { Subject: U }), 'واحد وعشرون جنيهًا');
eq('engine 100', A.tafqit(100, { Subject: U }), 'مائة جنيه');
eq('engine 300', A.tafqit(300, { Subject: U }), 'ثلاثمائة جنيه');
eq('engine 3000', A.tafqit(3000, { Subject: U }), 'ثلاثة آلاف جنيه');
eq('engine 1e6', A.tafqit(1000000, { Subject: U }), 'مليون جنيه');
eq('engine miah option', A.tafqit(300, { Subject: U, Miah: 'on' }), 'ثلاثمئة جنيه');
eq('engine arabic-indic input', A.tafqit('١٢', { Subject: U }), 'اثنا عشر جنيهًا');

/* --- طبقة العملات --- */
eq('EGP 12.50', t('12.50', 'EGP'), 'فقط اثنا عشر جنيهًا وخمسون قرشًا لا غير');
eq('EGP 1', t('1', 'EGP'), 'فقط جنيه واحد لا غير');
eq('EGP 2', t('2', 'EGP'), 'فقط جنيهان لا غير');
eq('EGP 0.50', t('0.50', 'EGP'), 'فقط خمسون قرشًا لا غير');
eq('EGP 1250', t('1250', 'EGP'), 'فقط ألف ومائتا وخمسون جنيهًا لا غير');
eq('SAR 1e6', t('1000000', 'SAR'), 'فقط مليون ريال لا غير');
eq('SAR 2', t('2', 'SAR'), 'فقط ريالان لا غير');
eq('AED 3', t('3', 'AED'), 'فقط ثلاثة دراهم لا غير');
eq('KWD 3 decimals', t('1234.567', 'KWD'), 'فقط ألف ومائتا وأربعة وثلاثون دينارًا وخمسمائة وسبعة وستون فلسًا لا غير');
eq('EGP zero', t('0', 'EGP'), 'فقط صفر جنيه لا غير');
eq('no legal', t('12.50', 'EGP', {}), 'اثنا عشر جنيهًا وخمسون قرشًا');

/* --- تحليل المدخل --- */
eq('parse arabic-indic', A.parseAmount('١٢٣٤٫٥٦', 2), { int: 1234, frac: 56, dec: 2 });
eq('parse thousands', A.parseAmount('1,234.56', 2), { int: 1234, frac: 56, dec: 2 });
eq('parse european', A.parseAmount('1 234,56', 2), { int: 1234, frac: 56, dec: 2 });
eq('parse rounding up', A.parseAmount('12.999', 2), { int: 13, frac: 0, dec: 2 });
eq('parse empty', A.parseAmount('', 2), null);
eq('parse letters', A.parseAmount('abc', 2), null);
eq('parse kwd 3dp', A.parseAmount('5.005', 3), { int: 5, frac: 5, dec: 3 });
eq('format arabic-indic', A.formatNumber(A.parseAmount('1250.5', 2), 'EGP'), '١٬٢٥٠٫٥٠');
eq('format small', A.formatNumber(A.parseAmount('12.5', 2), 'EGP'), '١٢٫٥٠');
eq('format kwd 3dp', A.formatNumber(A.parseAmount('5.005', 3), 'KWD'), '٥٫٠٠٥');

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
