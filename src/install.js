// Installing, updating and sharing. All of it is optional: the game runs fine where these are not allowed.
const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1, app = () => navigator.standalone === true || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches; let offer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; add(); });
function add() { const r = document.querySelector('.home .row'); if (!offer || !r || r.querySelector('.inst')) return; const b = document.createElement('button'); b.className = 'inst'; b.textContent = 'Install'; b.onclick = () => { const o = offer; offer = null; b.remove(); o?.prompt(); }; r.append(b); }
export function installer(g) {
  const h = g.ui.home.bind(g.ui); g.ui.home = () => { h(); add(); }; add();
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude || /^(localhost|127\.)/.test(location.hostname) && new URLSearchParams(location.search).has('sw')) navigator.serviceWorker.register('sw.js').catch(() => { });
  try { if (iOS && !app() && !window.claude && self === top && !localStorage.getItem('hundred-goose-tip')) { localStorage.setItem('hundred-goose-tip', '1'); setTimeout(() => g.state === 'home' && g.ui.toast('Play it like an app', 'Tap Share, then Add to Home Screen. It works offline.'), 5000); } } catch { }
}
export async function share(g, r) {
  const t = r.win ? `I drove 100 miles in 100 Miles or Goose${r.tows ? '. There is an asterisk' : ' with no tows'}. The curse is broken.` : `I made it ${r.mi.toFixed(1)} of 100 miles in 100 Miles or Goose before something fell off.`, u = /^https?:/.test(location.protocol) && self === top ? location.href.split(/[?#]/)[0] : ''; try { if (navigator.share && u) { await navigator.share({ title: '100 Miles or Goose', text: t, url: u }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(t + (u ? ' ' + u : '')); g.ui.toast('Copied', t); } catch { g.ui.toast('Your result', t); }
}
