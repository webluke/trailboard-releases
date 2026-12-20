(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme');
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');

  function paint(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    const title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    toggle.setAttribute('aria-label', title);
    toggle.title = title;
    for (const image of document.querySelectorAll('img[data-dark]')) {
      image.src = dark ? image.dataset.dark : image.dataset.light;
    }
  }

  paint(root.dataset.theme ? root.dataset.theme === 'dark' : systemTheme.matches);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    paint(root.dataset.theme !== 'dark');
    try { localStorage.setItem('trailboard-color', root.dataset.theme); } catch {}
  });
  systemTheme.addEventListener('change', event => {
    try { if (localStorage.getItem('trailboard-color')) return; } catch {}
    paint(event.matches);
  });

  const choices = document.querySelectorAll('.choice button');
  function show(active) {
    for (const choice of choices) {
      choice.setAttribute('aria-pressed', String(choice === active));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== active;
    }
  }
  for (const choice of choices) {
    choice.disabled = false;
    choice.addEventListener('click', () => show(choice));
  }
  if (choices.length) show(choices[0]);

  const headings = [...document.querySelectorAll('.prose :is(h2,h3)[id]')];
  const links = document.querySelectorAll('.toc nav a');
  if (links.length) {
    const highlight = () => {
      const active = headings.filter(h => h.getBoundingClientRect().top <= 115).pop();
      for (const link of links) {
        if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    };
    highlight();
    window.addEventListener('scroll', highlight, { passive: true });
  }

  if (!navigator.clipboard?.writeText) return;
  for (const code of document.querySelectorAll('pre > code')) {
    const pre = code.parentElement;
    const block = document.createElement('div');
    block.className = 'code-block';
    pre.replaceWith(block);
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.textContent = 'Copy';
    copy.setAttribute('aria-label', 'Copy code');
    const feedback = document.createElement('span');
    feedback.setAttribute('role', 'status');
    feedback.className = 'copy-status';
    block.append(pre, copy, feedback);
    let timeout;
    copy.addEventListener('click', async () => {
      clearTimeout(timeout);
      try {
        await navigator.clipboard.writeText(code.textContent.trimEnd());
        copy.textContent = 'Copied';
        feedback.textContent = 'Copied to clipboard';
      } catch {
        const selection = window.getSelection();
        selection.selectAllChildren(code);
        copy.textContent = 'Selected';
        feedback.textContent = 'Copy the selected code manually';
      }
      timeout = setTimeout(() => {
        copy.textContent = 'Copy';
        feedback.textContent = '';
      }, 2400);
    });
  }
})();
