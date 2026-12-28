(() => {
  const KEY = 'ai-lesson-v1';
  const chapters = [...document.querySelectorAll('.ch')];
  const nav = document.getElementById('toc');
  const side = document.getElementById('side');
  const menu = document.getElementById('menu');
  const toast = document.getElementById('toast');
  const narrow = matchMedia('(max-width: 900px)');
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch {} };

  let timer;
  const say = msg => {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('on'), 1600);
  };

  // 단계 번호를 누르면 완료 표시
  chapters.forEach(ch => ch.querySelectorAll('.steps > li').forEach((li, i) => {
    const id = `${ch.id}-${i + 1}`;
    const b = document.createElement('button');
    b.className = 'tick';
    b.type = 'button';
    const paint = () => {
      b.setAttribute('aria-pressed', String(!!done[id]));
      b.setAttribute('aria-label', `${i + 1}단계 ${done[id] ? '완료됨' : '완료로 표시'}`);
    };
    b.onclick = () => { done[id] ? delete done[id] : done[id] = 1; save(); paint(); progress(); };
    li.prepend(b);
    li.repaint = paint;
    paint();
  }));

  // 복사 상자
  const copyText = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch {}
    const t = document.createElement('textarea');
    t.value = text;
    t.style.cssText = 'position:fixed;opacity:0';
    document.body.append(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    t.remove();
    return ok;
  };
  document.querySelectorAll('pre[data-copy]').forEach(pre => {
    const label = pre.dataset.copy;
    const box = document.createElement('div');
    box.className = 'copy' + (pre.hasAttribute('data-mono') ? ' mono' : '');
    const bar = document.createElement('div');
    bar.className = 'bar';
    const name = document.createElement('span');
    name.textContent = label;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = '복사';
    b.setAttribute('aria-label', `${label} 복사`);
    b.onclick = async () => say(await copyText(pre.textContent.trim()) ? '복사했습니다' : '복사가 막혀 있습니다. 글을 직접 선택해 주세요');
    bar.append(name, b);
    pre.replaceWith(box);
    box.append(bar, pre);
  });

  // 외부 링크는 새 창
  document.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });

  // 목차와 이전·다음
  chapters.forEach((ch, i) => {
    const a = document.createElement('a');
    a.href = '#' + ch.id;
    a.innerHTML = '<span class="n"></span><span class="t"></span><span class="ok"></span>';
    a.children[0].textContent = i + 1;
    a.children[1].textContent = ch.dataset.title;
    nav.append(a);
    const p = document.createElement('nav');
    p.className = 'pager';
    p.setAttribute('aria-label', '이전 다음');
    const link = (t, text, cls) => {
      const x = document.createElement(t ? 'a' : 'span');
      if (t) { x.href = '#' + t.id; x.className = cls; x.textContent = text; }
      return x;
    };
    const prev = chapters[i - 1], next = chapters[i + 1];
    p.append(link(prev, '이전', 'btn line'), link(next, next && `다음: ${next.dataset.title}`, 'btn'));
    ch.append(p);
  });

  function progress() {
    let all = 0, fin = 0;
    chapters.forEach((ch, i) => {
      const n = ch.querySelectorAll('.steps > li').length;
      const d = ch.querySelectorAll('.tick[aria-pressed="true"]').length;
      all += n; fin += d;
      nav.children[i].children[2].textContent = n && n === d ? '✓' : '';
    });
    document.getElementById('prog').textContent = `실습 ${fin} / ${all}`;
  }

  const closeMenu = () => { side.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.onclick = () => menu.setAttribute('aria-expanded', String(side.classList.toggle('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.querySelector('main').addEventListener('click', () => narrow.matches && closeMenu());

  let first = true;
  function show() {
    const cur = chapters.find(c => '#' + c.id === location.hash) || chapters[0];
    chapters.forEach((c, i) => {
      c.hidden = c !== cur;
      c === cur ? nav.children[i].setAttribute('aria-current', 'page') : nav.children[i].removeAttribute('aria-current');
    });
    document.title = `${cur.dataset.title} | AI에게 일 맡기기`;
    closeMenu();
    scrollTo(0, 0);
    if (!first) cur.querySelector('h1').focus({ preventScroll: true });
    first = false;
  }
  chapters.forEach(c => { c.querySelector('h1').tabIndex = -1; c.querySelector('h1').style.outline = 'none'; });
  addEventListener('hashchange', show);

  document.getElementById('reset').onclick = () => {
    const old = done;
    done = {};
    save();
    document.querySelectorAll('.steps > li').forEach(li => li.repaint());
    progress();
    say(Object.keys(old).length ? '실습 표시를 지웠습니다' : '지울 표시가 없습니다');
  };

  progress();
  show();
})();
