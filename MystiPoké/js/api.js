// js/api.js
const API_BASE = 'https://pokeapi.co/api/v2';
const typeSelect = document.getElementById('typeSelect');
const grid = document.getElementById('grid');
const langSelect = document.getElementById('lang');
const countInput = document.getElementById('count');

async function fetchTypes() {
  const res = await fetch(API_BASE + '/type');
  if (!res.ok) throw new Error('Impossible de charger les types');
  return (await res.json()).results.filter(t => t.name !== 'shadow' && t.name !== 'unknown');
}

async function fetchPokemonByType(type) {
  if (type === 'all') {
    const allRes = await fetch(API_BASE + '/pokemon?limit=1000');
    if (!allRes.ok) throw new Error('Impossible de charger tous les Pokémon');
    return (await allRes.json()).results;
  } else {
    const typeRes = await fetch(API_BASE + '/type/' + encodeURIComponent(type));
    if (!typeRes.ok) throw new Error('Type introuvable');
    return (await typeRes.json()).pokemon.map(p => p.pokemon);
  }
}

async function fetchPokemonDetails(url, lang) {
  const pkRes = await fetch(url);
  if (!pkRes.ok) throw new Error('Erreur fetch pokemon');
  const pk = await pkRes.json();

  const spRes = await fetch(pk.species.url);
  const sp = spRes.ok ? await spRes.json() : null;

  let localName = pk.name;
  if (sp) {
    const nameObj = sp.names.find(n => n.language?.name === lang);
    if (nameObj?.name) localName = nameObj.name;
  }

  const front = pk.sprites?.front_default;
  const artwork = pk.sprites?.other?.['official-artwork']?.front_default;

  return {
    id: pk.id,
    name: localName,
    species: pk.name,
    front,
    artwork,
    types: pk.types.map(t => t.type.name),
    raw: pk,
    speciesData: sp
  };
}

async function spawnPokemons() {
  try {
    const type = typeSelect.value;
    const lang = langSelect.value || 'en';
    let count = parseInt(countInput.value, 10) || 3;
    if(count < 1) count = 1; if(count > 6) count = 6;

    setStatus('Récupération des Pokémon…');
    grid.innerHTML = '';

    const list = await fetchPokemonByType(type);

    const chosen = [];
    const used = new Set();
    while (chosen.length < Math.min(count, list.length)) {
      const idx = Math.floor(Math.random()*list.length);
      const name = list[idx].name;
      if(!used.has(name)){ used.add(name); chosen.push(list[idx]) }
    }

    setStatus('Récupération des données détaillées…');
    const fetched = await Promise.all(chosen.map(p => fetchPokemonDetails(p.url, lang)));

    fetched.forEach((p, i) => {
      const el = document.createElement('div'); el.className = 'card';
      renderPokemonCard(p, el);
      grid.appendChild(el);
      requestAnimationFrame(()=>setTimeout(()=>el.classList.add('show'), 80*i));
    });

    setStatus('Fait — bonne chance !');
    window._lastPokemons = fetched;

  } catch(e) {
    console.error(e);
    setError(e.message || 'Erreur inattendue');
  }
}

// rendre global
window.spawnPokemons = spawnPokemons;
