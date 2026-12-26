// 首頁說明小格子：一次只開一個；按 ✕、按外面暗處或 Esc 都會關
const tiles = [...document.querySelectorAll('details.guide-tile')];

function close(tile) {
  if (!tile.open) return;
  tile.open = false;
  tile.querySelector('summary').focus({ preventScroll: true });
}

for (const tile of tiles) {
  tile.addEventListener('toggle', () => {
    if (tile.open) for (const other of tiles) if (other !== tile) other.open = false;
  });
  tile.querySelector('.guide-close').addEventListener('click', () => close(tile));
  tile.addEventListener('click', event => { if (event.target === tile) close(tile); });
}
document.addEventListener('keydown', event => { if (event.key === 'Escape') tiles.forEach(close); });
