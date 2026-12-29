/* Three short original demo challenges. Nothing is stored or sent. */
(function () {
  const rnd = n => Math.floor(Math.random() * n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function symmetryFigure() {
    const cells = Array(36).fill(false);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (Math.random() < .45) cells[r * 6 + c] = cells[r * 6 + 5 - c] = true;
    const answer = Math.random() < .5;
    if (!answer) { const i = rnd(6) * 6 + 3 + rnd(3); cells[i] = !cells[i]; }
    return { cells, answer };
  }
  function dotSequence(len) {
    const s = shuffle([...Array(16).keys()]).slice(0, len);
    s[len - 1] = s[rnd(len - 3)]; // one repeated cell
    return s;
  }
  const apply = (code, row) => code.map(i => row[i]);
  const swap = c => { const a = c.slice(), i = rnd(5); let j = rnd(4); if (j >= i) j++; [a[i], a[j]] = [a[j], a[i]]; return a; };
  function switchTask() {
    const input = shuffle(['●', '▲', '■', '★', '◆']);
    const known = shuffle([0, 1, 2, 3, 4]);
    let options;
    do { const a = shuffle([0, 1, 2, 3, 4]), b = swap(a); options = [a, b, swap(b)]; }
    while (new Set(options.map(String)).size < 3);
    options = shuffle(options);
    const correct = rnd(3), hiddenFirst = Math.random() < .5;
    const output = hiddenFirst ? apply(known, apply(options[correct], input)) : apply(options[correct], apply(known, input));
    return { input, known, options, correct, hiddenFirst, output };
  }
  const value = (a, b, c, d) => a * b - c * d;
  function equationTask() {
    for (;;) {
      const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const n = value(...d);
      if (n > 9 && n < 60) return { target: n, solution: d };
    }
  }
  if (typeof module !== 'undefined') module.exports = { symmetryFigure, dotSequence, switchTask, equationTask, apply, value };
  if (typeof document === 'undefined') return;

  const box = document.getElementById('demo');
  if (!box) return;
  const stage = box.querySelector('.stage');
  let run = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const stop = () => { run++; timers.forEach(clearTimeout); timers = []; };
  function el(tag, cls, text, parent = stage) {
    const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent.appendChild(e); return e;
  }
  const button = (label, fn, parent, cls = 'opt') => { const b = el('button', cls, label, parent); b.type = 'button'; b.onclick = fn; return b; };
  function clear(title) { stage.textContent = ''; el('p', 'task', title); }
  function timeBar(seconds, onEnd) {
    const bar = el('div', 'bar'); const fill = el('i', '', null, bar);
    fill.style.animationDuration = seconds + 's';
    later(onEnd, seconds * 1000);
  }
  function finish(score, total, notes = []) {
    stop(); clear('');
    el('p', 'score', score + ' / ' + total);
    notes.forEach(n => el('p', 'result', n));
    el('p', '', score === total ? 'Clean run. The app goes further: longer sequences and tighter limits.'
      : 'Harder than it looks? Better to find out here than on the day. Time to practise.');
    const a = el('a', 'badge');
    const img = el('img');
    img.src = 'https://toolbox.marketingtools.apple.com/api/badges/download-on-the-app-store/black/en-us';
    img.alt = 'Download on the App Store'; img.width = 160; img.height = 54;
    a.append(img);
    a.href = 'https://apps.apple.com/app/id6838481060';
    el('p', 'updated', 'Pick a challenge above to try again. This is a mindblow demo, not a score on any real test.');
  }

  function memory() {
    const seq = dotSequence(6), figs = seq.map(symmetryFigure);
    let i = 0, judged = 0;
    const board = (cells, cls) => { const g = el('div', cls); return cells.map(on => el('span', on ? 'on' : '', null, g)); };
    function dot() {
      clear('Dot ' + (i + 1) + ' of 6. Remember where it is.');
      board([...Array(16).keys()].map(k => k === seq[i]), 'dots');
      later(question, 600);
    }
    function question() {
      stop(); clear('Symmetrical left to right?');
      board(figs[i].cells, 'fig');
      let done = false;
      const answer = v => { if (done) return; done = true; if (v === figs[i].answer) judged++; stop(); i++; i < 6 ? dot() : recall(); };
      const row = el('div', 'row'); button('Yes', () => answer(true), row); button('No', () => answer(false), row);
      timeBar(3, () => answer(null));
    }
    function recall() {
      clear('Now tap the 6 dots in order.');
      const g = el('div', 'dots'), picked = [];
      for (let k = 0; k < 16; k++) button('', () => {
        picked.push(k); g.children[k].classList.add('hit'); later(() => g.children[k].classList.remove('hit'), 180);
        if (picked.length === 6) finish(picked.filter((p, n) => p === seq[n]).length + judged, 12,
          ['Dots in the right place: ' + picked.filter((p, n) => p === seq[n]).length + ' of 6', 'Symmetry: ' + judged + ' of 6']);
      }, g, '');
    }
    dot();
  }

  function rules() {
    let round = 0, score = 0;
    function next() {
      stop();
      if (round === 3) return finish(score, 3);
      const t = switchTask(); round++;
      clear('Round ' + round + ' of 3. Which code is hidden?');
      el('p', 'symbols', t.input.join(' '));
      const known = t.known.map(x => x + 1).join(' ');
      el('p', 'code', t.hiddenFirst ? '? ? ? ? ?' : known);
      el('p', 'code', t.hiddenFirst ? known : '? ? ? ? ?');
      el('p', 'symbols', t.output.join(' '));
      const row = el('div', 'row');
      let done = false;
      const answer = k => { if (done) return; done = true; if (k === t.correct) score++; next(); };
      t.options.forEach((o, k) => button(o.map(x => x + 1).join(' '), () => answer(k), row));
      el('p', 'updated', 'Each code lists which position moves into each place.');
      timeBar(20, () => answer(-1));
    }
    next();
  }

  function equations() {
    let round = 0, score = 0;
    function next() {
      stop();
      if (round === 2) return finish(score, 2);
      const t = equationTask(); round++;
      clear('Round ' + round + ' of 2. Four different digits, 1 to 9.');
      const line = el('p', 'eq'), picked = [];
      const draw = () => { const s = [0, 1, 2, 3].map(k => picked[k] ?? '▢'); line.textContent = `${s[0]} × ${s[1]} − ${s[2]} × ${s[3]} = ${t.target}`; };
      draw();
      const pad = el('div', 'pad'); let done = false;
      const end = ok => { if (done) return; done = true; if (ok) score++; next(); };
      for (let n = 1; n <= 9; n++) button(n, () => {
        if (picked.length > 3 || picked.includes(n)) return;
        picked.push(n); draw();
        if (picked.length === 4 && value(...picked) === t.target) later(() => end(true), 300);
      }, pad);
      button('⌫', () => { picked.pop(); draw(); }, pad);
      button('Skip', () => end(false), stage);
      timeBar(30, () => end(false));
    }
    next();
  }

  const games = { memory, rules, equations };
  box.querySelectorAll('[data-demo]').forEach(b => b.onclick = () => { stop(); games[b.dataset.demo](); });
})();
