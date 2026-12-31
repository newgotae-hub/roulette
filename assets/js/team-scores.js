/* Shared input rules for the team generator and team balance worksheet.
   A plain decimal point always works, including exported numeric strings. */
(function (factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory;
  else window.TeamScore = factory(document.documentElement.lang);
})(function (lang) {
  'use strict';
  const decimal = new Intl.NumberFormat(lang || 'en').formatToParts(1.5)
    .find(part => part.type === 'decimal').value;
  const indian = /^hi(?:-|$)/i.test(lang);
  const turkish = /^tr(?:-|$)/i.test(lang);
  const digits = [0x0e50, 0x0966, 0x06f0, 0x0660];
  function normalizeDigits(raw) {
    return String(raw ?? '').trim()
      .replace(/[！-～]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
      .replace(/[٠-٩۰-۹०-९๐-๙]/g, c => {
        const code = c.charCodeAt(0);
        return String(code - digits.find(start => code >= start));
      });
  }
  function parseScore(raw, exponent = false) {
    let text = normalizeDigits(raw)
      // Arabic formatters can prefix a minus sign with a direction mark.
      .replace(/^[\u061c\u200e\u200f]+(?=[+−-])/, '')
      .replace(/[\u202f\u00a0]/g,' ')
      .replace(/−/g, '-');
    if (!text) return null;
    // Percent-formatted cells use the displayed score, not a fraction.
    // Turkish puts % after the sign and before the digits. Arabic sheets
    // can wrap the suffix in direction marks. Never join separated digits.
    if (turkish && /^[+-]?%/.test(text)) {
      text = text.replace(/^([+-]?)% *(?=\d)/, '$1');
    } else {
      text = text.replace(/ *[\u061c\u200e\u200f]?[%٪][\u061c\u200e\u200f]?$/, '');
    }
    if (text.includes('٬')) {
      if (!/^[+-]?\d{1,3}(?:٬\d{3})+(?:[٫.]\d+)?$/.test(text)) return NaN;
      text = text.replaceAll('٬', '');
    }
    text = text.replaceAll('٫', '.');
    if (/^[+-]?\d{1,3}(?: \d{3})+(?:[.,]\d+)?$/.test(text)) {
      text = text.replaceAll(' ', '').replace(',', '.');
    } else if (/^[+-]?\d{1,3}(?:\.\d{3})+,\d+$/.test(text)) {
      text = text.replaceAll('.', '').replace(',', '.');
    } else if (/^[+-]?\d{1,3}(?:,\d{3})+\.\d+$/.test(text) ||
               /^[+-]?\d{1,3}(?:,\d{3}){2,}$/.test(text) ||
               (indian && /^[+-]?\d{1,2}(?:,\d{2})+,\d{3}(?:\.\d+)?$/.test(text)) ||
               (decimal !== ',' && /^[+-]?[1-9]\d{0,2},\d{3}$/.test(text))) {
      text = text.replaceAll(',', '');
    } else {
      // A single comma is decimal in comma locales. 0,125 is never 125.
      if (/^[+-]?\d*,\d+(?:[eE][+-]?\d{1,3})?$/.test(text)) text = text.replace(',', '.');
    }
    if (!exponent && /[eE]/.test(text)) return NaN;
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d{1,3})?$/.test(text)) return NaN;
    const n = Number(text);
    return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? n : NaN;
  }
  // The balance worksheet is narrower than the generator. Validate both ends
  // of the transfer without restricting the original team or its exports.
  parseScore.balance = {
    plain: v => typeof v==='string' && v===v.trim() && v.length>0 && v.length<=300 && !/[\r\n\t]/.test(v),
    rating: v => Number.isFinite(v) && Math.abs(v)<=1000000
  };
  parseScore.normalizeDigits = normalizeDigits;
  return parseScore;
});
