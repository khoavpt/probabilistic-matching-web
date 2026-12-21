const overviewVideo = document.querySelector('#overview-video');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

overviewVideo.addEventListener('loadedmetadata', () => {
  document.querySelector('#overview-placeholder').hidden = true;
  document.querySelector('#overview-caption').hidden = true;
  overviewVideo.hidden = false;

  if (!reducedMotion.matches) {
    overviewVideo.play().catch(() => {
      // The native controls remain available if the browser blocks autoplay.
    });
  }
}, { once: true });

overviewVideo.preload = 'metadata';
overviewVideo.src = 'assets/overview.mp4';

const playbackThreshold = 0.65;
const resultObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => {
    for (const { target: video, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting && !video.paused) {
        video.pause();
      } else if (intersectionRatio >= playbackThreshold && video.paused &&
                 !video.ended && !reducedMotion.matches) {
        video.play().catch(() => {
          // The play button remains available if the browser blocks autoplay.
        });
      }
    }
  }, { threshold: [0, playbackThreshold] })
  : null;

for (const result of document.querySelectorAll('.result')) {
  const video = result.querySelector('video');
  const button = result.querySelector('.play-button');
  video.controls = false;
  button.hidden = false;
  resultObserver?.observe(video);

  button.addEventListener('click', () => {
    resultObserver?.unobserve(video);
    video.controls = true;
    if (video.readyState > 0) video.currentTime = 0;
    video.play().catch(() => {
      video.focus();
    });
  });
}

const copyButton = document.querySelector('.copy-button');
const citation = document.querySelector('#bibtex');
const copyStatus = document.querySelector('#copy-status');
let copyReset;

copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(copyReset);

  try {
    await navigator.clipboard.writeText(citation.textContent);
    copyButton.textContent = 'Copied';
    copyStatus.textContent = 'BibTeX copied to clipboard.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = 'Text selected';
    copyStatus.textContent = 'BibTeX selected. Use your device’s copy command.';
  }

  copyReset = setTimeout(() => {
    copyButton.textContent = 'Copy BibTeX';
    copyStatus.textContent = '';
  }, 2500);
});
