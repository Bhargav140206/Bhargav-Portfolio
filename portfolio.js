const find = (q) => document.querySelector(q);
const menu = find('.menu');
const nav = find('#nav');
menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
  nav.classList.toggle('open', open);
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!e.target.closest('.menu')) setMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});

const lightbox = document.createElement('dialog');
lightbox.setAttribute('aria-label','Gameplay screenshot');
lightbox.innerHTML = '<form method="dialog"><button type="button" class="zoom">Actual size</button><button aria-label="Close screenshot">Close ×</button></form><div class="viewer" tabindex="0"><img alt=""></div>';
document.body.append(lightbox);
const zoom = lightbox.querySelector('.zoom');
const viewer = lightbox.querySelector('.viewer');
function setSize(actual) {
  viewer.classList.toggle('actual',actual);
  zoom.textContent = actual ? 'Fit to screen' : 'Actual size';
  viewer.scrollTo(0,0);
}
zoom.onclick = () => setSize(!viewer.classList.contains('actual'));
function updateZoom() {
  const photo = viewer.querySelector('img');
  zoom.hidden = !viewer.classList.contains('actual') && photo.complete &&
    photo.naturalWidth <= photo.clientWidth && photo.naturalHeight <= photo.clientHeight;
}
window.addEventListener('resize', () => { if (lightbox.open) updateZoom(); });
viewer.querySelector('img').onload = updateZoom;
lightbox.onclick = e => { if (e.target === lightbox) lightbox.close(); };
for (const card of document.querySelectorAll('.card')) {
  const detail = card.querySelector('details');
  if (location.hash === '#'+detail.id || location.hash === '#'+card.id) detail.open = true;
  if (lightbox.showModal) card.querySelector('.cover').onclick = e => {
    e.preventDefault();
    const img = card.querySelector('img');
    const target = lightbox.querySelector('img');
    target.src = img.src;
    target.alt = img.alt;
    setSize(false);
    lightbox.showModal();
    updateZoom();
  };
}

const copy = find('.copy');
copy.hidden = !navigator.clipboard;
copy.setAttribute('aria-live','polite');
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(find('.email').textContent);
    copy.textContent = 'Copied!';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(find('.email'));
    copy.textContent = 'Email selected';
  }
  setTimeout(() => copy.textContent='Copy email',2500);
};

// Each hosted Windows ZIP is split at upload time and checked before saving.
for (const button of document.querySelectorAll('button.file')) {
  const status = button.nextElementSibling;
  const {name,sha} = button.dataset;
  button.onclick = async () => {
    button.disabled = true;
    status.hidden = false;
    status.textContent = 'Preparing the Windows ZIP…';
    try {
      const count = Number(button.dataset.parts);
      const buffers = new Array(count);
      let next = 0, done = 0;
      async function fetchParts() {
        while(next<count){
          const n=next++;
          const url='chunks/'+name+'.'+String(n).padStart(2,'0');
          let response;
          for(let attempt=0;attempt<2;attempt++){
            try {
              response=await fetch(url,{cache:attempt?'reload':'default'});
              if(!response.ok) throw Error('Missing file');
              buffers[n]=await response.arrayBuffer();
              break;
            } catch(err) {if(attempt) throw err;}
          }
          status.textContent='Preparing ZIP · '+Math.floor(100*(++done)/count)+'%';
        }
      }
      const results=await Promise.allSettled(Array.from({length:4},fetchParts));
      if(results.some(r=>r.status==='rejected'))throw Error('Download interrupted');
      const zip = new Blob(buffers,{type:'application/zip'});
      const digest = await crypto.subtle.digest('SHA-256',await zip.arrayBuffer());
      const hex = Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
      if (hex!==sha) throw Error('Checksum mismatch');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(zip);
      a.download=name+'.zip';
      a.textContent='Save ZIP again';
      status.textContent='If the download didn’t start, use this link. ';
      status.append(a);
      a.click();
      setTimeout(()=>{URL.revokeObjectURL(a.href); if(a.isConnected) status.hidden=true;},120000);
    } catch {
      status.textContent='Couldn’t prepare the ZIP. Check your connection and try again.';
    } finally {
      button.disabled=false;
    }
  };
}

const filters = find('.filters');
const cards = [...document.querySelectorAll('article.card')];
function showGames(mode) {
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.show === mode));
  }
  for (const card of cards) {
    card.hidden = mode === 'build' ? !card.querySelector('[data-os="windows"]')
      : mode === 'code' ? !card.querySelector('a[href$=".cs"]') : false;
  }
  if(mode==='build'||mode==='code') {
    for(const card of cards) if(!card.hidden) card.querySelector('details').open=mode==='code';
  }
  const total = cards.filter(card => !card.hidden).length;
  find('#count').textContent = total === 1 ? '1 game shown' : total + ' games shown';
}
filters.hidden = false;
filters.addEventListener('click', event => {
  if (event.target.dataset.show) showGames(event.target.dataset.show);
});
window.addEventListener('hashchange', () => {
  const card = document.getElementById(location.hash.slice(1))?.closest('.card');
  if (!card) return;
  if (card.hidden) showGames('all');
  card.querySelector('details').open = true;
  card.scrollIntoView();
});

const sections = [...document.querySelectorAll('main section[id]')];
function highlightSection() {
  const current = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight-3
    ? sections.at(-1) : sections.filter(s=>s.getBoundingClientRect().top <= 150).pop();
  for(const a of nav.querySelectorAll('a[href^="#"]')) {
    if(current && a.hash==='#'+current.id) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
addEventListener('scroll',highlightSection,{passive:true});
addEventListener('resize',highlightSection);
highlightSection();
