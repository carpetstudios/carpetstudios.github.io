// The front page's three phones are a hand of cards: every few seconds the one
// on the right comes over the top, the front one drops to the left, and the
// left one slides round behind. Tap a phone to bring it forward, or drag the
// hand sideways. Without this script they stay in the still fan from site.css.
(() => {
  const fan = document.querySelector('.hero-phones');
  const phones = [...fan.querySelectorAll('.hero-phone')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // A phone's place in the hand is a number: 0 in front, 1 on the right, -1 on
  // the left, 1.5 (the same spot as -1.5) at the back. These are its poses at
  // each half step from -1.5; x and y are in phone widths. Halfway round, the
  // two front phones stand clear of each other, so they can trade places
  // without passing through one another.
  const X = [0, -0.56, -0.57, 0, 0.57, 0.56];
  const Y = [0.08, 0.13, 0.03, 0, 0.03, 0.13];
  const TILT = [0, -10, -7, -2, 5, 9];
  const SIZE = [0.76, 0.86, 0.92, 1, 0.92, 0.86];

  const REST = 4200;    // ms between turns
  const STIFFNESS = 36; // a heavy spring: about half a second, a small overshoot
  const DAMPING = 8.2;

  let turn = 0;         // how far the hand has turned; whole numbers are at rest
  let target = 0;
  let speed = 0;
  let frame = 0;
  let last = 0;
  let timer = 0;
  let drag = null;
  let dragged = false;
  let hovered = false;
  let onScreen = false;
  let byItself = true;  // until the visitor takes the hand

  const place = (i) => {
    const p = (i - 1 - turn + 1.5) % 3;
    return (p < 0 ? p + 3 : p) - 1.5;
  };

  // A smooth curve through the poses, joined end to end.
  const pose = (values, at) => {
    const k = (at + 1.5) * 2;
    const i = Math.floor(k);
    const t = k - i;
    const a = values[(i + 5) % 6], b = values[i % 6], c = values[(i + 1) % 6], d = values[(i + 2) % 6];
    return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  };

  const draw = () => {
    phones.forEach((phone, i) => {
      const at = place(i);
      const far = Math.abs(at);
      const size = pose(SIZE, at);
      phone.style.transform =
        `translate(calc(-50% + var(--w) * ${pose(X, at).toFixed(4)}), calc(-50% + var(--w) * ${pose(Y, at).toFixed(4)})) ` +
        `rotate(${pose(TILT, at).toFixed(3)}deg) scale(${size.toFixed(4)})`;
      phone.style.zIndex = far < 0.5 ? 3 : far < 1.02 ? 2 : 1;

      // The label keeps its size, leans outward, and hides behind the hand.
      const label = phone.firstElementChild;
      const lean = Math.max(-28, Math.min(18, at * (at < 0 ? 28 : 18)));
      label.style.transform = `translate(${lean.toFixed(2)}%) scale(${(1 / size).toFixed(4)})`;
      label.style.opacity = Math.max(0, Math.min(1, (1.2 - far) * 6)).toFixed(3);
    });
  };

  const step = (now) => {
    const h = 1 / 240;
    let left = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!drag) {
      for (; left > 0; left -= h) {
        speed += ((target - turn) * STIFFNESS - speed * DAMPING) * h;
        turn += speed * h;
      }
      if (Math.abs(target - turn) < 0.0005 && Math.abs(speed) < 0.005) {
        turn = target;
        speed = 0;
      }
    }
    draw();
    frame = drag || turn !== target ? requestAnimationFrame(step) : 0;
    if (!frame) waitForNext();
  };

  const run = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const go = (to) => {
    clearTimeout(timer);
    target = to;
    phones.forEach((phone, i) => {
      phone.querySelector('button').setAttribute('aria-pressed', (i - 1 - to) % 3 === 0);
    });
    if (still.matches) turn = to;
    run();
  };

  const waitForNext = () => {
    clearTimeout(timer);
    if (byItself && onScreen && !hovered && !drag && !document.hidden && !still.matches && !fan.contains(document.activeElement)) {
      timer = setTimeout(() => go(target + 1), REST);
    }
  };

  // Labels become buttons, so the hand works from the keyboard too.
  phones.forEach((phone, i) => {
    const button = document.createElement('button');
    const label = phone.firstElementChild;
    button.type = 'button';
    button.textContent = label.textContent;
    button.setAttribute('aria-pressed', i === 1);
    label.replaceChildren(button);
    phone.querySelector('img').draggable = false;
  });

  fan.addEventListener('click', (e) => {
    const i = phones.indexOf(e.target.closest('.hero-phone'));
    if (dragged || i < 0) return;
    byItself = false;
    const from = (((i - target) % 3) + 3) % 3; // 1 in front, 2 on the right, 0 on the left
    const fromKeyboard = e.detail === 0;
    if (from !== 1) go(target + from - 1);
    else if (!fromKeyboard) go(target + 1);
  });

  fan.addEventListener('pointerdown', (e) => {
    dragged = false;
    if (!e.isPrimary || e.button || still.matches) return;
    drag = { x: e.clientX, from: turn, home: target, width: phones[0].offsetWidth * 1.14, at: turn, time: e.timeStamp, speed: 0 };
    clearTimeout(timer);
  });

  fan.addEventListener('pointermove', (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (!dragged) {
      if (Math.abs(dx) < 6) return;
      dragged = true;
      byItself = false;
      fan.setPointerCapture(e.pointerId);
    }
    turn = Math.max(drag.home - 1.15, Math.min(drag.home + 1.15, drag.from - dx / drag.width));
    const dt = (e.timeStamp - drag.time) / 1000;
    if (dt > 0) {
      drag.speed = 0.6 * (turn - drag.at) / dt + 0.4 * drag.speed;
      drag.at = turn;
      drag.time = e.timeStamp;
    }
    run();
  });

  const release = (e) => {
    if (!drag || !e.isPrimary) return;
    const { home, speed: flick, time } = drag;
    drag = null;
    if (!dragged) {
      if (turn !== target) run();
      else waitForNext();
      return;
    }
    speed = e.timeStamp - time < 80 ? Math.max(-7, Math.min(7, flick)) : 0;
    go(Math.max(home - 1, Math.min(home + 1, Math.round(turn + speed * 0.18))));
  };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  // It rests under the mouse or the keyboard, off screen and in a hidden tab.
  fan.addEventListener('pointerenter', (e) => { hovered = e.pointerType === 'mouse'; waitForNext(); });
  fan.addEventListener('pointerleave', () => { hovered = false; if (!frame) waitForNext(); });
  fan.addEventListener('focusin', () => clearTimeout(timer));
  fan.addEventListener('focusout', () => setTimeout(waitForNext));
  document.addEventListener('visibilitychange', waitForNext);
  still.addEventListener('change', waitForNext);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    waitForNext();
  }, { threshold: 0.4 }).observe(fan);

  fan.classList.add('is-live');
  draw();
})();
