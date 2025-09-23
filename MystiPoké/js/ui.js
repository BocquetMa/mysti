// js/ui.js
function setStatus(txt) { document.getElementById('status').textContent = txt; }
function setError(txt) { document.getElementById('error').textContent = txt; }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

function renderPokemonCard(p, container) {
  container.innerHTML = '';

  const spriteWrap = document.createElement('div'); spriteWrap.className = 'sprite';
  const img = document.createElement('img');
  img.alt = p.name + ' sprite';
  img.src = p.front || p.artwork || '';
  img.onerror = function(){ this.style.display='none'; spriteWrap.textContent = 'Image indisponible' };
  spriteWrap.appendChild(img);

  const nm = document.createElement('div'); nm.className='name'; nm.textContent = p.name;
  const sp = document.createElement('div'); sp.className='sub'; sp.textContent = `#${p.id}`;

  const typesWrap = document.createElement('div'); typesWrap.className='types';
  p.types.forEach(t => {
    const tEl = document.createElement('div'); tEl.className='type'; tEl.textContent = capitalize(t);
    typesWrap.appendChild(tEl);
  });

  container.appendChild(spriteWrap);
  container.appendChild(nm);
  container.appendChild(sp);
  container.appendChild(typesWrap);
}

// rendre global
window.setStatus = setStatus;
window.setError = setError;
window.capitalize = capitalize;
window.renderPokemonCard = renderPokemonCard;
