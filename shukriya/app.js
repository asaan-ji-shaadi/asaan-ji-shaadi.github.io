(function () {
  'use strict';
  var S = window.SITE, P = S.people, PH = S.photos, T = S.tags, EV = S.events;
  var BY = {}; P.forEach(function (p, i) { p.i = i; BY[p.s] = p; });
  var MEM = {}; (S.memorial || []).forEach(function (m) { MEM[m.s] = m; });
  var app = document.getElementById('app');
  var $ = function (id) { return document.getElementById(id); };
  var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function thumb(i) { return 'p/t/' + PH[i][0] + '.jpg'; }
  function web(i) { return 'p/w/' + PH[i][0] + '.jpg'; }
  function face(p) { return 'p/f/' + p.s + '.jpg'; }
  var evPos = {}; (function () { var c = {}; PH.forEach(function (ph, i) { c[ph[1]] = (c[ph[1]] || 0) + 1; evPos[i] = c[ph[1]]; }); })();
  function pad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
  function dlName(i) { return 'Khalil-Shereen-' + EV[PH[i][1]].en.replace(/[^A-Za-z]+/g, '-').replace(/-+$/, '') + '-' + pad(evPos[i], 3) + '.jpg'; }
  function fmtTime(hm) { if (!hm) return ''; var h = +hm.slice(0, 2), m = hm.slice(3, 5); var ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + m + ' ' + ap; }
  function tagsOf(i) { return T[i] || []; }
  function plural(n, a, b) { return n + ' ' + (n === 1 ? a : b); }
  function listJoin(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function rootURL() { return S.base; }
  function personURL(p) { return location.protocol.indexOf('http') === 0 ? new URL(p.s, document.baseURI).href : S.base + p.s; }
  function here() { return location.href.split('#')[0]; }
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3200); }
  var ICON = {
    dl: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fwd: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2a9.7 9.7 0 0 0-8.3 14.8L2.4 21.8l4.9-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.4-.2z"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    vid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 10.5l5-3v9l-5-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    zip: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="10" r="1.8" fill="currentColor"/><path d="M4 17l5-4.5 3.5 3 3-2.5L20 17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
  };
  function seal(cls) {
    return '<svg class="' + cls + '" viewBox="-62 -62 124 124" aria-hidden="true"><g fill="#1c1418"><circle r="52"/>' +
      [[0, -52], [20, -48], [37, -37], [48, -20], [52, 0], [48, 20], [37, 37], [20, 48], [0, 52], [-20, 48], [-37, 37], [-48, 20], [-52, 0], [-48, -20], [-37, -37], [-20, -48]].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="8"/>'; }).join('') +
      '</g><circle r="43" fill="none" stroke="#b98a3e" stroke-width="1.2"/><circle r="37" fill="none" stroke="#f8f1e4" stroke-width="3.6" stroke-dasharray="0 7.75" stroke-linecap="round"/><circle r="29" fill="#8b1d20" stroke="#f8f1e4" stroke-width="1.6"/><text x="0" y="8.5" text-anchor="middle" font-family="Marcellus, Georgia, serif" font-size="24" fill="#f8f1e4">K<tspan font-size="15" dy="-1">&amp;</tspan>S</text></svg>';
  }
  function band(b) { return '<div class="band' + (b ? ' bottom' : '') + '" aria-hidden="true"></div>'; }
  function pfTile(p, big) {
    return '<a class="pf" href="#/p/' + p.s + '" data-name="' + esc((p.n + ' ' + p.sn + ' ' + p.t).toLowerCase()) + '">' +
      '<span class="av"><img src="' + face(p) + '" alt="" loading="lazy" width="' + (big ? 132 : 84) + '" height="' + (big ? 132 : 84) + '"></span>' +
      '<b>' + esc(p.sn) + '</b>' + (p.t ? '<small>' + esc(p.t) + '</small>' : '') + '</a>';
  }
  function chip(p, n) {
    return '<a class="chip" href="#/p/' + p.s + '"><img src="' + face(p) + '" alt="" loading="lazy" width="32" height="32"><span>' + esc(p.sn) + '</span>' + (n ? '<em>' + n + '</em>' : '') + '</a>';
  }
  function topbar(backHref, backLabel) {
    return '<div class="topbar"><a class="crumb" href="' + backHref + '">' + ICON.back + '<span>' + esc(backLabel) + '</span></a>' +
      '<a class="mark" href="#/"><b>K</b> &amp; <b>S</b></a></div>';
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
        var names = tagsOf(i).map(function (t) { return P[t[0]].sn; });
        var alt = EV[PH[i][1]].en + ' photo' + (names.length ? ' with ' + listJoin(names) : '');
        return '<div class="tile" style="width:' + w + 'px;height:' + Math.round(h) + 'px">' +
          '<button class="open" type="button" data-k="' + r.k + '" aria-label="Open: ' + esc(alt) + '"><img src="' + thumb(i) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async" width="' + PH[i][2] + '" height="' + PH[i][3] + '" onload="this.classList.add(\'in\')"></button>' +
          '<a class="dl" href="' + web(i) + '" download="' + dlName(i) + '" aria-label="Download this photo">' + ICON.dl + '</a></div>';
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
          .then(function () { done++; say('Collecting photos: ' + done + ' of ' + list.length); return worker(); });
      }
      return Promise.all([worker(), worker(), worker(), worker()]).then(function () {
        if (fail === list.length) throw new Error('none');
        say('Packing the zip...');
        return zip.generateAsync({ type: 'blob', compression: 'STORE' });
      }).then(function (blob) { saveBlob(blob, name); say('Done. Check your downloads.'); });
    }).catch(function () {
      say('');
      toast(location.protocol === 'file:' ? 'Zip downloads work once the site is online. Single photos download fine.' : 'Something went wrong. Please try again.');
    }).then(function () { btn.disabled = false; btn.querySelector('span').textContent = label; });
  }
  function zipButtons(list, base) {
    var CH = 100, parts = [];
    if (list.length <= 120) parts.push([list, 'Download all ' + list.length + ' photos', base + '.zip']);
    else for (var s = 0; s < list.length; s += CH) {
      var e = Math.min(list.length, s + CH);
      parts.push([list.slice(s, e), 'Download ' + (s + 1) + ' to ' + e, base + ' (' + (s + 1) + '-' + e + ').zip']);
    }
    return parts;
  }
  function renderZip(host, list, base, solid) {
    var parts = zipButtons(list, base);
    if (parts.length === 1) host.innerHTML = '<button class="btn' + (solid ? ' solid' : '') + '" type="button" data-z="0">' + ICON.zip + '<span>' + parts[0][1] + '</span></button>';
    else host.innerHTML = '<div class="parts"><span class="parts-cap">Download all ' + list.length + ' photos, in zips of 100</span><div class="parts-row">' +
      parts.map(function (pt, k) { return '<button class="btn sm' + (k === 0 && solid ? ' solid' : '') + '" type="button" data-z="' + k + '">' + ICON.dl + '<span>' + pt[1].replace('Download ', '') + '</span></button>'; }).join('') + '</div></div>';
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
        if (Array.isArray(s)) return '<div class="pair">' + pfTile(BY[s[0]]) + '<span class="amp" aria-hidden="true">&amp;</span>' + pfTile(BY[s[1]]) + '</div>';
        return pfTile(BY[s], big);
      }).join('');
      return '<div class="grp" data-g="' + g[0] + '"><h3>' + esc(g[1]) + '</h3><div class="faces' + (big ? ' big' : ' flow') + '">' + inner + '</div></div>';
    }).join('');
    var chapters = EV.map(function (e) {
      return '<a class="ch" href="#/c/' + e.id + '"><span class="arch"><img src="' + web(e.cover) + '" alt="" loading="lazy"><span class="num">' + e.n + ' photos</span></span>' +
        '<span class="sd' + (e.naskh ? ' naskh' : '') + '" lang="sd" dir="rtl">' + e.sd + '</span><h3>' + esc(e.en) + '</h3><span class="date">' + esc(e.date) + '</span></a>';
    }).join('');
    var drive = S.drive ? '<a class="btn" href="' + esc(S.drivePhotos) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>All photos, full quality</span></a><a class="btn" href="' + esc(S.driveVideos) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>All videos</span></a>' : '';
    return band() + '<div class="view">' +
      '<section class="hero">' +
        '<p class="hamd" lang="ar" dir="rtl">الْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ</p>' +
        '<h1 class="big-sd" lang="sd" dir="rtl">اوهان جي مهرباني</h1>' +
        '<p class="big-en">Thank you, from the bottom of our hearts</p>' +
        (S.drivePhotos ? '<div class="dl-top"><a class="btn solid big" href="' + esc(S.drivePhotos) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>Download all photos</span></a>' +
          '<a class="btn solid big" href="' + esc(S.driveVideos) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>Download all videos</span></a>' +
          '<small>Full quality, straight from our Google Drive. Every photo and video, from every phone.</small></div>' : '') +
        '<div class="couple-photo"><img src="p/w/PXL-20261122-134316809.jpg" alt="Khalil and Shereen at home on the evening of the Rukhsati"></div>' +
        '<figure class="poem"><p>Some days are lived once,</p><p>and kept forever.</p><p>Thank you for living ours with us,</p><p class="hl">and for giving us so much to keep.</p></figure>' +
        '<div class="letter">' +
          '<p class="salaam">Assalam-o-Alaikum,</p>' +
          '<p>Three days, four gatherings, and more love than we know what to do with. You came from near and far, you prayed for us, you fed everyone, you danced, and you held your phones up for hours so that nothing would be forgotten.</p>' +
          '<p>We could not thank every one of you properly on the day, so we made this instead. Below is every photo we could gather, ' + total + ' of them, and a page for everyone we could recognise. Find your face, open your page, and take your photos home. They are yours to keep.</p>' +
          '<div class="sign"><span class="with">With love and duas,</span><span class="who">Khalil &amp; Shereen</span><span class="who-sd naskh" lang="sd" dir="rtl">خليل ۽ شيرين</span></div>' +
        '</div>' +
        '<div class="cd"><div class="cap">Counting our blessings</div><div class="count">' +
          '<div><b>3</b><span>Days</span></div><div><b>4</b><span>Gatherings</span></div><div><b>' + total + '</b><span>Photos</span></div><div><b>' + P.length + '</b><span>Faces named</span></div>' +
        '</div></div>' +
      '</section>' +
      '<section class="sec" id="find"><div class="sec-head"><span class="kicker">A page for everyone</span><h2>Find yourself</h2><div class="rule" aria-hidden="true"></div><p>Tap your face to open your own page, with every photo you are in, ready to download.</p></div>' +
        '<div class="search">' + ICON.search + '<input id="q" type="search" placeholder="Type your name" autocomplete="off" aria-label="Search by name"></div>' +
        groups + '<p class="nobody" id="nobody" hidden>No one by that name. Try the chapters below, you are in there somewhere.</p>' +
        '<div class="everyone"><b>Not on the wall?</b><p>You are still in here. Some faces were too small or too busy dancing for us to catch. Look through the chapters below, every single photo is yours to download.</p></div>' +
      '</section>' +
      '<section class="sec" id="chapters"><div class="sec-head"><span class="kicker">Every photo, in order</span><h2>The four chapters</h2><div class="rule" aria-hidden="true"></div></div>' +
        '<div class="chapters">' + chapters + '</div>' + (drive ? '<div class="bar" style="margin-top:30px">' + drive + '</div>' : '') +
      '</section>' +
      '<section class="sec" id="shuffle"><div class="shuffle"><button class="ph" type="button" id="shPh" aria-label="Open this photo"><img id="shImg" alt=""></button>' +
        '<div class="txt"><span class="kick">A memory, at random</span><h3 id="shT"></h3><span class="meta" id="shM"></span><div class="chips" id="shW"></div>' +
        '<button class="btn solid" type="button" id="shNext"><span>Show me another</span></button></div></div></section>' +
      '<section class="sec" id="remember"><div class="remember">' +
        '<svg class="lamp" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 6c3 5 5 8 5 11.5a5 5 0 0 1-10 0C19 14 21 11 24 6z" fill="#b98a3e"/><path d="M24 12c1.4 2.4 2.2 3.8 2.2 5.4a2.2 2.2 0 0 1-4.4 0c0-1.6.8-3 2.2-5.4z" fill="#f8f1e4"/><path d="M8 27h32c-1.6 7-8 12-16 12S9.6 34 8 27z" fill="#8b1d20"/><path d="M14 41h20" stroke="#8b1d20" stroke-width="2.4" stroke-linecap="round"/><circle cx="16" cy="31" r="1.4" fill="#f8f1e4"/><circle cx="24" cy="33" r="1.4" fill="#f8f1e4"/><circle cx="32" cy="31" r="1.4" fill="#f8f1e4"/></svg>' +
        '<span class="kicker-s">In loving memory</span>' +
        '<p class="dua" lang="ar" dir="rtl">إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>' +
        '<p>Our wedding sat between two goodbyes. We lost our Parnani, Jee Jee, the week before, and Mama Hameed the week after. They are part of this story too.</p>' +
        '<div class="memcards">' + (S.memorial || []).map(function (m) {
          return '<a class="memcard" href="#/m/' + m.s + '"><span class="mring"><img src="p/m/' + m.s + '.jpg" alt="" loading="lazy"></span><b>' + esc(m.n) + '</b><small>' + esc(m.short) + '</small></a>';
        }).join('') + '</div>' +
        '<small>Please remember them in your prayers.</small>' +
      '</div></section>' +
      '<section class="sec" id="roll"><div class="roll-cta"><span class="kicker" style="font-family:var(--f-en);letter-spacing:.3em;font-size:12px;text-transform:uppercase;opacity:.85">The end, and the beginning</span><h2>Roll the credits</h2><p>Every name, in lights. Turn the sound up.</p><a class="btn" href="#/credits"><span>Play the credits</span></a></div></section>' +
      '<footer class="foot">' + seal('seal-s') + '<span class="who">Khalil &amp; Shereen</span><span>Made with love in Sukkur, November 2026</span>' +
        '<a class="btn" href="../" target="_blank" rel="noopener"><span>See the invitation that started it all</span></a></footer>' +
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
      var n = new Image(); n.onload = function () { img.src = n.src; img.alt = EV[PH[i][1]].en + ' photo'; img.style.opacity = 1; }; n.src = web(i);
      $('shT').textContent = EV[PH[i][1]].en;
      $('shM').textContent = [EV[PH[i][1]].date.split(' · ')[0], fmtTime(PH[i][6])].filter(Boolean).join(' · ');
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
      html: band() + topbar('#/', 'Home') + '<div class="view">' +
        '<header class="ch-head"><span class="sd' + (e.naskh ? ' naskh' : '') + '" lang="sd" dir="rtl">' + e.sd + '</span><h1>' + esc(e.en) + '</h1><span class="date">' + esc(e.date) + ' · ' + list.length + ' photos</span><p>' + esc(e.line) + '</p></header>' +
        (e.dv ? '<div class="bar ch-drive"><a class="btn solid" href="' + esc(e.dv) + '" target="_blank" rel="noopener">' + ICON.vid + '<span>Watch the ' + esc(e.en) + ' videos</span></a><a class="btn" href="' + esc(e.dp) + '" target="_blank" rel="noopener">' + ICON.zip + '<span>Full-quality photos</span></a></div>' : '') +
        '<div><div class="bar" id="zipHost"></div><p class="prog" style="text-align:center;margin:-10px 0 18px"></p></div>' +
        '<div class="gal" id="gal"></div>' +
        '<nav class="next-ch">' + (prev ? '<a class="crumb" href="#/c/' + prev.id + '">' + ICON.back + '<span>' + esc(prev.en) + '</span></a>' : '<span></span>') +
          (next ? '<a class="crumb" href="#/c/' + next.id + '"><span>' + esc(next.en) + '</span>' + ICON.fwd + '</a>' : '<a class="crumb" href="#/credits"><span>Roll the credits</span>' + ICON.fwd + '</a>') + '</nav>' +
      '</div>' + band(true),
      after: function () { gallery($('gal'), list); renderZip($('zipHost'), list, 'Khalil & Shereen - ' + e.en, true); },
      list: list
    };
  }

  function viewPerson(slug) {
    var p = BY[slug]; if (!p) return null;
    var list = p.ph, n = list.length;
    var evs = EV.filter(function (e, ei) { return list.some(function (i) { return PH[i][1] === ei; }); }).map(function (e) { return e.en; });
    var co = {}; p.co.forEach(function (c) { co[P[c[0]].s] = c[1]; });
    var cells = [[n, n === 1 ? 'Photo' : 'Photos']];
    if (p.s === 'khalil') cells.push([co.shereen || 0, 'With Shereen']);
    else if (p.s === 'shereen') cells.push([co.khalil || 0, 'With Khalil']);
    else { if (co.khalil) cells.push([co.khalil, 'With the groom']); if (co.shereen) cells.push([co.shereen, 'With the bride']); }
    var couple = p.g === 'couple';
    var buddies = p.co.filter(function (c) { var s = P[c[0]].s; return couple || (s !== 'khalil' && s !== 'shereen'); }).slice(0, 6);
    var first = PH[list[0]], firstTxt = first ? EV[first[1]].en + (first[6] ? ', ' + fmtTime(first[6]) : '') : '';
    var sign = couple ? '' : '<div class="sign"><span class="with">With love and duas,</span><span class="who">Khalil &amp; Shereen</span></div>';
    var waText = (couple ? '' : p.sn + ', ') + 'Khalil and Shereen made a thank-you page with every photo of you from the wedding. Open it here: ' + personURL(p);
    return {
      html: band() + topbar('#/', 'Everyone') + '<div class="view">' +
        '<header class="me"><div class="ring"><img src="' + face(p) + '" alt="' + esc(p.sn) + '" width="190" height="190"></div>' +
          '<span class="kicker">' + (couple ? 'Starring' : 'A thank-you for') + '</span><h1>' + esc(p.sn) + '</h1>' + (p.t ? '<span class="role">' + esc(p.t) + '</span>' : '') + '</header>' +
        '<div class="note"><figure class="poem" style="margin:0 auto"><p>' + esc(p.note) + '</p></figure>' + sign + '</div>' +
        '<div class="count stats" style="--n:' + cells.length + '">' + cells.map(function (c) { return '<div><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>' +
        '<p class="where"><span>Where we saw you</span>' + esc(evs.join(' · ')) + '</p>' +
        (buddies.length ? '<div class="buddies"><div class="cap">Most often in a photo with</div><div class="chips">' + buddies.map(function (c) { return chip(P[c[0]], c[1]); }).join('') + '</div></div>' : '') +
        '<div class="gifts">' +
          '<div class="gift"><span class="t">Your photos</span><p>All ' + plural(n, 'photo', 'photos') + ' you are in, in one zip. ' + (firstTxt ? 'Your first one: ' + esc(firstTxt) + '.' : '') + '</p><div class="bar" id="zipHost" style="margin:0"></div><p class="prog"></p></div>' +
          '<div class="gift"><span class="t">Your keepsake card</span><div class="card-prev"><img src="cards/' + p.s + '.jpg" alt="Keepsake card for ' + esc(p.sn) + '" loading="lazy"></div><p>Made just for you. Perfect for your WhatsApp status.</p><a class="btn solid" href="cards/' + p.s + '.jpg" download="Shukriya ' + esc(p.sn) + '.jpg">' + ICON.dl + '<span>Save the card</span></a></div>' +
          '<div class="gift"><span class="t">Send it to ' + (couple ? 'family' : esc(p.sn.split(' (')[0])) + '</span><p>Each person has their own link. When they open it, the card is addressed to them.</p>' +
            '<a class="btn wa" href="https://wa.me/?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' + ICON.wa + '<span>Send on WhatsApp</span></a>' +
            '<button class="btn" type="button" id="copyLink">' + ICON.link + '<span>Copy link</span></button></div>' +
        '</div>' +
        '<section class="sec" style="padding-top:44px"><div class="sec-head"><span class="kicker">' + plural(n, 'photo', 'photos') + '</span><h2>Every photo of you</h2><div class="rule" aria-hidden="true"></div></div><div class="gal" id="gal"></div></section>' +
        '<nav class="next-ch"><a class="crumb" href="#/">' + ICON.back + '<span>Find someone else</span></a><a class="crumb" href="#/credits"><span>Roll the credits</span>' + ICON.fwd + '</a></nav>' +
      '</div>' + band(true),
      after: function () {
        gallery($('gal'), list);
        renderZip($('zipHost'), list, 'Shukriya - ' + p.sn, true);
        $('copyLink').onclick = function () {
          var u = personURL(p);
          (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('Link copied. Paste it anywhere.'); }, function () { prompt('Copy this link', u); });
        };
      },
      list: list
    };
  }

  function viewMemorial(slug) {
    var m = MEM[slug]; if (!m) return null;
    var list = m.ph || [];
    return {
      html: band() + topbar('#/', 'Home') + '<div class="view">' +
        '<header class="me mem"><div class="ring"><img src="p/m/' + m.s + '.jpg" alt="' + esc(m.n) + '" width="190" height="190"></div>' +
          '<span class="kicker">In loving memory</span><h1>' + esc(m.n) + '</h1><span class="role">' + esc(m.date) + '</span></header>' +
        '<p class="inna" lang="ar" dir="rtl">إِنَّا لِلّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>' +
        '<div class="note"><figure class="poem" style="margin:0 auto">' + m.text.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</figure></div>' +
        '<figure class="mem-photo"><img src="p/m/' + m.s + '-full.jpg" alt="' + esc(m.n) + '" loading="lazy"></figure>' +
        '<div class="remember" style="margin-top:30px"><p class="dua" lang="ar" dir="rtl">' + m.dua + '</p><small>' + esc(m.duaEn) + '</small>' +
          '<p style="margin-top:6px">Please remember ' + (m.pron === 'f' ? 'her' : 'him') + ' with a Fatiha.</p></div>' +
        (list.length ? '<section class="sec" style="padding-top:44px"><div class="sec-head"><span class="kicker">' + plural(list.length, 'photo', 'photos') + '</span><h2>' + (m.pron === 'f' ? 'Her' : 'His') + ' last photos with us</h2><div class="rule" aria-hidden="true"></div><p>From our wedding, ' + esc(m.photosNote || '') + '</p></div><div><div class="bar" id="zipHost"></div><p class="prog" style="text-align:center;margin:-10px 0 18px"></p></div><div class="gal" id="gal"></div></section>' : '') +
        '<nav class="next-ch"><a class="crumb" href="#/">' + ICON.back + '<span>Home</span></a>' + (Object.keys(MEM).filter(function (k) { return k !== m.s; }).map(function (k) { return '<a class="crumb" href="#/m/' + k + '"><span>' + esc(MEM[k].n) + '</span>' + ICON.fwd + '</a>'; }).join('')) + '</nav>' +
      '</div>' + band(true),
      after: function () { if (list.length) { gallery($('gal'), list); renderZip($('zipHost'), list, 'In memory of ' + m.n, true); } },
      list: list
    };
  }

  /* ---------- router ---------- */
  var current = { base: null, list: null }, scrolls = {}, lastHash;
  function parse(h) {
    h = (h || '').replace(/^#/, '');
    var m;
    if ((m = h.match(/^\/p\/([a-z0-9-]+)(?:\/(\d+))?/))) return { base: '/p/' + m[1], kind: 'p', id: m[1], photo: m[2] };
    if ((m = h.match(/^\/c\/([a-z]+)(?:\/(\d+))?/))) return { base: '/c/' + m[1], kind: 'c', id: m[1], photo: m[2] };
    if ((m = h.match(/^\/m\/([a-z0-9-]+)(?:\/(\d+))?/))) return { base: '/m/' + m[1], kind: 'm', id: m[1], photo: m[2] };
    if (h === '/credits') return { base: '/', kind: 'home', credits: true };
    if ((m = h.match(/^\/x\/(\d+)/))) return { base: '/', kind: 'home', photo: m[1], all: true };
    return { base: '/', kind: 'home' };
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
      document.title = r.kind === 'm' && MEM[r.id] ? 'In loving memory of ' + MEM[r.id].n : r.kind === 'p' && BY[r.id] ? 'Shukriya, ' + BY[r.id].sn : r.kind === 'c' && EV.find(function (e) { return e.id === r.id; }) ? EV.find(function (e) { return e.id === r.id; }).en + ' · Khalil & Shereen' : 'Shukriya · Khalil & Shereen';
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
    img.alt = EV[PH[i][1]].en + ' photo';
    $('lbCap').textContent = EV[PH[i][1]].en + (PH[i][6] ? ' · ' + fmtTime(PH[i][6]) : '') + ' · ' + (k + 1) + ' of ' + list.length;
    var tg = tagsOf(i);
    $('lbWho').innerHTML = tg.length ? tg.map(function (t) { var p = P[t[0]]; return '<a href="#/p/' + p.s + '"><img src="' + face(p) + '" alt="" width="28" height="28">' + esc(p.sn) + '</a>'; }).join('') : '<span class="none">Nobody we could name in this one. Is it you?</span>';
    $('lbRingBtn').hidden = !tg.length;
    var dl = $('lbDl'); dl.href = web(i); dl.setAttribute('download', dlName(i));
    [list[k + 1], list[k - 1]].forEach(function (j) { if (j != null) { var im = new Image(); im.src = web(j); } });
  }
  function drawRings(i) {
    var W = PH[i][4], H = PH[i][5];
    $('lbRings').innerHTML = tagsOf(i).map(function (t) {
      var p = P[t[0]], cx = (t[1] + t[3] / 2) * 100, cy = (t[2] + t[4] / 2) * 100;
      var d = Math.max(t[3], t[4] * H / W) * 150;
      return '<a href="#/p/' + p.s + '" style="left:' + cx + '%;top:' + cy + '%;width:' + d + '%;aspect-ratio:1;transform:translate(-50%,-50%)"><span>' + esc(p.sn) + '</span></a>';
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
    function names(ps, big) { return '<div class="nm">' + ps.map(function (p) { return '<span><img src="' + face(p) + '" alt="" loading="lazy">' + esc(p.sn) + '</span>'; }).join('') + '</div>'; }
    function grp(g) { var x = S.groups.find(function (r) { return r[0] === g; }); return x ? [].concat.apply([], x[2]).map(function (s) { return BY[s]; }) : []; }
    function blk(title, inner, cls) { return '<div class="blk' + (cls ? ' ' + cls : '') + '"><h4>' + esc(title) + '</h4>' + inner + '</div>'; }
    var by = function (s) { return BY[s]; };
    return [
      '<div class="blk" style="padding-top:8vh"><div class="pre">Khalil &amp; Shereen present</div></div>',
      '<div class="blk"><div class="title" lang="sd" dir="rtl">اسان جي شادي</div><div class="title-en">Asaan ji Shaadi</div><div class="line" style="margin-top:14px">A wedding three years in the making.<br>Filmed on every phone in the family.</div></div>',
      blk('Starring', names([by('khalil'), by('shereen')]), 'star'),
      blk('With the duas of', names(grp('parents'))),
      blk('Brother of the groom, sister of the bride', names(grp('siblings'))),
      blk('Our elders', names(grp('elders'))),
      blk('Mamas and Mamis', names(grp('mamas'))),
      blk('Khalas', names(grp('khalas'))),
      blk('Bhabhis', names(grp('bhabhis'))),
      blk('Cousins, in no particular order, so nobody fights', names(grp('cousins'))),
      blk('Family', names(grp('relatives'))),
      blk("Mami Anum's family", names(grp('anum'))),
      blk('Friends', names(grp('friends'))),
      blk('Nikkah read by', names([by('abdul-jabbar')])),
      blk('Behind the camera', '<div class="line">Every cousin, friend and phone that kept recording when we forgot to.</div>'),
      blk('Venue', '<div class="line">King\'s Banquet, Arif Builders, near Ball Gate, Sukkur</div>'),
      blk('Music', '<div class="line">Alfaaz, the instrumental we chose for our invitation</div>'),
      blk('In loving memory', '<div class="nm">' + (S.memorial || []).map(function (m) { return '<span><img src="p/m/' + m.s + '.jpg" alt="" loading="lazy">' + esc(m.n) + '</span>'; }).join('') + '</div><div class="line" style="margin-top:12px">and every elder we wished was there</div>'),
      '<div class="blk"><div class="line">And everyone whose name we did not catch:<br>you were there, and that is what counted.</div></div>',
      '<div class="blk end" id="crEnd" style="padding-bottom:20vh"><div class="title" lang="sd" dir="rtl">مهرباني</div><div class="title-en">Thank you</div><div class="line" style="margin-top:12px">Khalil &amp; Shereen · 22.11.2026</div></div>'
    ].join('');
  }
  function openCredits() {
    var c = $('credits'); if (!c.hidden) return;
    var roll = $('crRoll'); if (!roll.innerHTML) roll.innerHTML = buildCredits();
    c.hidden = false; document.body.classList.add('locked');
    playSong();
    crY = innerHeight * 0.55; crPaused = false; $('crPause').textContent = 'Pause'; crLast = 0;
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
  $('crPause').onclick = function () { crPaused = !crPaused; this.textContent = crPaused ? 'Play' : 'Pause'; };
  $('credits').addEventListener('wheel', function (e) { crY = Math.min(innerHeight, Math.max(crEnd, crY - e.deltaY)); }, { passive: true });
  (function () { var y0 = null; var c = $('credits');
    c.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; crPaused = true; }, { passive: true });
    c.addEventListener('touchmove', function (e) { if (y0 == null) return; var y = e.touches[0].clientY; crY = Math.min(innerHeight, Math.max(crEnd, crY + (y - y0))); y0 = y; }, { passive: true });
    c.addEventListener('touchend', function () { y0 = null; crPaused = $('crPause').textContent === 'Play'; }, { passive: true });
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
    sb.setAttribute('aria-label', song.muted || song.paused ? 'Play music' : 'Mute music');
  };

  /* ---------- cover ---------- */
  if (!location.hash && window.START) history.replaceState(null, '', here() + window.START);
  var r0 = parse(location.hash);
  if (r0.kind === 'm' && MEM[r0.id]) {
    $('coverFor').hidden = false; $('coverStar').hidden = true;
    $('coverAv').src = 'p/m/' + r0.id + '.jpg'; $('coverTo').textContent = 'In loving memory of ' + MEM[r0.id].n;
  }
  if (r0.kind === 'p' && BY[r0.id]) {
    var p0 = BY[r0.id];
    $('coverFor').hidden = false; $('coverStar').hidden = true;
    $('coverAv').src = face(p0); $('coverTo').textContent = p0.g === 'couple' ? 'Starring ' + p0.sn : 'For ' + p0.sn;
  }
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
    $('wrap').hidden = false; route();
    if (reduce) { cover.hidden = true; return; }
    cover.classList.add('opening');
    requestAnimationFrame(function () { requestAnimationFrame(function () { cover.classList.add('open'); }); });
    rain();
    setTimeout(function () { cover.hidden = true; }, 1500);
  }
  $('openBtn').addEventListener('click', openCard);
})();
