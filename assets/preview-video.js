(() => {
  // Each film plays only while at least half of it is on screen, never for
  // visitors who ask for reduced motion, and always has a visible pause
  // control (WCAG 2.2.2). Without script the browser's own controls stay.
  const figures = [...document.querySelectorAll('[data-preview-video]')];
  if (figures.length === 0) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = window.matchMedia('(max-width: 600px)');
  figures.forEach((figure) => {
    const video = figure.querySelector('video');
    const toggle = figure.querySelector('.journal-video-toggle');
    const states = [...toggle.querySelectorAll('[data-video-state]')];
    // A poster cannot carry a media query, so the portrait film's poster is swapped in here.
    if (narrow.matches && video.dataset.mobilePoster) video.poster = video.dataset.mobilePoster;
    // The browser picks the film once, at load; lock the frame to that film's
    // shape so rotating the phone or resizing the window does not letterbox it.
    if (video.dataset.mobilePoster) video.dataset.shape = narrow.matches ? 'tall' : 'wide';
    const label = () => {
      const state = video.paused ? 'paused' : 'playing';
      states.forEach((span) => { span.hidden = span.dataset.videoState !== state; });
    };
    video.removeAttribute('controls');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      if (video.paused) {
        figure.dataset.held = 'false';
        video.preload = 'auto';
        video.play().catch(label);
      } else {
        figure.dataset.held = 'true';
        video.pause();
      }
    });
    video.addEventListener('play', label);
    video.addEventListener('pause', label);
    label();
  });
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target.querySelector('video');
      if (entry.intersectionRatio >= 0.5) {
        if (reduceMotion.matches || entry.target.dataset.held === 'true') return;
        video.preload = 'auto';
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    });
  }, { threshold: [0, 0.5] });
  figures.forEach((figure) => observer.observe(figure));
})();
