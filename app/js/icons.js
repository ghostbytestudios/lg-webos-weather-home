/* Dock app marks, drawn as SVG so they stay crisp at any size and can be
 * shown in brand colour or as a single engraved tone (graphite style).
 * Lettering is drawn with round strokes rather than fonts, so it looks the
 * same on the TV as in a browser. */
(function () {
  function svg(inner, vb) {
    return '<svg viewBox="' + (vb || '0 0 120 120') + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }
  function strokes(d, c, w) {
    return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }

  // Each mark gets (mono) → svg. mono is a colour string or null for brand colours.
  var MARKS = {
    youtube: function (m) {
      return svg(
        '<rect x="16" y="32" width="88" height="58" rx="17" fill="' + (m || '#ff0033') + '"/>' +
        '<path d="M52 47 L52 75 L76 61 Z" fill="' + (m ? '#111' : '#fff') + '"/>');
    },
    prime: function (m) {
      var c = m || '#1fa3ff';
      var word =
        'M9 47 V84 M9 58 A11 11 0 1 1 20 69 A11 11 0 0 1 9 58' +   // p
        ' M40 70 V47 M40 56 Q42 47 54 47' +                          // r
        ' M62 70 V47' +                                              // i
        ' M72 70 V47 M72 56 Q72 47 81 47 Q90 47 90 56 V70 M90 56 Q90 47 99 47 Q108 47 108 56 V70' + // m
        ' M116 58 H138 A11 11 0 1 0 134.5 66.5';                      // e
      return svg(
        '<g transform="translate(60 58) scale(0.66) translate(-73 -64)">' +
        strokes(word, c, 6) + '<circle cx="62" cy="37" r="4" fill="' + c + '"/>' +
        strokes('M18 88 Q76 108 132 86', c, 6) + strokes('M120 81 L132 86 L125 96', c, 6) +
        '</g>');
    },
    netflix: function (m) {
      var a = m || '#b20710', b = m || '#e50914';
      return svg(
        '<polygon points="38,22 51,22 51,98 38,98" fill="' + a + '"/>' +
        '<polygon points="69,22 82,22 82,98 69,98" fill="' + a + '"/>' +
        '<polygon points="38,22 51,22 82,98 69,98" fill="' + b + '"' + (m ? ' opacity=".85"' : '') + '/>');
    },
    hbomax: function (m) {
      var c = m || '#ffffff', acc = m || '#9b6bff';
      var hbo = 'M12 22 V50 M30 22 V50 M12 36 H30' +
        ' M42 22 V50 H52 A7 7 0 0 0 52 36 H42 M42 22 H51 A7 7 0 0 1 51 36';
      var max = 'M22 82 V66 M22 72 Q22 66 28 66 Q34 66 34 72 V82 M34 72 Q34 66 40 66 Q46 66 46 72 V82' +
        ' M64 66 V82 M64 74 A8 8 0 1 0 64 74.1' +
        ' M74 66 L88 82 M88 66 L74 82';
      return svg('<g transform="translate(60 60) scale(1.12) translate(-50 -52)">' +
        strokes(hbo, c, 6) + '<circle cx="77" cy="36" r="13" fill="none" stroke="' + c + '" stroke-width="6"/>' +
        strokes(max, acc, 5) + '</g>');
    },
    appletv: function (m) {
      var c = m || '#f5f5f7';
      var apple = 'M20 16 C14 12 4 14 4 28 C4 40 12 50 17 50 C19 50 20 48.5 22 48.5 C24 48.5 25 50 27 50' +
        ' C32 50 38 40 39 33 C34 31 32 27 32 23 C32 19 34 17 36 15.5 C33 12 29 12 26 13 C24 14 22 16 20 16 Z' +
        ' M20 12 C20 7 24 3 29 3 C29 8 25 12 20 12 Z';
      return svg('<g transform="translate(60 60) scale(1.05) translate(-43 -27)">' +
        '<path d="' + apple + '" fill="' + c + '"/>' +
        strokes('M52 16 V42 Q52 48 58 48 M46 25 H59', c, 6) +
        strokes('M64 25 L73 48 L82 25', c, 6) + '</g>');
    },
    hulu: function (m) {
      var c = m || '#1ce783';
      var d = 'M10 18 V56 M10 38 Q10 28 20 28 Q30 28 30 38 V56' +
        ' M40 28 V46 Q40 56 50 56 Q60 56 60 46 V28 M60 46 V56' +
        ' M70 18 V56' +
        ' M80 28 V46 Q80 56 90 56 Q100 56 100 46 V28 M100 46 V56';
      return svg('<g transform="translate(60 60) scale(0.86) translate(-55 -37)">' + strokes(d, c, 8) + '</g>');
    }
  };

  // Fallback for apps without a drawn mark: the label's initials in the app's colour.
  function monogram(text, colour) {
    var t = String(text || '?').slice(0, 2);
    return svg('<text x="60" y="' + (t.length > 1 ? 78 : 82) + '" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif"' +
      ' font-weight="700" font-size="' + (t.length > 1 ? 54 : 68) + '" fill="' + colour + '">' +
      t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>');
  }
  function initials(label) {
    var w = String(label || '').replace(/[^A-Za-z0-9+ ]/g, '').split(/\s+/).filter(Boolean);
    if (!w.length) return '?';
    if (w.length === 1) return w[0].charAt(0).toUpperCase() + (/\+$/.test(w[0]) ? '+' : w[0].charAt(1).toLowerCase());
    return (w[0].charAt(0) + w[1].charAt(0)).toUpperCase();
  }

  // name: a drawn mark, or an app object { icon, label, color, initials }.
  function mark(name, style) {
    var app = (name && typeof name === 'object') ? name : { icon: name };
    var mono = style === 'graphite' ? '#e9e6df' : null;
    var f = MARKS[app.icon];
    if (f) return f(mono);
    if (!app.label && !app.initials) return '';
    return monogram(app.initials || initials(app.label), mono || app.color || '#d8d8e0');
  }

  // LG-style house, for the TV Home button.
  function house(colour) {
    return svg(strokes('M22 58 L60 26 L98 58 M32 52 V94 H88 V52 M52 94 V70 H68 V94', colour || '#fff', 7));
  }

  // Brand colours, used by the aura style for the glow behind each mark.
  var GLOW = { youtube: '#ff0033', prime: '#1fa3ff', netflix: '#e50914',
               hbomax: '#7b4dff', appletv: '#c8c8d0', hulu: '#1ce783' };

  window.WHIcons = { mark: mark, house: house, glow: GLOW, names: Object.keys(MARKS) };
})();
