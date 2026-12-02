/* The AppSec Dispatch: page behaviour. No dependencies. Settings live in config.js. */
(function () {
  'use strict';

  var CFG = window.PORTFOLIO_CONFIG || {};
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var OPEN_LABEL = 'Collapse', CLOSED_LABEL = 'Continue reading →';

  /* ------------------------------------------------------------------ *
   * Masthead volume: years of experience (Roman) · extra months
   * ------------------------------------------------------------------ */
  function volume() {
    var now = new Date();
    var toM = function (s) { if (!s) return now.getFullYear() * 12 + now.getMonth(); var p = s.split('-'); return +p[0] * 12 + (+p[1] - 1); };
    var months = (CFG.experience || []).reduce(function (t, s) { return t + Math.max(0, toM(s[1]) - toM(s[0])); }, 0);
    var yrs = Math.floor(months / 12), mos = months % 12, n = yrs, r = '';
    [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(function (p) { while (n >= p[0]) { r += p[1]; n -= p[0]; } });
    $$('[data-js=volno]').forEach(function (el) {
      el.textContent = 'Vol. ' + r + ' · No. ' + mos;
      el.title = yrs + ' years ' + mos + ' months of experience';
    });
  }

  /* ------------------------------------------------------------------ *
   * Expand / collapse: work history, case studies, features, skills
   * ------------------------------------------------------------------ */
  // A "grow box" animates open through the .is-open class; other panels use [hidden]
  function isOpen(panel) { return panel.classList.contains('grow-box') ? panel.classList.contains('is-open') : !panel.hidden; }
  function setPanel(panel, label, ctls, open) {
    if (panel.classList.contains('grow-box')) panel.classList.toggle('is-open', open); else panel.hidden = !open;
    if (label) label.textContent = open ? OPEN_LABEL : CLOSED_LABEL;
    ctls.forEach(function (c) { c.setAttribute('aria-expanded', String(open)); });
  }

  // Collapsing an entry whose top has scrolled off screen: glide back to it
  function keepInView(node) {
    if (node.getBoundingClientRect().top >= 0) return;
    var t0 = performance.now();
    (function step() {
      var d = node.getBoundingClientRect().top - 24;
      window.scrollBy({ top: d * 0.16, left: 0, behavior: 'instant' });
      var t = performance.now() - t0;
      if (t < 1400 && (t < 700 || Math.abs(d) > 2)) requestAnimationFrame(step);
    })();
  }

  // A set of entries with an optional "Read all" / "Close all" button
  function group(items, allButton, set, opened) {
    function sync() { if (allButton) allButton.textContent = items.every(opened) ? 'Close all' : 'Read all'; }
    if (allButton) allButton.addEventListener('click', function () {
      var all = items.every(opened);
      items.forEach(function (i) { set(i, !all); });
      sync();
    });
    return {
      toggle: function (item) { var open = !opened(item); if (!open) keepInView(item); set(item, open); sync(); },
      open: function (item) { set(item, true); sync(); }
    };
  }

  // Work history ("The record"): the whole entry is the control
  var jobEls = $$('[data-js=job]');
  var jobs = group(jobEls, $('[data-js=jobs-all]'),
    function (j, open) { setPanel($('[data-js=job-more]', j), $('[data-js=job-label]', j), [j], open); },
    function (j) { return isOpen($('[data-js=job-more]', j)); });
  jobEls.forEach(function (job) {
    job.addEventListener('click', function () { jobs.toggle(job); });
    job.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jobs.toggle(job); } });
  });

  // Case studies ("Lessons"): the heading block and the link under the story both toggle
  var caseEls = $$('[data-js=case]');
  var cases = group(caseEls, $('[data-js=cases-all]'),
    function (c, open) {
      setPanel($('[data-js=case-more]', c), $('[data-js=case-label]', c), $$('[data-js=case-toggle]', c), open);
      c.classList.toggle('case-open', open);
    },
    function (c) { return isOpen($('[data-js=case-more]', c)); });
  caseEls.forEach(function (c) {
    $$('[data-js=case-toggle]', c).forEach(function (b) { b.addEventListener('click', function () { cases.toggle(c); }); });
  });

  // Features ("Continue reading")
  $$('[data-js=feat-toggle]').forEach(function (btn) {
    var more = $('[data-js=feat-more]', btn.closest('article'));
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', function () { setPanel(more, btn, [btn], !isOpen(more)); });
  });

  // Skills groups (+ / −)
  var skillBtns = $$('[data-js=skill-toggle]');
  var skills = group(skillBtns, $('[data-js=skills-all]'),
    function (btn, open) {
      setPanel($('[data-js=skill-panel]', btn.parentElement), null, [btn], open);
      $('[data-js=skill-icon]', btn).textContent = open ? '−' : '+';
    },
    function (btn) { return isOpen($('[data-js=skill-panel]', btn.parentElement)); });
  skillBtns.forEach(function (btn) { btn.addEventListener('click', function () { skills.toggle(btn); }); });

  /* ------------------------------------------------------------------ *
   * In-page links: open a case study before scrolling to it
   * ------------------------------------------------------------------ */
  function flash(tt, id) {
    var fired = false, fb;
    function fire() {
      if (fired) return; fired = true; clearTimeout(fb);
      var pr = tt.parentElement;
      var row = id === 'contact' ? (document.getElementById('contact') || tt) : (pr && pr.getBoundingClientRect().height < 90) ? pr : tt;
      [tt, row].forEach(function (n) { n.classList.remove('title-flash', 'row-flash'); });
      void tt.offsetWidth;
      tt.classList.add('title-flash'); row.classList.add('row-flash');
      setTimeout(function () { tt.classList.remove('title-flash'); row.classList.remove('row-flash'); }, 2700);
    }
    fb = setTimeout(fire, 2200);
    window.addEventListener('scrollend', function () { setTimeout(fire, 80); }, { once: true });
  }
  function goTo(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    if (el.matches('[data-js=case]')) cases.open(el);
    if (el.matches('[data-js=job]')) jobs.open(el);
    setTimeout(function () {
      // Land below the section index: the page itself for page sections, the element for the rest
      var sn = $('[data-strip]'), bar = (sn ? sn.getBoundingClientRect().height : 0) + 8, gap = 24, target = el;
      if (id === 'bylines' || id === 'cv' || id === 'about') gap = bar;
      if (['off-cv', 'work', 'skills', 'kind-words', 'contact'].indexOf(id) > -1) {
        var pg = el.closest('[data-page]'); if (pg) { target = pg; gap = bar; }
      }
      // offsetTop ignores the reveal animation's transforms, so the target is exact
      var y = 0; for (var n = target; n; n = n.offsetParent) y += n.offsetTop;
      window.scrollTo({ top: y - gap, behavior: 'smooth' });
      history.replaceState(null, '', '#' + id);
      var tt = id === 'contact' || id === 'bylines' ? target.querySelector('[data-flash]')
        : target.matches('h1,h2,h3') ? target : (target.querySelector('h2') || target.querySelector('h3'));
      if (tt && id !== 'top') flash(tt, id);
    }, 60);
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    if (goTo(decodeURIComponent(a.getAttribute('href').slice(1)))) e.preventDefault();
  });
  if (location.hash.length > 1) window.addEventListener('load', function () { goTo(decodeURIComponent(location.hash.slice(1))); });

  /* ------------------------------------------------------------------ *
   * Front-page headline: each line sized to the full column width
   * ------------------------------------------------------------------ */
  function fit() {
    $$('[data-fit]').forEach(function (s) {
      s.style.fontSize = '';
      var w = s.parentElement.clientWidth, sw = s.offsetWidth;
      if (!w || !sw) return;
      var size = parseFloat(getComputedStyle(s).fontSize);
      // Text width does not scale exactly with font size (hinting), so measure again and correct
      for (var i = 0; i < 3; i++) {
        size = Math.min(112, size * w / sw);
        s.style.fontSize = size + 'px';
        sw = s.offsetWidth;
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Section index: the strip under the masthead highlights the current section;
   * a copy slides down from the top edge once the strip has scrolled away
   * ------------------------------------------------------------------ */
  var bar = $('#stickybar'), strip = $('[data-strip]');
  function mark() {
    var vh = window.innerHeight, ids = ['#bylines', '#about', '#off-cv', '#work', '#skills', '#cv', '#kind-words', '#contact'], cur = ids[0];
    ids.forEach(function (h) {
      var el = $(h);
      if (el && el.getBoundingClientRect().top < (h === '#contact' ? vh * 0.7 : h === '#cv' ? Math.max(160, vh * 0.3) : Math.max(160, vh * 0.45))) cur = h;
    });
    if (vh + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1];
    var fb = $('.chat-fallback'), mn = $('#top');
    if (fb && mn) { var rr = Math.max(0, Math.round(document.documentElement.clientWidth - mn.getBoundingClientRect().right - 46)); if (fb._r !== rr) { fb._r = rr; fb.style.right = rr + 'px'; } }
    $$('[data-navlink]').forEach(function (a) { var c = a.getAttribute('data-navlink') === cur ? '#0f766e' : '#151412'; if (a._c !== c) { a._c = c; a.style.color = c; } });
    if (bar && strip) {
      var on = strip.getBoundingClientRect().bottom < 0 ? 1 : 0;
      if (bar._on !== on) {
        bar._on = on; bar.style.transform = on ? 'none' : 'translateY(-110%)'; bar.style.pointerEvents = on ? 'auto' : 'none';
        bar.setAttribute('aria-hidden', on ? 'false' : 'true');
        $$('a', bar).forEach(function (x) { x.tabIndex = on ? 0 : -1; });
      }
    }
  }
  var raf = 0;
  function tick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); }
  function layout() { fit(); mark(); }

  /* ------------------------------------------------------------------ *
   * Reveal-on-scroll
   * ------------------------------------------------------------------ */
  function reveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var els = $$('[data-reveal]');
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.06 });
    els.forEach(function (el) { el.classList.add('reveal'); io.observe(el); });
  }

  /* ------------------------------------------------------------------ *
   * Chat: Dialogflow CX Messenger, with a built-in starter panel
   * until real agent IDs are configured (or if Google's script fails)
   * ------------------------------------------------------------------ */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  var SVG_NS = 'http://www.w3.org/2000/svg';
  function icon(d, size) {
    var s = document.createElementNS(SVG_NS, 'svg'), p = document.createElementNS(SVG_NS, 'path');
    s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', 'chat-ico'); p.setAttribute('d', d); s.appendChild(p);
    return s;
  }

  // Answer text as paragraphs and bullet lists ("- " lines). Text only, never HTML.
  function answerText(text) {
    var kids = [], list = null;
    String(text).split('\n').forEach(function (line) {
      line = line.trim();
      if (!line) return;
      if (line.indexOf('- ') !== 0) { list = null; kids.push(el('p', { text: line })); return; }
      if (!list) { list = el('ul'); kids.push(list); }
      list.appendChild(el('li', { text: line.slice(2) }));
    });
    return el('div', { class: 'chat-text' }, kids);
  }

  function chat() {
    var df = CFG.dialogflow || {}, email = CFG.contactEmail || '';
    var endpoint = (CFG.chat || {}).endpoint || '';
    var live = df.projectId && df.agentId && !/^YOUR_/.test(df.projectId) && !/^YOUR_/.test(df.agentId);

    // Built-in panel
    var log = el('div', { class: 'chat-log', id: 'chat-log', role: 'log', 'aria-live': 'polite' }, []);
    var chips = el('div', { class: 'chat-chips' });
    var chipFor = [];
    var chipsLabel = el('div', { class: 'chat-chips-label', text: 'Try asking' }), askedAny = false;
    chips.appendChild(chipsLabel);
    // Label reads 'Try asking' until the first question, then 'Ask another'; hidden once every chip is used
    function syncChips() {
      askedAny = true;
      chipsLabel.textContent = 'Ask another';
      chipsLabel.hidden = !chips.querySelector('.chat-chip');
    }
    function say(question, s) {
      remember(question, s.a);
      var asked = el('div', { class: 'chat-msg chat-user', text: question });
      log.insertBefore(asked, chips);
      var links = el('div', { class: 'chat-links' }, (s.sections || []).filter(function (x) { return document.getElementById(x[0]); }).map(function (x) {
        return el('a', { href: '#' + x[0], class: 'chat-link', text: x[1] + ' →' });
      }));
      var ans = el('div', { class: 'chat-msg chat-bot' }, [answerText(s.a), links.childNodes.length ? el('div', { class: 'chat-links-label', text: 'Read more' }) : null, links.childNodes.length ? links : null]);
      log.insertBefore(ans, chips);
      syncChips();
      log.scrollTop = asked.offsetTop - 14;
    }
    (CFG.starters || []).forEach(function (s, i) {
      var b = el('button', { type: 'button', class: 'chat-chip', text: s.q });
      b.addEventListener('click', function () {
        if (waiting) return;
        b.remove();
        clearFollowups();
        say(s.q, s);
      });
      chipFor[i] = b;
      chips.appendChild(b);
    });

    // Starter chips, and typed questions identical to a written one, show that written answer.
    // Everything else (other typed questions, suggested follow-ups, job descriptions) goes to
    // the AI backend when `chat.endpoint` is set in config.js. If it is not set or gives no
    // answer, typed text gets a greeting or says so: it is never guessed from keywords, which
    // answered questions about other people with facts about him.
    var pool = (CFG.starters || []).concat(CFG.topics || []);
    function reply(question, kids) {
      var asked = el('div', { class: 'chat-msg chat-user', text: question });
      log.insertBefore(asked, chips);
      log.insertBefore(el('div', { class: 'chat-msg chat-bot' }, kids), chips);
      syncChips();
      log.scrollTop = asked.offsetTop - 14;
    }
    // Follow-up questions the AI suggests with an answer; replaced by the next question
    var followups = [], askedBefore = {};
    // the last few exchanges go with each question, so "and that one?" makes sense
    var talk = [];
    function remember(q, a) { talk = talk.concat({ q: q, a: a.slice(0, 600) }).slice(-3); }
    function clearFollowups() {
      followups.forEach(function (b) { b.remove(); });
      followups = [];
    }
    function showFollowups(list) {
      var shown = $$('.chat-chip', chips).map(function (b) { return b.textContent.toLowerCase(); });
      followups = (Array.isArray(list) ? list : []).filter(function (q) {
        return typeof q === 'string' && q && q.length <= 80 && !askedBefore[q.toLowerCase()] && shown.indexOf(q.toLowerCase()) < 0;
      }).slice(0, 2).map(function (q) {
        var b = el('button', { type: 'button', class: 'chat-chip', text: q });
        b.addEventListener('click', function () { if (!waiting) ask(q); });
        return b;
      });
      // suggestions go first, above the remaining starter questions
      var first = chipsLabel.nextSibling;
      followups.forEach(function (b) { chips.insertBefore(b, first); });
      if (followups.length) syncChips();
    }

    // The reply is untrusted: it is shown as text, and only these link targets are accepted
    var SAFE_LINK = /^(#[\w-]+$|https:\/\/(medium\.com|github\.com)\/)/;
    var waiting = false;
    function askBackend(question, fallback) {
      clearFollowups();
      askedBefore[question.toLowerCase()] = true;
      var asked = el('div', { class: 'chat-msg chat-user', text: question });
      var pending = el('div', { class: 'chat-msg chat-bot', text: 'Thinking…' });
      log.insertBefore(asked, chips);
      log.insertBefore(pending, chips);
      syncChips();
      log.scrollTop = asked.offsetTop - 14;
      waiting = true; send.disabled = true;
      var abort = new AbortController(), timer = setTimeout(function () { abort.abort(); }, 20000);
      fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: question, history: talk }),
        signal: abort.signal, credentials: 'omit'
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (data) {
        if (typeof data.answer !== 'string' || !data.answer) throw new Error('no answer');
        var links = (Array.isArray(data.links) ? data.links : []).filter(safe).slice(0, 3).map(chatLink);
        note.hidden = false;
        pending.textContent = '';
        pending.appendChild(answerText(data.answer));
        remember(question, data.answer);
        if (links.length) {
          pending.appendChild(el('div', { class: 'chat-links-label', text: 'Read more' }));
          pending.appendChild(el('div', { class: 'chat-links' }, links));
        }
        showFollowups(data.followups);
        log.scrollTop = asked.offsetTop - 14;
      }).catch(function (error) {
        console.warn('Chat: no AI answer, using the built-in one (' + error.message + ')');
        asked.remove(); pending.remove();
        note.hidden = true;
        fallback();
      }).then(function () {
        clearTimeout(timer);
        waiting = false; send.disabled = false;
      });
    }

    // What typed text gets without the AI
    function builtIn(text) {
      if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b/i.test(text) && text.split(/\s+/).length <= 3) {
        reply(text, ['Hello. Ask about Saksham’s work, or pick a topic below.']); return;
      }
      reply(text, ['Live answers are unavailable right now. Anything else: ', el('a', { href: 'mailto:' + email, text: email })]);
    }
    function ask(text) {
      text = text.trim().slice(0, 200);
      if (!text) return;
      // a question you have already answered word for word needs no model
      var plain = function (t) { return t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); };
      var known = pool.filter(function (p) { return plain(p.q) === plain(text); })[0];
      if (known) {
        var i = pool.indexOf(known);
        if (chipFor[i]) chipFor[i].remove();
        clearFollowups();
        say(text, known);
      } else if (endpoint) askBackend(text, function () { builtIn(text); }); else builtIn(text);
    }
    // Role match (job description): a larger box replaces the question input while it is open
    var fitForm = null;
    function safe(l) {
      return l && typeof l.label === 'string' && SAFE_LINK.test(l.href)
        && (l.href.charAt(0) !== '#' || document.getElementById(l.href.slice(1)));
    }
    function chatLink(l) {
      var inPage = l.href.charAt(0) === '#';
      var attrs = { href: l.href, class: 'chat-link', text: l.label + (inPage ? ' →' : ' ↗') };
      if (!inPage) { attrs.target = '_blank'; attrs.rel = 'noopener'; }
      return el('a', attrs);
    }
    function showFit(box, data) {
      box.textContent = '';
      if (data.notAJob) { box.textContent = 'That doesn’t read like a job description. Paste the role’s requirements.'; return; }
      var text = function (v) { return typeof v === 'string' ? v : ''; };
      var matches = Array.isArray(data.matches) ? data.matches.slice(0, 8) : [];
      if (matches.length) box.appendChild(el('div', { class: 'chat-links-label', text: 'Where his experience matches' }));
      matches.forEach(function (m) {
        box.appendChild(el('div', { class: 'chat-fit-item' }, [el('strong', { text: text(m.requirement) }),
          el('div', { text: '“' + text(m.evidence) + '” (' + text(m.source) + ')' }), m.link && safe(m.link) ? chatLink(m.link) : null]));
      });
      box.appendChild(el('div', { class: 'chat-fit-item' }, [
        matches.length ? 'Matched by AI from his site, posts and projects. To discuss the whole role: ' : 'To discuss this role, reach out to him: ',
        chatLink({ href: '#contact', label: 'Contact' })]));
    }
    function checkFit(job) {
      clearFollowups();
      var asked = el('div', { class: 'chat-msg chat-user', text: 'My role' });
      var box = el('div', { class: 'chat-msg chat-bot', text: 'Matching his experience to your role…' });
      log.insertBefore(asked, chips);
      log.insertBefore(box, chips);
      syncChips();
      log.scrollTop = asked.offsetTop - 14;
      waiting = true; send.disabled = true;
      var abort = new AbortController(), timer = setTimeout(function () { abort.abort(); }, 60000);
      fetch(endpoint.replace(/\/ask$/, '/fit'), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobDescription: job }),
        signal: abort.signal, credentials: 'omit'
      }).then(function (r) {
        if (r.ok) return r.json();
        return r.json().catch(function () { return {}; }).then(function (body) {
          throw new Error(body.error === 'daily limit' ? body.error : 'HTTP ' + r.status);
        });
      }).then(function (data) {
        showFit(box, data);
      }).catch(function (error) {
        console.warn('Chat: role match failed (' + error.message + ')');
        box.textContent = error.message === 'HTTP 429' ? 'Too many requests. Try again in a minute, or email '
          : error.message === 'daily limit' ? 'Role matching has reached today’s limit. Try again tomorrow, or send the role to '
          : 'Matching is unavailable right now. Send the role to ';
        box.appendChild(el('a', { href: 'mailto:' + email, text: email }));
      }).then(function () {
        clearTimeout(timer);
        waiting = false; send.disabled = false;
        log.scrollTop = asked.offsetTop - 14;
      });
    }
    function closeFit() {
      if (!fitForm) return;
      fitForm.remove(); fitForm = null; form.hidden = false;
    }
    function openFit() {
      if (waiting || fitForm) return;
      var area = el('textarea', { rows: '7', maxlength: '4000', 'aria-label': 'Job description', placeholder: 'Paste the job description (at least a few lines)' });
      var hint = el('div', { class: 'chat-fit-hint', role: 'status', text: 'Sent to an AI service. Remove anything confidential.' });
      var cancel = el('button', { type: 'button', text: 'Cancel' });
      fitForm = el('form', { class: 'chat-fit' }, [area, hint, el('div', { class: 'chat-fit-actions' }, [cancel, el('button', { type: 'submit', text: 'See the match' })])]);
      cancel.addEventListener('click', function () { closeFit(); input.focus(); });
      fitForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var job = area.value.trim();
        if (job.length < 80) { hint.textContent = 'That is too short: paste at least a few lines.'; return; }
        closeFit(); checkFit(job);
      });
      form.hidden = true;
      panel.appendChild(fitForm);
      area.focus();
    }
    if (endpoint) {
      var fitChip = el('button', { type: 'button', class: 'chat-chip chat-fit-chip', text: 'See how he fits your role' });
      fitChip.addEventListener('click', openFit);
      chips.appendChild(fitChip);
    }

    log.appendChild(chips);
    // shown only while answers come from the AI
    var note = el('div', { class: 'chat-note' }, ['AI answers can be wrong. Don’t type private information. Contact: ', el('a', { href: 'mailto:' + email, text: email })]);
    note.hidden = !endpoint;
    log.appendChild(note);

    var input = el('input', { type: 'text', maxlength: '200', autocomplete: 'off', 'aria-label': 'Your question', placeholder: 'Ask about his work, or pick one' });
    var send = el('button', { type: 'submit', text: 'Send' });
    var form = el('form', { class: 'chat-input' }, [input, send]);
    form.addEventListener('submit', function (e) { e.preventDefault(); if (waiting) return; ask(input.value); input.value = ''; input.focus(); });
    var panel = el('div', { class: 'chat-panel', role: 'dialog', 'aria-label': df.title || 'Ask the Press', id: 'chat-panel' }, [
      el('div', { class: 'chat-head' }, [el('div', { class: 'chat-sub', text: df.subtitle || '' })]),
      log,
      form
    ]);
    // Design's side tab: a closed face (speech bubble + "Ask the Press") and an open face (close cross)
    var openIco = icon('M6 6l12 12M18 6L6 18', 22);
    openIco.setAttribute('class', 'chat-ico');
    var talkIco = icon('M4 5h16v11H9l-5 4zM8 9h8M8 12h5', 20);
    talkIco.setAttribute('class', 'chat-ico chat-talk');
    var label = el('span', { class: 'chat-pill-label' }, ['Ask', document.createElement('br'), 'the', document.createElement('br'), 'Press']);
    var btn = el('button', { type: 'button', class: 'chat-bubble', 'aria-controls': 'chat-panel', 'aria-expanded': 'false', 'aria-label': df.title || 'Ask the Press' }, [
      el('span', { class: 'chat-face chat-face-open' }, [openIco]),
      el('span', { class: 'chat-face chat-face-closed' }, [talkIco, label])
    ]);
    var box = el('div', { class: 'chat-fallback' }, [panel, btn]);
    // Stop the idle nudge for the rest of the session once the visitor has opened the chat
    // (Skipped on localhost so the nudge always plays while developing.)
    var dev = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    function seen() { if (dev) return; btn.classList.add('chat-seen'); try { sessionStorage.setItem('chatSeen', '1'); } catch (e) {} }
    try { if (!dev && sessionStorage.getItem('chatSeen')) btn.classList.add('chat-seen'); } catch (e) {}
    function isShown() { return panel.classList.contains('chat-open'); }
    function setOpen(open) {
      if (open) seen();
      panel.classList.toggle('chat-open', open); btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close the assistant' : (df.title || 'Ask the Press'));
      btn.classList.toggle('is-open', open);
      if (open) { var f = $('.chat-chip', panel) || input; f.focus(); }
    }
    btn.addEventListener('click', function () { setOpen(!isShown()); });
    $$('[data-js=chat-open]').forEach(function (b) { b.addEventListener('click', function () { setOpen(!isShown()); }); });
    // On phones the open panel covers the page: close it once a section link is followed
    log.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.chat-link') && window.innerWidth <= 600) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isShown()) { setOpen(false); btn.focus(); } });
    document.body.appendChild(box);

    if (!live) return;
    // Live Dialogflow widget
    var m = el('df-messenger', { 'project-id': df.projectId, 'agent-id': df.agentId, location: df.location || 'global', 'language-code': df.languageCode || 'en', 'max-query-length': '-1' },
      [el('df-messenger-chat-bubble', { 'chat-title': df.title || 'Ask the Press', 'chat-subtitle': df.subtitle || '', 'placeholder-text': 'e.g. What did he find at the bank?' })]);
    document.body.appendChild(m);
    var sc = el('script', { src: df.scriptUrl, async: '' });
    sc.onerror = function () { m.remove(); };
    document.body.appendChild(sc);
    if (window.customElements) customElements.whenDefined('df-messenger').then(function () { box.remove(); });
  }

  /* ------------------------------------------------------------------ */
  volume();
  reveal();
  chat();
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  window.addEventListener('load', layout);
  window.addEventListener('resize', layout);
  window.addEventListener('scroll', tick, { passive: true });
  // Expanding sections changes page height: keep the index in step
  if ('ResizeObserver' in window) new ResizeObserver(tick).observe(document.body);
})();
