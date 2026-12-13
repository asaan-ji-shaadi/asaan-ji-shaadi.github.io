(function () {
  'use strict';
  var S = window.SITE, P = S.people, PH = S.photos, T = S.tags, EV = S.events;
  var BY = {}; P.forEach(function (p, i) { p.i = i; BY[p.s] = p; });
  var MEM = {}; (S.memorial || []).forEach(function (m) { MEM[m.s] = m; });
  var LOCK = window.LOCK || null; /* private link: only this one person's page */
  var UR = !!window.UR; /* this private page reads in Urdu instead of Sindhi */
  var app = document.getElementById('app');
  var $ = function (id) { return document.getElementById(id); };
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- language: Sindhi first, English on request ---------- */
  var LANG = 'sd';
  try {
    var lq = location.search.match(/[?&]lang=(sd|en)\b/);
    var ls = localStorage.getItem('shukriya-lang');
    LANG = lq ? lq[1] : (ls === 'en' ? 'en' : 'sd');
  } catch (e) {}
  function isSd() { return LANG === 'sd'; }
  function L(en, sd, ur) { if (LANG !== 'sd') return en; if (!UR) return sd; if (ur === undefined) { try { console.warn('UR missing: ' + sd); } catch (e) {} return sd; } return ur; }
  function U(sd, ur) { return UR ? ur : sd; }
  function LC() { return UR ? 'ur' : 'sd'; }
  function nm(p) { return isSd() ? (p.nsd || p.sn) : p.sn; }
  function nmShort(p) { return nm(p).split(' (')[0]; }
  function role(p) { return isSd() ? (p.tsd || '') : (p.t || ''); }
  function note(p) { return isSd() ? (p.notesd || p.note) : p.note; }
  function evName(e) { return isSd() ? e.sd : e.en; }
  function evDate(e) { return isSd() ? (e.dateSd || e.date) : e.date; }
  function evLine(e) { return isSd() ? (e.lineSd || e.line) : e.line; }
  function memName(m) { return isSd() ? (m.nsd || m.n) : m.n; }
  function photos(n) { return isSd() ? n + ' ' + (n === 1 ? U('تصوير', 'تصویر') : U('تصويرون', 'تصویریں')) : n + ' ' + (n === 1 ? 'photo' : 'photos'); }
  function sdAttr() { return isSd() ? ' lang="' + LC() + '" dir="rtl"' : ''; }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function thumb(i) { return 'p/t/' + PH[i][0] + '.jpg'; }
  function web(i) { return 'p/w/' + PH[i][0] + '.jpg'; }
  function face(p) { return 'p/f/' + p.s + '.jpg?v=3'; }
  function card(p) { return (isSd() ? (UR ? 'cards/ur/' : 'cards/sd/') : 'cards/') + p.s + '.jpg?v=3'; }
  var evPos = {}; (function () { var c = {}; PH.forEach(function (ph, i) { c[ph[1]] = (c[ph[1]] || 0) + 1; evPos[i] = c[ph[1]]; }); })();
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function dlName(i) { return 'Khalil-Shereen-' + EV[PH[i][1]].en.replace(/[^A-Za-z]+/g, '-').replace(/-+$/, '') + '-' + pad(evPos[i], 3) + '.jpg'; }
  function fmtTime(hm) {
    if (!hm) return '';
    var h = +hm.slice(0, 2), m = hm.slice(3, 5), h12 = h % 12 || 12;
    if (isSd()) return h12 + ':' + m + ' ' + (h < 4 ? 'رات' : h < 12 ? 'صبح' : h < 16 ? U('منجهند', 'دوپہر') : h < 19 ? 'شام' : 'رات');
    return h12 + ':' + m + ' ' + (h >= 12 ? 'pm' : 'am');
  }
  function tagsOf(i) { return T[i] || []; }
  function listJoin(a) { var and = isSd() ? U(' ۽ ', ' اور ') : ' and ', com = isSd() ? '، ' : ', '; return a.length < 2 ? a.join('') : a.slice(0, -1).join(com) + and + a[a.length - 1]; }
  function personURL(p) { if (LOCK) return here(); return location.protocol.indexOf('http') === 0 ? new URL(p.s, document.baseURI).href : S.base + p.s; }
  function here() { return location.href.split('#')[0]; }
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3200); }
  var ICON = {
    dl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg class="dir" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fwd: '<svg class="dir" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.4 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.4-.2z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    vid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 10.5l5-3v9l-5-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    zip: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5h3l1.6-2.2h6.8L17 8.5h3v10H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
  };
  function seal(cls) {
    return '<svg class="' + cls + '" viewBox="-62 -62 124 124" aria-hidden="true"><g fill="#1c1418"><circle r="52"/>' +
      [[0, -52], [20, -48], [37, -37], [48, -20], [52, 0], [48, 20], [37, 37], [20, 48], [0, 52], [-20, 48], [-37, 37], [-48, 20], [-52, 0], [-48, -20], [-37, -37], [-20, -48]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="8"/>'; }).join('') +
      '</g><circle r="43" fill="none" stroke="#b98a3e" stroke-width="1.2"/><circle r="37" fill="none" stroke="#f8f1e4" stroke-width="3.6" stroke-dasharray="0 7.75" stroke-linecap="round"/><circle r="29" fill="#8b1d20" stroke="#f8f1e4" stroke-width="1.6"/><text x="0" y="8.5" text-anchor="middle" font-family="Marcellus, Georgia, serif" font-size="24" fill="#f8f1e4">K<tspan font-size="15" dy="-1">&amp;</tspan>S</text></svg>';
  }
  function band(b) { return '<div class="band' + (b ? ' bottom' : '') + '" aria-hidden="true"></div>'; }
  function signBlock(fromKhalil) {
    if (isSd()) return '<div class="sign"><span class="with">' + U('پيار ۽ دعائن سان،', 'پیار اور دعاؤں کے ساتھ،') + '</span><span class="who-sd">' + (fromKhalil ? U('خليل', 'خلیل') : U('خليل ۽ شيرين', 'خلیل اور شیریں')) + '</span></div>';
    return '<div class="sign"><span class="with">With love and duas,</span><span class="who">' + (fromKhalil ? 'Khalil' : 'Khalil &amp; Shereen') + '</span></div>';
  }
  function pfTile(p, big) {
    var r = role(p);
    return '<a class="pf" href="#/p/' + p.s + '" data-name="' + esc((p.n + ' ' + p.sn + ' ' + (p.nsd || '') + ' ' + p.t).toLowerCase()) + '">' +
      '<span class="av"><img src="' + face(p) + '" alt="" loading="lazy" width="' + (big ? 132 : 84) + '" height="' + (big ? 132 : 84) + '"></span>' +
      '<b>' + esc(nm(p)) + '</b>' + (r ? '<small>' + esc(r) + '</small>' : '') + '</a>';
  }
  function chip(p, n) {
    return '<a class="chip" href="#/p/' + p.s + '"><img src="' + face(p) + '" alt="" loading="lazy" width="32" height="32"><span>' + esc(nm(p)) + '</span>' + (n ? '<em>' + n + '</em>' : '') + '</a>';
  }
  function topbar(backHref, backLabel) {
    if (LOCK) return '<div class="topbar"><span></span><span class="mark">' + (isSd() ? U('<b>خليل</b> ۽ <b>شيرين</b>', '<b>خلیل</b> اور <b>شیریں</b>') : '<b>K</b> &amp; <b>S</b>') + '</span></div>';
    return '<div class="topbar"><a class="crumb" href="' + backHref + '">' + ICON.back + '<span>' + esc(backLabel) + '</span></a>' +
      '<a class="mark" href="#/">' + (isSd() ? U('<b>خليل</b> ۽ <b>شيرين</b>', '<b>خلیل</b> اور <b>شیریں</b>') : '<b>K</b> &amp; <b>S</b>') + '</a></div>';
  }

  /* ---------- justified gallery ---------- */
  var galleries = [];
  function gallery(el, list) {
    var g = { el: el, list: list, w: 0 };
    galleries.push(g); layout(g);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button.open'); if (!b) return;
      openLB(list, +b.dataset.k);
    });
  }
  function layout(g) {
    var W = g.el.clientWidth; if (!W || W === g.w) return; g.w = W;
    var small = W < 560, H = small ? 128 : (W < 900 ? 180 : 220), gap = small ? 4 : 6;
    var html = '', row = [], sum = 0;
    function flush(last) {
      var h = (W - gap * (row.length - 1)) / sum;
      if (last && h > H * 1.25) h = H;
      html += '<div class="row">' + row.map(function (r) {
        var i = r.i, w = Math.floor(h * r.ar);
        var names = tagsOf(i).map(function (t) { return nm(P[t[0]]); });
        var alt = isSd() ? evName(EV[PH[i][1]]) + U(' جي تصوير', ' کی تصویر') + (names.length ? '، ' + listJoin(names) + U(' سان', ' کے ساتھ') : '') : EV[PH[i][1]].en + ' photo' + (names.length ? ' with ' + listJoin(names) : '');
        return '<div class="tile" style="width:' + w + 'px;height:' + Math.round(h) + 'px">' +
          '<button class="open" type="button" data-k="' + r.k + '" aria-label="' + esc(alt) + '"><img src="' + thumb(i) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async" width="' + PH[i][2] + '" height="' + PH[i][3] + '" onload="this.classList.add(\'in\')"></button>' +
          '<a class="dl" href="' + web(i) + '" download="' + dlName(i) + '" aria-label="' + L('Download this photo', 'هي تصوير ڊائونلوڊ ڪريو', 'یہ تصویر ڈاؤن لوڈ کریں') + '">' + ICON.dl + '</a></div>';
      }).join('') + '</div>';
      row = []; sum = 0;
    }
    g.list.forEach(function (i, k) {
      var ar = PH[i][2] / PH[i][3]; row.push({ i: i, k: k, ar: ar }); sum += ar;
      if (sum * H + gap * (row.length - 1) >= W) flush(false);
    });
    if (row.length) flush(true);
    g.el.innerHTML = html;
  }
  var rT; addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { galleries.forEach(layout); }, 150); });

  /* ---------- zip download ---------- */
  var zipLib;
  function loadZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    if (zipLib) return zipLib;
    zipLib = new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'js/jszip.min.js'; s.onload = function () { res(window.JSZip); }; s.onerror = rej; document.head.appendChild(s); });
    return zipLib;
  }
  function saveBlob(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  function zipDownload(list, name, btn, prog) {
    if (btn.disabled) return;
    var label = btn.querySelector('span').textContent; btn.disabled = true;
    function say(s) { if (prog) prog.textContent = s; }
    loadZip().then(function (JSZip) {
      var zip = new JSZip(), done = 0, q = list.slice(), fail = 0;
      function worker() {
        var i = q.shift(); if (i === undefined) return Promise.resolve();
        return fetch(web(i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
          .then(function (b) { zip.file(dlName(i), b, { binary: true }); }, function () { fail++; })
          .then(function () { done++; say(L('Collecting photos: ' + done + ' of ' + list.length, 'تصويرون گڏ ٿي رهيون آهن: ' + list.length + ' مان ' + done, 'تصویریں جمع ہو رہی ہیں: ' + list.length + ' میں سے ' + done)); return worker(); });
      }
      return Promise.all([worker(), worker(), worker(), worker()]).then(function () {
        if (fail === list.length) throw new Error('none');
        say(L('Packing the zip...', 'زپ تيار ٿي رهي آهي...', 'زپ تیار ہو رہی ہے...'));
        return zip.generateAsync({ type: 'blob', compression: 'STORE' });
      }).then(function (blob) { saveBlob(blob, name); say(L('Done. Check your downloads.', 'ٿي ويو. پنهنجا ڊائونلوڊ ڏسو.', 'ہو گیا۔ اپنے ڈاؤن لوڈز دیکھیں۔')); });
    }).catch(function () {
      say('');
      toast(location.protocol === 'file:' ? L('Zip downloads work once the site is online. Single photos download fine.', 'زپ ڊائونلوڊ سائيٽ آن لائن هجڻ تي ڪم ڪندي. هڪ هڪ تصوير ڊائونلوڊ ٿي سگهي ٿي.', 'زپ ڈاؤن لوڈ سائٹ آن لائن ہونے پر کام کرے گا۔ ایک ایک تصویر ڈاؤن لوڈ ہو سکتی ہے۔') : L('Something went wrong. Please try again.', 'ڪجهه غلط ٿي ويو. مهرباني ڪري ٻيهر ڪوشش ڪريو.', 'کچھ غلط ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔'));
    }).then(function () { btn.disabled = false; btn.querySelector('span').textContent = label; });
  }
  function zipButtons(list, base) {
    var CH = 100, parts = [];
    if (list.length <= 120) parts.push([list, L('Download all ' + list.length + ' photos', 'سڀ ' + list.length + ' تصويرون ڊائونلوڊ ڪريو', 'ساری ' + list.length + ' تصویریں ڈاؤن لوڈ کریں'), base + '.zip']);
    else for (var s = 0; s < list.length; s += CH) {
      var e = Math.min(list.length, s + CH);
      parts.push([list.slice(s, e), L((s + 1) + ' to ' + e, (s + 1) + ' کان ' + e, (s + 1) + ' سے ' + e), base + ' (' + (s + 1) + '-' + e + ').zip']);
    }
    return parts;
  }
  function renderZip(host, list, base, solid) {
    var parts = zipButtons(list, base);
    if (parts.length === 1) host.innerHTML = '<button class="btn' + (solid ? ' solid' : '') + '" type="button" data-z="0">' + ICON.zip + '<span>' + parts[0][1] + '</span></button>';
    else host.innerHTML = '<div class="parts"><span class="parts-cap">' + L('Download all ' + list.length + ' photos, in zips of 100', 'سڀ ' + list.length + ' تصويرون ڊائونلوڊ ڪريو، 100 جي زپ ۾', 'ساری ' + list.length + ' تصویریں ڈاؤن لوڈ کریں، 100 کی زپ میں') + '</span><div class="parts-row">' +
      parts.map(function (pt, k) { return '<button class="btn sm' + (k === 0 && solid ? ' solid' : '') + '" type="button" data-z="' + k + '">' + ICON.dl + '<span>' + pt[1] + '</span></button>'; }).join('') + '</div></div>';
    var prog = host.parentNode.querySelector('.prog');
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-z]'); if (!b) return; var pt = parts[+b.dataset.z]; zipDownload(pt[0], pt[2], b, prog); });
  }

  /* ---------- views ---------- */
  function viewHome() {
    var total = PH.length;
    var groups = S.groups.map(function (g) {
      if (!g[2].length) return '';
      var big = g[0] === 'couple';
      var inner = g[2].map(function (s) {
        if (Array.isArray(s)) return '<div class="pair">' + pfTile(BY[s[0]]) + '<span class="amp" aria-hidden="true">' + (isSd() ? '۽' : '&amp;') + '</span>' + pfTile(BY[s[1]]) + '</div>';
        return pfTile(BY[s], big);
      }).join('');
      return '<div class="grp" data-g="' + g[0] + '"><h3>' + esc(isSd() ? (g[3] || g[1]) : g[1]) + '</h3><div class="faces' + (big ? ' big' : ' flow') + '">' + inner + '</div></div>';
    }).join('');
    var chapters = EV.map(function (e) {
      return '<a class="ch" href="#/c/' + e.id + '"><span class="arch"><img src="' + web(e.cover) + '" alt="" loading="lazy"><span class="num">' + photos(e.n) + '</span></span>' +
        '<span class="sd' + (e.naskh ? ' naskh' : '') + '" lang="sd" dir="rtl">' + e.sd + '</span>' + (isSd() ? '' : '<h3>' + esc(e.en) + '</h3>') + '<span class="date">' + esc(evDate(e)) + '</span></a>';
    }).join('');
    var drive = S.drive ? '<a class="btn" href="' + esc(S.drivePhotos) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>' + L('All photos, full quality', 'سڀ تصويرون، پوري ڪوالٽي ۾') + '</span></a><a class="btn" href="' + esc(S.driveVideos) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>' + L('All videos', 'سڀ وڊيوز') + '</span></a>' : '';
    var poem = isSd()
      ? '<p>ڪي ڏينهن رڳو هڪ ڀيرو ايندا آهن،</p><p>پر سدائين لاءِ دل ۾ رهجي ويندا آهن.</p><p>اسان جو اهو ڏينهن اسان سان گڏ ملهائڻ لاءِ مهرباني،</p><p class="hl">۽ ايتريون يادون ڏيڻ لاءِ، جيڪي سدائين سانڍي رکنداسين.</p>'
      : '<p>Some days are lived once,</p><p>and kept forever.</p><p>Thank you for living ours with us,</p><p class="hl">and for giving us so much to keep.</p>';
    var letter = isSd()
      ? '<p class="salaam">السلام عليڪم،</p>' +
        '<p>ٽي ڏينهن، چار محفلون، ۽ ايترو پيار جو سنڀالي نه سگهون. اوهان پري پري کان آيا، اسان لاءِ دعائون ڪيون، سڀني کي کاڌو کارايو، خوشيءَ ۾ نچيا، ۽ ڪلاڪن جا ڪلاڪ فون کڻي بيٺا رهيا ته جيئن ڪا به گهڙي وسري نه وڃي.</p>' +
        '<p>ان ڏينهن اسين اوهان سڀني جا ٿورا چڱيءَ طرح مڃي نه سگهياسين، تنهنڪري هي صفحو ٺاهيوسين. هيٺ اهي سڀ تصويرون آهن جيڪي اسين گڏ ڪري سگهياسين، ڪل ' + total + '، ۽ هر ان شخص لاءِ هڪ الڳ صفحو جنهن کي اسين سڃاڻي سگهياسين. پنهنجو چهرو ڳوليو، پنهنجو صفحو کوليو، ۽ پنهنجون تصويرون گهر کڻي وڃو. اهي اوهان جون آهن.</p>' +
        '<div class="sign"><span class="with">پيار ۽ دعائن سان،</span><span class="who-sd">خليل ۽ شيرين</span></div>'
      : '<p class="salaam">Assalam-o-Alaikum,</p>' +
        '<p>Three days, four gatherings, and more love than we know what to do with. You came from near and far, you prayed for us, you fed everyone, you danced, and you held your phones up for hours so that nothing would be forgotten.</p>' +
        '<p>We could not thank every one of you properly on the day, so we made this instead. Below is every photo we could gather, ' + total + ' of them, and a page for everyone we could recognise. Find your face, open your page, and take your photos home. They are yours to keep.</p>' +
        '<div class="sign"><span class="with">With love and duas,</span><span class="who">Khalil &amp; Shereen</span><span class="who-sd naskh" lang="sd" dir="rtl">خليل ۽ شيرين</span></div>';
    return band() + '<div class="view">' +
      '<section class="hero">' +
        '<p class="hamd" lang="ar" dir="rtl">الْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ</p>' +
        '<h1 class="big-sd" lang="sd" dir="rtl">اوهان جي مهرباني</h1>' +
        '<p class="big-en">' + L('Thank you, from the bottom of our hearts', 'دل جي گهراين سان') + '</p>' +
        (S.drivePhotos ? '<div class="dl-top"><a class="btn solid big" href="' + esc(S.drivePhotos) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>' + L('Download all photos', 'سڀ تصويرون ڊائونلوڊ ڪريو') + '</span></a>' +
          '<a class="btn solid big" href="' + esc(S.driveVideos) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>' + L('Download all videos', 'سڀ وڊيوز ڊائونلوڊ ڪريو') + '</span></a>' +
          '<small>' + L('Full quality, straight from our Google Drive. Every photo and video, from every phone.', 'پوري ڪوالٽي ۾، سڌو اسان جي گوگل ڊرائيو تان. هر فون جي هر تصوير ۽ وڊيو.') + '</small></div>' : '') +
        '<div class="couple-photo"><img src="p/w/PXL-20261122-134316809.jpg" alt="' + L('Khalil and Shereen at home on the evening of the Rukhsati', 'خليل ۽ شيرين، رخصتي واري شام گهر ۾') + '"></div>' +
        '<figure class="poem">' + poem + '</figure>' +
        '<div class="letter">' + letter + '</div>' +
        '<div class="cd"><div class="cap">' + L('Counting our blessings', 'اسان جون نعمتون') + '</div><div class="count">' +
          '<div><b>3</b><span>' + L('Days', 'ڏينهن') + '</span></div><div><b>4</b><span>' + L('Gatherings', 'محفلون') + '</span></div><div><b>' + total + '</b><span>' + L('Photos', 'تصويرون') + '</span></div><div><b>' + P.length + '</b><span>' + L('Faces named', 'سڃاتل چهرا') + '</span></div>' +
        '</div></div>' +
      '</section>' +
      '<section class="sec" id="find"><div class="sec-head"><span class="kicker">' + L('A page for everyone', 'هر ڪنهن لاءِ هڪ صفحو') + '</span><h2>' + L('Find yourself', 'پاڻ کي ڳوليو') + '</h2><div class="rule" aria-hidden="true"></div><p>' + L('Tap your face to open your own page, with every photo you are in, ready to download.', 'پنهنجي چهري تي ڪلڪ ڪريو ۽ پنهنجو صفحو کوليو، جتي اوهان جون سڀ تصويرون ڊائونلوڊ لاءِ تيار آهن.') + '</p></div>' +
        '<div class="search">' + ICON.search + '<input id="q" type="search" placeholder="' + L('Type your name', 'پنهنجو نالو لکو') + '" autocomplete="off" aria-label="' + L('Search by name', 'نالي سان ڳوليو') + '"></div>' +
        groups + '<p class="nobody" id="nobody" hidden>' + L('No one by that name. Try the chapters below, you are in there somewhere.', 'هن نالي سان ڪو به ناهي. هيٺ ڏنل باب ڏسو، اوهان انهن ۾ ڪٿي نه ڪٿي ضرور آهيو.') + '</p>' +
        '<div class="everyone"><b>' + L('Not on the wall?', 'پنهنجو چهرو نه مليو؟') + '</b><p>' + L('You are still in here. Some faces were too small or too busy dancing for us to catch. Look through the chapters below, every single photo is yours to download.', 'اوهان پوءِ به هتي آهيو. ڪي چهرا ننڍا هئا يا خوشيءَ ۾ ايترا مصروف هئا جو اسين سڃاڻي نه سگهياسين. هيٺ ڏنل باب ڏسو، هر تصوير اوهان جي آهي، ڊائونلوڊ ڪري سگهو ٿا.') + '</p></div>' +
      '</section>' +
      '<section class="sec" id="chapters"><div class="sec-head"><span class="kicker">' + L('Every photo, in order', 'هر تصوير، ترتيب سان') + '</span><h2>' + L('The four chapters', 'چار باب') + '</h2><div class="rule" aria-hidden="true"></div></div>' +
        '<div class="chapters">' + chapters + '</div>' + (drive ? '<div class="bar" style="margin-top:30px">' + drive + '</div>' : '') +
      '</section>' +
      '<section class="sec" id="shuffle"><div class="shuffle"><button class="ph" type="button" id="shPh" aria-label="' + L('Open this photo', 'هي تصوير کوليو') + '"><img id="shImg" alt=""></button>' +
        '<div class="txt"><span class="kick">' + L('A memory, at random', 'ڪا به هڪ ياد') + '</span><h3 id="shT"></h3><span class="meta" id="shM"></span><div class="chips" id="shW"></div>' +
        '<button class="btn solid" type="button" id="shNext"><span>' + L('Show me another', 'ٻي ڏيکاريو') + '</span></button></div></div></section>' +
      '<section class="sec" id="remember"><div class="remember">' +
        '<svg class="lamp" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c3 5 5 8 5 11.5a5 5 0 0 1-10 0C19 14 21 11 24 6z" fill="#b98a3e"/><path d="M24 12c1.4 2.4 2.2 3.8 2.2 5.4a2.2 2.2 0 0 1-4.4 0c0-1.6.8-3 2.2-5.4z" fill="#f8f1e4"/><path d="M8 27h32c-1.6 7-8 12-16 12S9.6 34 8 27z" fill="#8b1d20"/><path d="M14 41h20" stroke="#8b1d20" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="31" r="1.4" fill="#f8f1e4"/><circle cx="24" cy="33" r="1.4" fill="#f8f1e4"/><circle cx="32" cy="31" r="1.4" fill="#f8f1e4"/></svg>' +
        '<span class="kicker-s">' + L('In loving memory', 'پياري ياد ۾') + '</span>' +
        '<p class="dua" lang="ar" dir="rtl">إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>' +
        '<p>' + L('Our wedding sat between two goodbyes. We lost our Parnani, Jee Jee, the week before, and Mama Hameed the week after. They are part of this story too.', 'اسان جي شادي ٻن جدائين جي وچ ۾ ٿي. شادي کان هڪ هفتو اڳ اسان جي پرناني، جي جي، اسان کان وڇڙي ويون، ۽ هڪ هفتو پوءِ ماما حميد. اهي به هن ڪهاڻيءَ جو حصو آهن.') + '</p>' +
        '<div class="memcards">' + (S.memorial || []).map(function (m) {
          return '<a class="memcard" href="#/m/' + m.s + '"><span class="mring"><img src="p/m/' + m.s + '.jpg" alt="" loading="lazy"></span><b>' + esc(memName(m)) + '</b><small>' + esc(isSd() ? m.shortSd : m.short) + '</small></a>';
        }).join('') + '</div>' +
        '<small>' + L('Please remember them in your prayers.', 'مهرباني ڪري کين پنهنجي دعائن ۾ ياد رکجو.') + '</small>' +
      '</div></section>' +
      '<section class="sec" id="roll"><div class="roll-cta"><span class="kicker">' + L('The end, and the beginning', 'پڄاڻي، ۽ نئين شروعات') + '</span><h2>' + L('Roll the credits', 'سڀني جا نالا') + '</h2><p>' + L('Every name, in lights. Turn the sound up.', 'فلم جي آخر وانگر، هر نالو روشنين ۾. آواز وڌايو.') + '</p><a class="btn" href="#/credits"><span>' + L('Play the credits', 'نالا هلايو') + '</span></a></div></section>' +
      '<footer class="foot">' + seal('seal-s') + '<span class="who">' + L('Khalil &amp; Shereen', 'خليل ۽ شيرين') + '</span><span>' + L('Made with love in Sukkur, November 2026', 'سکر ۾ پيار سان ٺهيل، نومبر 2026') + '</span>' +
        '<a class="btn" href="' + L('../en/', '../') + '" target="_blank" rel="noopener"><span>' + L('See the invitation that started it all', 'اها دعوت ڏسو جتان سڀ ڪجهه شروع ٿيو') + '</span></a></footer>' +
    '</div>' + band(true);
  }
  function afterHome() {
    var q = $('q');
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase(), any = false;
      document.querySelectorAll('.grp').forEach(function (g) {
        var vis = 0; g.querySelectorAll('.pf').forEach(function (a) { var m = !v || a.dataset.name.indexOf(v) >= 0; a.classList.toggle('hide', !m); if (m) vis++; });
        g.querySelectorAll('.pair').forEach(function (pr) { pr.classList.toggle('solo', !!v); pr.hidden = !pr.querySelector('.pf:not(.hide)'); });
        g.hidden = !vis; if (vis) any = true;
      });
      $('nobody').hidden = any;
    });
    var pool = PH.map(function (_, i) { return i; }).filter(function (i) { return tagsOf(i).length; });
    var cur;
    function shuffle() {
      var i = pool[Math.floor(Math.random() * pool.length)]; if (i === cur) i = pool[(pool.indexOf(i) + 1) % pool.length]; cur = i;
      var img = $('shImg'); img.style.opacity = 0;
      var n = new Image(); n.onload = function () { img.src = n.src; img.alt = evName(EV[PH[i][1]]); img.style.opacity = 1; }; n.src = web(i);
      $('shT').textContent = evName(EV[PH[i][1]]);
      $('shM').textContent = [evDate(EV[PH[i][1]]).split(' · ')[0], fmtTime(PH[i][6])].filter(Boolean).join(' · ');
      $('shW').innerHTML = tagsOf(i).map(function (t) { return chip(P[t[0]]); }).join('');
    }
    shuffle();
    $('shNext').onclick = shuffle;
    $('shPh').onclick = function () { openLB(PH.map(function (_, i) { return i; }), cur); };
  }

  function viewChapter(id) {
    var ei = EV.findIndex(function (e) { return e.id === id; }); if (ei < 0) return null;
    var e = EV[ei], list = [];
    PH.forEach(function (p, i) { if (p[1] === ei) list.push(i); });
    var prev = EV[ei - 1], next = EV[ei + 1];
    return {
      html: band() + topbar('#/', L('Home', 'گهر')) + '<div class="view">' +
        '<header class="ch-head"><span class="sd' + (e.naskh ? ' naskh' : '') + '" lang="sd" dir="rtl">' + e.sd + '</span>' + (isSd() ? '' : '<h1>' + esc(e.en) + '</h1>') + '<span class="date">' + esc(evDate(e)) + ' · ' + photos(list.length) + '</span><p>' + esc(evLine(e)) + '</p></header>' +
        (e.dv ? '<div class="bar ch-drive"><a class="btn solid" href="' + esc(e.dv) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>' + L('Watch the ' + esc(e.en) + ' videos', esc(e.sd) + ' جون وڊيوز ڏسو') + '</span></a><a class="btn" href="' + esc(e.dp) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>' + L('Full-quality photos', 'پوري ڪوالٽي جون تصويرون') + '</span></a></div>' : '') +
        '<div><div class="bar" id="zipHost"></div><p class="prog" style="text-align:center;margin:-10px 0 18px"></p></div>' +
        '<div class="gal" id="gal"></div>' +
        '<nav class="next-ch">' + (prev ? '<a class="crumb" href="#/c/' + prev.id + '">' + ICON.back + '<span>' + esc(evName(prev)) + '</span></a>' : '<span></span>') +
          (next ? '<a class="crumb" href="#/c/' + next.id + '"><span>' + esc(evName(next)) + '</span>' + ICON.fwd + '</a>' : '<a class="crumb" href="#/credits"><span>' + L('Roll the credits', 'سڀني جا نالا') + '</span>' + ICON.fwd + '</a>') + '</nav>' +
      '</div>' + band(true),
      after: function () { gallery($('gal'), list); renderZip($('zipHost'), list, 'Khalil & Shereen - ' + e.en, true); },
      list: list
    };
  }

  function viewPerson(slug) {
    var p = BY[slug] || BY[{ 'friend-29': 'hakim-ali-shah' }[slug]]; if (!p) return null;
    var list = p.ph, n = list.length;
    var evs = EV.filter(function (e, ei) { return list.some(function (i) { return PH[i][1] === ei; }); }).map(evName);
    var co = {}; p.co.forEach(function (c) { co[P[c[0]].s] = c[1]; });
    var cells = [[n, L(n === 1 ? 'Photo' : 'Photos', n === 1 ? 'تصوير' : 'تصويرون', n === 1 ? 'تصویر' : 'تصویریں')]];
    if (p.s === 'khalil') cells.push([co.shereen || 0, L('With Shereen', 'شيرين سان گڏ', 'شیریں کے ساتھ')]);
    else if (p.s === 'shereen') cells.push([co.khalil || 0, L('With Khalil', 'خليل سان گڏ', 'خلیل کے ساتھ')]);
    else { if (co.khalil) cells.push([co.khalil, L('With the groom', 'گهوٽ سان گڏ', 'دولہا کے ساتھ')]); if (co.shereen) cells.push([co.shereen, L('With the bride', 'ڪنوار سان گڏ', 'دلہن کے ساتھ')]); }
    var couple = p.g === 'couple';
    var buddies = LOCK ? [] : p.co.filter(function (c) { var s = P[c[0]].s; return couple || (s !== 'khalil' && s !== 'shereen'); }).slice(0, 6);
    var first = PH[list[0]], firstTxt = first ? evName(EV[first[1]]) + (first[6] ? L(', ', '، ', '، ') + fmtTime(first[6]) : '') : '';
    var sign = couple ? '' : signBlock(p.sg === 'k');
    var r = role(p);
    var waText = isSd()
      ? (couple ? '' : nm(p) + '، ') + U('خليل ۽ شيرين اوهان لاءِ مهربانيءَ جو هڪ صفحو ٺاهيو آهي، جنهن ۾ شادي جون اوهان جون سڀ تصويرون آهن. هتي کوليو: ', 'خلیل اور شیریں نے آپ کے لیے شکریے کا ایک صفحہ بنایا ہے، جس میں شادی کی آپ کی ساری تصویریں ہیں۔ یہاں کھولیں: ') + personURL(p)
      : (couple ? '' : p.sn + ', ') + 'Khalil and Shereen made a thank-you page with every photo of you from the wedding. Open it here: ' + personURL(p);
    return {
      html: band() + topbar('#/', L('Everyone', 'سڀ', 'سب')) + '<div class="view">' +
        '<header class="me"><div class="ring"><img src="' + face(p) + '" alt="' + esc(nm(p)) + '" width="190" height="190"></div>' +
          '<span class="kicker">' + (couple ? L('Starring', 'مکيه ڪردار', 'مرکزی کردار') : L('A thank-you for', 'اوهان جي مهرباني', 'آپ کا شکریہ')) + '</span><h1>' + esc(nm(p)) + '</h1>' + (r ? '<span class="role">' + (p.s === 'shoaib' ? ICON.cam : '') + esc(r) + '</span>' : '') + '</header>' +
        '<div class="note"><figure class="poem" style="margin:0 auto"><p>' + esc(note(p)) + '</p></figure>' + sign + '</div>' +
        '<div class="count stats" style="--n:' + cells.length + '">' + cells.map(function (c) { return '<div><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>' +
        '<p class="where"><span>' + L('Where we saw you', 'اسان اوهان کي ڪٿي ڏٺو', 'ہم نے آپ کو کہاں دیکھا') + '</span>' + esc(evs.join(' · ')) + '</p>' +
        (buddies.length ? '<div class="buddies"><div class="cap">' + L('Most often in a photo with', 'گهڻو ڪري هنن سان گڏ تصويرن ۾', 'زیادہ تر ان کے ساتھ تصویروں میں') + '</div><div class="chips">' + buddies.map(function (c) { return chip(P[c[0]], c[1]); }).join('') + '</div></div>' : '') +
        '<div class="gifts">' +
          '<div class="gift"><span class="t">' + L('Your photos', 'اوهان جون تصويرون', 'آپ کی تصویریں') + '</span><p>' + L('All ' + photos(n) + ' you are in, in one zip. ' + (firstTxt ? 'Your first one: ' + esc(firstTxt) + '.' : ''), 'اوهان جون سڀ ' + photos(n) + '، هڪ زپ ۾. ' + (firstTxt ? 'پهرين تصوير: ' + esc(firstTxt) + '.' : ''), 'آپ کی ساری ' + photos(n) + '، ایک زپ میں۔ ' + (firstTxt ? 'پہلی تصویر: ' + esc(firstTxt) + '۔' : '')) + '</p><div class="bar" id="zipHost" style="margin:0"></div><p class="prog"></p></div>' +
          (p.vd && p.vd.length ? '<div class="gift"><span class="t">' + L('Your videos', 'اوهان جون وڊيوز', 'آپ کی ویڈیوز') + '</span><p>' + L('You are in ' + (p.vd.length === 1 ? 'a video' : p.vd.length + ' videos') + ' too. Tap one to watch or download it.', 'اوهان ' + p.vd.length + ' وڊيوز ۾ پڻ آهيو. ڏسڻ يا ڊائونلوڊ ڪرڻ لاءِ دٻايو.', 'آپ ' + p.vd.length + ' ویڈیوز میں بھی ہیں۔ دیکھنے یا ڈاؤن لوڈ کرنے کے لیے ٹیپ کریں۔') + '</p><div class="bar" style="margin:0">' + p.vd.map(function (v, k) { return '<a class="btn' + (k ? '' : ' solid') + '" href="https://drive.google.com/file/d/' + encodeURIComponent(v[1]) + '/view" target="_blank" rel="noopener">' + ICON.vid + '<span>' + esc(evName(EV[v[2]])) + (v[3] ? L(', ', '، ', '، ') + fmtTime(v[3]) : '') + '</span></a>'; }).join('') + '</div></div>' : '') +
          '<div class="gift"><span class="t">' + L('Your keepsake card', 'اوهان جو يادگار ڪارڊ', 'آپ کا یادگار کارڈ') + '</span><div class="card-prev"><img src="' + card(p) + '" alt="' + esc(L('Keepsake card for ', 'يادگار ڪارڊ: ', 'یادگار کارڈ: ') + nm(p)) + '" loading="lazy"></div><p>' + L('Made just for you. Perfect for your WhatsApp status.', 'خاص اوهان لاءِ ٺهيل. واٽس ايپ اسٽيٽس لاءِ بهترين.', 'خاص آپ کے لیے بنایا گیا۔ واٹس ایپ اسٹیٹس کے لیے بہترین۔') + '</p><a class="btn solid" href="' + card(p) + '" download="Shukriya ' + esc(p.sn) + '.jpg">' + ICON.dl + '<span>' + L('Save the card', 'ڪارڊ محفوظ ڪريو', 'کارڈ محفوظ کریں') + '</span></a></div>' +
          '<div class="gift"><span class="t">' + (couple ? L('Send it to family', 'گهر وارن ڏانهن موڪليو', 'گھر والوں کو بھیجیں') : L('Send it to ' + esc(nmShort(p)), esc(nmShort(p)) + ' ڏانهن موڪليو', esc(nmShort(p)) + ' کو بھیجیں')) + '</span><p>' + L('Each person has their own link. When they open it, the card is addressed to them.', 'هر ڪنهن جي پنهنجي لنڪ آهي. جڏهن اهي کوليندا، ڪارڊ تي سندن نالو هوندو.', 'ہر کسی کا اپنا لنک ہے۔ جب وہ اسے کھولیں گے تو کارڈ پر ان کا نام ہوگا۔') + '</p>' +
            '<a class="btn wa" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' + ICON.wa + '<span>' + L('Send on WhatsApp', 'واٽس ايپ تي موڪليو', 'واٹس ایپ پر بھیجیں') + '</span></a>' +
            '<button class="btn" type="button" id="copyLink">' + ICON.link + '<span>' + L('Copy link', 'لنڪ ڪاپي ڪريو', 'لنک کاپی کریں') + '</span></button></div>' +
        '</div>' +
        '<section class="sec" style="padding-top:44px"><div class="sec-head"><span class="kicker">' + photos(n) + '</span><h2>' + L('Every photo of you', 'اوهان جي هر تصوير', 'آپ کی ہر تصویر') + '</h2><div class="rule" aria-hidden="true"></div></div><div class="gal" id="gal"></div></section>' +
        (LOCK ? '' : '<nav class="next-ch"><a class="crumb" href="#/">' + ICON.back + '<span>' + L('Find someone else', 'ڪنهن ٻئي کي ڳوليو') + '</span></a><a class="crumb" href="#/credits"><span>' + L('Roll the credits', 'سڀني جا نالا') + '</span>' + ICON.fwd + '</a></nav>') +
      '</div>' + band(true),
      after: function () {
        gallery($('gal'), list);
        renderZip($('zipHost'), list, 'Shukriya - ' + p.sn, true);
        $('copyLink').onclick = function () {
          var u = personURL(p);
          (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast(L('Link copied. Paste it anywhere.', 'لنڪ ڪاپي ٿي وئي. ڪٿي به پيسٽ ڪريو.', 'لنک کاپی ہو گیا۔ کہیں بھی پیسٹ کریں۔')); }, function () { prompt(L('Copy this link', 'هي لنڪ ڪاپي ڪريو', 'یہ لنک کاپی کریں'), u); });
        };
      },
      list: list
    };
  }

  function viewMemorial(slug) {
    var m = MEM[slug]; if (!m) return null;
    var list = m.ph || [];
    var text = isSd() ? (m.textSd || m.text) : m.text;
    return {
      html: band() + topbar('#/', L('Home', 'گهر')) + '<div class="view">' +
        '<header class="me mem"><div class="ring"><img src="p/m/' + m.s + '.jpg" alt="' + esc(memName(m)) + '" width="190" height="190"></div>' +
          '<span class="kicker">' + L('In loving memory', 'پياري ياد ۾') + '</span><h1>' + esc(memName(m)) + '</h1><span class="role">' + esc(isSd() ? m.dateSd : m.date) + '</span></header>' +
        '<p class="inna" lang="ar" dir="rtl">إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>' +
        '<div class="note"><figure class="poem" style="margin:0 auto">' + text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</figure></div>' +
        '<figure class="mem-photo"><img src="p/m/' + m.s + '-full.jpg" alt="' + esc(memName(m)) + '" loading="lazy"></figure>' +
        '<div class="remember" style="margin-top:30px"><p class="dua" lang="ar" dir="rtl">' + m.dua + '</p><small>' + esc(isSd() ? m.duaEnSd : m.duaEn) + '</small>' +
          '<p style="margin-top:6px">' + L('Please remember ' + (m.pron === 'f' ? 'her' : 'him') + ' with a Fatiha.', 'مهرباني ڪري کين فاتحه سان ياد ڪجو.') + '</p></div>' +
        (list.length ? '<section class="sec" style="padding-top:44px"><div class="sec-head"><span class="kicker">' + photos(list.length) + '</span><h2>' + L((m.pron === 'f' ? 'Her' : 'His') + ' last photos with us', 'اسان سان سندن آخري تصويرون') + '</h2><div class="rule" aria-hidden="true"></div></div><div><div class="bar" id="zipHost"></div><p class="prog" style="text-align:center;margin:-10px 0 18px"></p></div><div class="gal" id="gal"></div></section>' : '') +
        '<nav class="next-ch"><a class="crumb" href="#/">' + ICON.back + '<span>' + L('Home', 'گهر') + '</span></a>' + (Object.keys(MEM).filter(function (k) { return k !== m.s; }).map(function (k) { return '<a class="crumb" href="#/m/' + k + '"><span>' + esc(memName(MEM[k])) + '</span>' + ICON.fwd + '</a>'; }).join('')) + '</nav>' +
      '</div>' + band(true),
      after: function () { if (list.length) { gallery($('gal'), list); renderZip($('zipHost'), list, 'In memory of ' + m.n, true); } },
      list: list
    };
  }

  /* ---------- router ---------- */
  var current = { base: null, list: null }, scrolls = {};
  function parse(h) {
    var r = parse0(h);
    if (LOCK && !(r.kind === 'p' && r.id === LOCK)) return { base: '/p/' + LOCK, kind: 'p', id: LOCK, photo: null };
    return r;
  }
  function parse0(h) {
    h = (h || '').replace(/^#/, '');
    var m;
    if ((m = h.match(/^\/p\/([a-z0-9-]+)(?:\/(\d+))?/))) return { base: '/p/' + m[1], kind: 'p', id: m[1], photo: m[2] };
    if ((m = h.match(/^\/c\/([a-z]+)(?:\/(\d+))?/))) return { base: '/c/' + m[1], kind: 'c', id: m[1], photo: m[2] };
    if ((m = h.match(/^\/m\/([a-z0-9-]+)(?:\/(\d+))?/))) return { base: '/m/' + m[1], kind: 'm', id: m[1], photo: m[2] };
    if (h === '/credits') return { base: '/', kind: 'home', credits: true };
    if ((m = h.match(/^\/x\/(\d+)/))) return { base: '/', kind: 'home', photo: m[1], all: true };
    return { base: '/', kind: 'home' };
  }
  function pageTitle(r) {
    if (r.kind === 'm' && MEM[r.id]) return L('In loving memory of ' + MEM[r.id].n, memName(MEM[r.id]) + ' جي پياري ياد ۾');
    if (r.kind === 'p' && BY[r.id]) return L('Shukriya, ' + BY[r.id].sn, 'مهرباني، ' + nm(BY[r.id]), 'شکریہ، ' + nm(BY[r.id]));
    var e = r.kind === 'c' && EV.find(function (x) { return x.id === r.id; });
    if (e) return evName(e) + L(' · Khalil & Shereen', ' · خليل ۽ شيرين', ' · خلیل اور شیریں');
    return L('Shukriya · Khalil & Shereen', 'مهرباني · خليل ۽ شيرين', 'شکریہ · خلیل اور شیریں');
  }
  function route() {
    var r = parse(location.hash);
    if (r.base !== current.base) {
      if (current.base) scrolls[current.base] = scrollY;
      galleries = [];
      var v;
      if (r.kind === 'p') v = viewPerson(r.id);
      else if (r.kind === 'c') v = viewChapter(r.id);
      else if (r.kind === 'm') v = viewMemorial(r.id);
      if (!v) { v = { html: viewHome(), after: afterHome, list: null }; r.base = '/'; }
      app.innerHTML = v.html;
      var view = app.querySelector('.view'); if (view && !reduce) { view.classList.add('enter'); setTimeout(function () { view.classList.remove('enter'); }, 1200); }
      v.after && v.after();
      current = { base: r.base, list: v.list };
      var y = scrolls[r.base];
      if (y != null) scrollTo(0, y); else { scrollTo(0, 0); }
      document.title = pageTitle(r);
    }
    if (r.photo != null) {
      var list = r.all ? PH.map(function (_, i) { return i; }) : current.list;
      var k = list ? list.indexOf(+r.photo) : -1;
      if (k >= 0) showLB(list, k); else closeLB(true);
    } else closeLB(true);
    if (r.credits) openCredits(); else closeCredits(true);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
    e.preventDefault();
    var h = a.getAttribute('href'), r = parse(h);
    if (r.base !== current.base) delete scrolls[r.base];
    if (!$('lb').hidden && r.base !== current.base) { lbList = null; }
    location.hash = h;
  });
  addEventListener('hashchange', route);

  /* ---------- lightbox ---------- */
  var lbList = null, lbK = 0, pushed = false;
  function photoHash(i) { var r = parse(location.hash); return '#' + (r.base === '/' ? '/x/' + i : r.base + '/' + i); }
  function openLB(list, k) {
    pushed = true;
    history.pushState({ lb: 1 }, '', here() + photoHash(list[k]));
    showLB(list, k);
  }
  function showLB(list, k) {
    lbList = list; lbK = k;
    var lb = $('lb'), i = list[k];
    if (lb.hidden) { lb.hidden = false; document.body.classList.add('locked', 'lb-open'); $('lbClose').focus({ preventScroll: true }); }
    var img = $('lbImg'), rings = $('lbRings');
    img.style.opacity = .35; rings.innerHTML = '';
    var pre = new Image();
    pre.onload = function () { if (lbList !== list || lbK !== k) return; img.src = pre.src; img.style.opacity = 1; drawRings(i); };
    pre.src = web(i);
    img.alt = evName(EV[PH[i][1]]);
    $('lbCap').textContent = evName(EV[PH[i][1]]) + (PH[i][6] ? ' · ' + fmtTime(PH[i][6]) : '') + ' · ' + L((k + 1) + ' of ' + list.length, list.length + ' مان ' + (k + 1), list.length + ' میں سے ' + (k + 1));
    var tg = tagsOf(i);
    $('lbWho').innerHTML = tg.length ? tg.map(function (t) { var p = P[t[0]]; return '<a href="#/p/' + p.s + '"><img src="' + face(p) + '" alt="" width="28" height="28">' + esc(nm(p)) + '</a>'; }).join('') : '<span class="none">' + L('Nobody we could name in this one. Is it you?', 'هن تصوير ۾ ڪنهن کي سڃاڻي نه سگهياسين. ڇا هي اوهان آهيو؟', 'اس تصویر میں ہم کسی کو پہچان نہیں سکے۔ کیا یہ آپ ہیں؟') + '</span>';
    $('lbRingBtn').hidden = !tg.length;
    var dl = $('lbDl'); dl.href = web(i); dl.setAttribute('download', dlName(i));
    [list[k + 1], list[k - 1]].forEach(function (j) { if (j != null) { var im = new Image(); im.src = web(j); } });
  }
  function drawRings(i) {
    var W = PH[i][4], H = PH[i][5];
    $('lbRings').innerHTML = tagsOf(i).map(function (t) {
      var p = P[t[0]], cx = (t[1] + t[3] / 2) * 100, cy = (t[2] + t[4] / 2) * 100;
      var d = Math.max(t[3], t[4] * H / W) * 150;
      return '<a href="#/p/' + p.s + '" style="left:' + cx + '%;top:' + cy + '%;width:' + d + '%;aspect-ratio:1;transform:translate(-50%,-50%)"><span' + sdAttr() + '>' + esc(nm(p)) + '</span></a>';
    }).join('');
    $('lbRings').classList.toggle('on', $('lbRingBtn').getAttribute('aria-pressed') === 'true');
  }
  function step(d) {
    if (!lbList) return;
    var k = lbK + d; if (k < 0 || k >= lbList.length) return;
    history.replaceState(history.state, '', here() + photoHash(lbList[k]));
    showLB(lbList, k);
  }
  function closeLB(fromRoute) {
    var lb = $('lb'); if (lb.hidden) return;
    if (!fromRoute) { if (pushed) { pushed = false; history.back(); return; } history.replaceState(null, '', here() + '#' + current.base); }
    pushed = false; lb.hidden = true; document.body.classList.remove('lb-open'); if ($('credits').hidden) document.body.classList.remove('locked');
    $('lbImg').removeAttribute('src');
  }
  $('lbClose').onclick = function () { closeLB(false); };
  $('lbPrev').onclick = function () { step(-1); };
  $('lbNext').onclick = function () { step(1); };
  $('lbRingBtn').onclick = function () {
    var on = this.getAttribute('aria-pressed') !== 'true';
    this.setAttribute('aria-pressed', on); $('lbRings').classList.toggle('on', on);
  };
  $('lbWho').addEventListener('click', function () { pushed = false; });
  $('lbRings').addEventListener('click', function () { pushed = false; });
  addEventListener('keydown', function (e) {
    if (!$('lb').hidden) {
      if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Escape') closeLB(false);
    } else if (!$('credits').hidden && e.key === 'Escape') closeCreditsUser();
  });
  (function () {
    var st = $('lbStage'), x0 = null, y0 = 0;
    st.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    st.addEventListener('pointerup', function (e) {
      if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) closeLB(false);
    });
    st.addEventListener('click', function (e) { if (e.target === st) closeLB(false); });
  })();

  /* ---------- credits ---------- */
  var crRAF = null, crY = 0, crPaused = false, crEnd = 0, crLast = 0;
  function buildCredits() {
    function names(ps) { return '<div class="nm">' + ps.map(function (p) { return '<span><img src="' + face(p) + '" alt="" loading="lazy">' + esc(nm(p)) + '</span>'; }).join('') + '</div>'; }
    function grp(g) { var x = S.groups.find(function (r) { return r[0] === g; }); return x ? [].concat.apply([], x[2]).map(function (s) { return BY[s]; }) : []; }
    function blk(title, inner, cls) { return '<div class="blk' + (cls ? ' ' + cls : '') + '"><h4>' + esc(title) + '</h4>' + inner + '</div>'; }
    function line(t) { return '<div class="line">' + t + '</div>'; }
    var by = function (s) { return BY[s]; };
    var mems = (S.memorial || []).map(function (m) {
      return '<div class="mem-cr"><span><img src="p/m/' + m.s + '.jpg" alt="" loading="lazy">' + esc(memName(m)) + '</span>' + line(esc(isSd() ? m.creditSd : m.credit)) + '</div>';
    }).join('');
    return [
      '<div class="blk" style="padding-top:8vh"><div class="pre">' + L('Khalil &amp; Shereen present', 'خليل ۽ شيرين پيش ڪن ٿا') + '</div></div>',
      '<div class="blk"><div class="title" lang="sd" dir="rtl">اسان جي شادي</div>' + (isSd() ? '' : '<div class="title-en">Asaan ji Shaadi</div>') + '<div class="line" style="margin-top:14px">' + L('A wedding three years in the making.<br>Filmed on every phone in the family.', 'ٽن سالن جي انتظار کانپوءِ ٿيندڙ شادي.<br>خاندان جي هر فون تي فلمايل.') + '</div></div>',
      blk(L('Starring', 'مکيه ڪردار', 'مرکزی کردار'), names([by('khalil'), by('shereen')]), 'star'),
      blk(L('With the duas of', 'جن جي دعائن سان'), names(grp('parents'))),
      blk(L('Brother of the groom, sister of the bride', 'گهوٽ جو ڀاءُ، ڪنوار جي ڀيڻ'), names(grp('siblings'))),
      blk(L('Our elders', 'اسان جا وڏا'), names(grp('elders'))),
      blk(L('Mamas and Mamis', 'ماما ۽ مامِيون'), names(grp('mamas'))),
      blk(L('Khalas', 'خالائون'), names(grp('khalas'))),
      blk(L('Bhabhis', 'ڀاڀيون'), names(grp('bhabhis'))),
      blk(L('Cousins, in no particular order, so nobody fights', 'ڪزن، بنا ڪنهن ترتيب جي، ته جيئن ڪو به نه رُسي'), names(grp('cousins'))),
      blk(L('Family', 'مٽ مائٽ'), names(grp('relatives'))),
      blk(L('Friends', 'دوست'), names(grp('friends'))),
      blk(L('Nikkah read by', 'نڪاح پڙهايو'), names([by('abdul-jabbar')])),
      blk(L('Witnesses to our Nikkah', 'اسان جي نڪاح جا شاهد'), names([by('ada-iftikhar'), by('ada-amjad')])),
      blk(L('Our cameraman', 'اسان جو ڪئميرا مين'), names([by('shoaib')]) + line(L('Almost every video we have is his. He set up the trends, found the angles, and on the Nikkah day came straight from his exam back to the camera, just as the dhol arrived.', 'اسان وٽ لڳ ڀڳ هر وڊيو هن جي ٺاهيل آهي. ٽرينڊز هن سيٽ ڪيا، زاويا هن ڳوليا، ۽ نڪاح واري ڏينهن امتحان ڏيئي سڌو ڪئميرا ڏانهن موٽيو، عين ان وقت جڏهن ڍول وارا پهتا.')), 'solo'),
      blk(L('On camera for the Nikkah', 'نڪاح وقت ڪئميرا تي'), names([by('mujeeb')]) + line(L('While Shoaib was at his exam, the groom\'s brother held the camera. Many of the main photos are his.', 'جڏهن شعيب امتحان ۾ هو، تڏهن ڪئميرا گهوٽ جي ڀاءُ سنڀاليو. ڪيتريون ئي مکيه تصويرون هن جون آهن.')), 'solo'),
      blk(L('Behind the camera', 'ڪئميرا جي پويان'), line(L('And every cousin, friend and phone that kept recording when we forgot to.', '۽ هر اهو ڪزن، دوست ۽ فون، جيڪو تڏهن به رڪارڊ ڪندو رهيو جڏهن اسان کي ياد ئي نه رهيو.'))),
      blk(L('Venue', 'هنڌ'), line(L('King\'s Banquet, Arif Builders, near Ball Gate, Sukkur', 'ڪنگز بئنڪوئٽ، عارف بلڊرز، بال گيٽ ڀرسان، سکر'))),
      blk(L('Music', 'موسيقي'), line(L('Alfaaz, the instrumental we chose for our invitation', 'الفاظ، اها ڌن جيڪا اسان پنهنجي دعوت لاءِ چونڊي'))),
      blk(L('In loving memory', 'پياري ياد ۾'), mems + line(L('and every elder we wished was there', '۽ اهي سڀ بزرگ جن جي اسان کي اتي کوٽ محسوس ٿي'))),
      '<div class="blk">' + line(L('And everyone whose name we did not catch:<br>you were there, and that is what counted.', '۽ اهي سڀ جن جا نالا اسان کان رهجي ويا:<br>اوهان اتي هئا، ۽ اهو ئي سڀ کان وڌيڪ اهم آهي.')) + '</div>',
      '<div class="blk end" id="crEnd" style="padding-bottom:20vh"><div class="title" lang="sd" dir="rtl">مهرباني</div>' + (isSd() ? '' : '<div class="title-en">Thank you</div>') + '<div class="line" style="margin-top:12px">' + L('Khalil &amp; Shereen', 'خليل ۽ شيرين') + ' · 22.11.2026</div></div>'
    ].join('');
  }
  function openCredits() {
    var c = $('credits'); if (!c.hidden) return;
    var roll = $('crRoll'); if (!roll.innerHTML) roll.innerHTML = buildCredits();
    c.hidden = false; document.body.classList.add('locked');
    playSong();
    crY = innerHeight * 0.55; crPaused = false; $('crPause').textContent = L('Pause', 'روڪيو'); crLast = 0;
    var endEl = $('crEnd');
    crEnd = -(endEl.offsetTop + endEl.offsetHeight / 2 - innerHeight / 2 - (endEl.offsetHeight * 0.1));
    if (reduce) { crY = 0; roll.style.transform = 'none'; c.style.overflowY = 'auto'; return; }
    cancelAnimationFrame(crRAF);
    (function tick(t) {
      if (!crLast) crLast = t; var dt = Math.min(64, t - crLast); crLast = t;
      if (!crPaused && crY > crEnd) crY -= dt * 0.055 * (window.__speed || 1);
      roll.style.transform = 'translateY(' + Math.round(crY) + 'px)';
      crRAF = requestAnimationFrame(tick);
    })(performance.now());
  }
  function closeCredits(fromRoute) {
    var c = $('credits'); if (c.hidden) return;
    cancelAnimationFrame(crRAF); c.hidden = true; if ($('lb').hidden) document.body.classList.remove('locked');
  }
  function closeCreditsUser() { if (parse(location.hash).credits) { if (history.length > 1) history.back(); else location.hash = '#/'; } else closeCredits(); }
  $('crClose').onclick = closeCreditsUser;
  $('crPause').onclick = function () { crPaused = !crPaused; this.textContent = crPaused ? L('Play', 'هلايو', 'چلائیں') : L('Pause', 'روڪيو', 'روکیں'); this.dataset.paused = crPaused ? '1' : ''; };
  $('credits').addEventListener('wheel', function (e) { crY = Math.min(innerHeight, Math.max(crEnd, crY - e.deltaY)); }, { passive: true });
  (function () { var y0 = null; var c = $('credits');
    c.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; crPaused = true; }, { passive: true });
    c.addEventListener('touchmove', function (e) { if (y0 == null) return; var y = e.touches[0].clientY; crY = Math.min(innerHeight, Math.max(crEnd, crY + (y - y0))); y0 = y; }, { passive: true });
    c.addEventListener('touchend', function () { y0 = null; crPaused = $('crPause').dataset.paused === '1'; }, { passive: true });
  })();

  /* ---------- music ---------- */
  var song = $('song'), sb = $('soundBtn');
  function playSong() {
    try {
      if (!song.paused) return; song.volume = .7;
      var pr = song.play(); if (pr && pr.then) pr.then(function () { sb.hidden = false; }).catch(function () { sb.hidden = false; sb.classList.add('muted'); });
    } catch (e) {}
  }
  sb.onclick = function () {
    if (song.paused) { song.muted = false; song.play(); sb.classList.remove('muted'); }
    else { song.muted = !song.muted; sb.classList.toggle('muted', song.muted); }
    sb.setAttribute('aria-label', song.muted || song.paused ? L('Play music', 'موسيقي هلايو', 'موسیقی چلائیں') : L('Mute music', 'موسيقي بند ڪريو', 'موسیقی بند کریں'));
  };

  /* ---------- static labels, language switch ---------- */
  function coverFor() {
    var r0 = parse(location.hash);
    if (r0.kind === 'm' && MEM[r0.id]) {
      $('coverFor').hidden = false; $('coverStar').hidden = true;
      $('coverAv').src = 'p/m/' + r0.id + '.jpg'; $('coverTo').textContent = L('In loving memory of ' + MEM[r0.id].n, memName(MEM[r0.id]) + ' جي پياري ياد ۾');
    } else if (r0.kind === 'p' && BY[r0.id]) {
      var p0 = BY[r0.id];
      $('coverFor').hidden = false; $('coverStar').hidden = true;
      $('coverAv').src = face(p0); $('coverTo').textContent = p0.g === 'couple' ? L('Starring ' + p0.sn, 'مکيه ڪردار: ' + nm(p0), 'مرکزی کردار: ' + nm(p0)) : L('For ' + p0.sn, nm(p0) + ' لاءِ', nm(p0) + ' کے لیے');
    }
    if (isSd()) { $('coverTo').setAttribute('lang', LC()); $('coverTo').setAttribute('dir', 'rtl'); } else { $('coverTo').removeAttribute('lang'); $('coverTo').removeAttribute('dir'); }
  }
  function applyStatic() {
    var html = document.documentElement;
    html.classList.toggle('sd', isSd());
    html.setAttribute('lang', isSd() ? LC() : 'en');
    app.setAttribute('dir', isSd() ? 'rtl' : 'ltr');
    app.setAttribute('lang', isSd() ? LC() : 'en');
    $('lbRingBtn').querySelector('span').textContent = L("Who's here", 'هن ۾ ڪير آهي', 'اس میں کون ہے');
    $('lbDl').querySelector('span').textContent = L('Download', 'ڊائونلوڊ', 'ڈاؤن لوڈ');
    $('lbClose').setAttribute('aria-label', L('Close', 'بند ڪريو', 'بند کریں'));
    $('crClose').textContent = L('Close', 'بند ڪريو', 'بند کریں');
    $('crPause').textContent = crPaused ? L('Play', 'هلايو', 'چلائیں') : L('Pause', 'روڪيو', 'روکیں');
    var cr = $('crRoll'); cr.setAttribute('dir', isSd() ? 'rtl' : 'ltr'); cr.setAttribute('lang', isSd() ? LC() : 'en');
    var sw = $('langSw');
    if (sw) {
      sw.innerHTML = isSd() ? '<span class="g" aria-hidden="true">A</span><span>English</span>' : (UR ? '<span class="g" aria-hidden="true">ا</span><span class="sdw" lang="ur">اردو</span>' : '<span class="g" aria-hidden="true">س</span><span class="sdw" lang="sd">سنڌي</span>');
      sw.setAttribute('aria-label', isSd() ? 'Read in English' : U('سنڌي ۾ پڙهو', 'اردو میں پڑھیں'));
    }
    document.querySelectorAll('.langpick button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === LANG ? 'true' : 'false'); });
    coverFor();
  }
  function setLang(l) {
    if (l === LANG) return;
    LANG = l;
    try { localStorage.setItem('shukriya-lang', l); } catch (e) {}
    applyStatic();
    $('crRoll').innerHTML = '';
    if (!$('wrap').hidden) {
      var y = scrollY, base = current.base;
      current.base = null; route(); scrollTo(0, y);
      if (base) scrolls[base] = y;
      if (!$('lb').hidden && lbList) showLB(lbList, lbK);
    }
  }
  (function () {
    var sw = document.createElement('button');
    sw.type = 'button'; sw.className = 'langsw'; sw.id = 'langSw'; sw.hidden = true;
    document.body.appendChild(sw);
    sw.addEventListener('click', function () { setLang(isSd() ? 'en' : 'sd'); });
    document.querySelectorAll('.langpick button').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); setLang(b.dataset.lang); }); });
  })();

  /* ---------- cover ---------- */
  if (!location.hash && window.START) history.replaceState(null, '', here() + window.START);
  applyStatic();
  function rain() {
    if (reduce) return;
    var box = $('petals');
    for (var i = 0; i < 26; i++) {
      var el = document.createElement('i'), size = 12 + Math.random() * 12;
      el.style.left = (Math.random() * 100) + '%'; el.style.width = el.style.height = size + 'px';
      el.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); el.style.setProperty('--rot', (Math.random() * 540 - 270) + 'deg');
      el.style.animationDuration = (3 + Math.random() * 2.4) + 's'; el.style.animationDelay = (.4 + Math.random() * 1.4) + 's';
      box.appendChild(el);
    }
    setTimeout(function () { box.innerHTML = ''; }, 8000);
  }
  function openCard() {
    var cover = $('cover'); if (cover.classList.contains('opening')) return;
    playSong();
    $('wrap').hidden = false; $('langSw').hidden = false; route();
    if (reduce) { cover.hidden = true; return; }
    cover.classList.add('opening');
    requestAnimationFrame(function () { requestAnimationFrame(function () { cover.classList.add('open'); }); });
    rain();
    setTimeout(function () { cover.hidden = true; }, 1500);
  }
  $('openBtn').addEventListener('click', openCard);
})();
