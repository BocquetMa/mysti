// js/game.js
const spawnBtn = document.getElementById('spawnBtn');
const rouletteBtn = document.getElementById('rouletteBtn');
const rouletteChoice = document.getElementById('rouletteChoice');
const rouletteResult = document.getElementById('rouletteResult');

const rouletteThemes = ["Nom (autre langue)","Type principal","ID Pokédex","Cri (audio)","Génération"];

async function applyRoulette() {
  if (!window._lastPokemons || window._lastPokemons.length === 0) {
    rouletteChoice.textContent = "Fais apparaître des Pokémon d'abord !";
    return;
  }

  rouletteBtn.disabled = true;
  spawnBtn.disabled = true;
  rouletteChoice.textContent = "Tirage du thème...";
  rouletteResult.textContent = "";

  await new Promise(r => setTimeout(r, 500));

  const theme = rouletteThemes[Math.floor(Math.random()*rouletteThemes.length)];
  rouletteChoice.textContent = `Thème choisi : ${theme}`;

  for (const pk of window._lastPokemons) {
    const card = Array.from(document.querySelectorAll('.card')).find(c => c.querySelector('.sub')?.textContent.includes(pk.id));
    if (!card) continue;

    try {
      let indiceText = "";
      const sp = pk.speciesData;

      if (theme === "Nom (autre langue)") {
        if (sp) {
          const alt = sp.names.find(n => n.language?.name !== document.getElementById('lang').value && n.language?.name === 'en');
          indiceText = alt ? alt.name : "Nom introuvable";
        } else { indiceText = "Données indisponibles"; }
      }
      else if (theme === "Type principal") indiceText = capitalize(pk.types[0]);
      else if (theme === "ID Pokédex") indiceText = "#" + pk.id;
      else if (theme === "Cri (audio)") {
        const cryUrl = pk.raw.cries?.latest;
        if(cryUrl){
          card.innerHTML = '';
          const idxEl = document.createElement('div'); idxEl.className='indice'; idxEl.textContent='Cri audio disponible';
          const audioBtn = document.createElement('button'); audioBtn.className='revealBtn'; audioBtn.textContent='🔊 Jouer le cri';
          audioBtn.addEventListener('click', ()=>new Audio(cryUrl).play());
          const revealBtn = document.createElement('button'); revealBtn.className='revealBtn'; revealBtn.textContent='Révéler';
          revealBtn.addEventListener('click', ()=>renderPokemonCard(pk, card), {once:true});
          card.appendChild(idxEl); card.appendChild(audioBtn); card.appendChild(revealBtn);
          continue;
        } else { indiceText='Pas de cri'; }
      }
      else if (theme === "Génération") {
        if(sp && sp.generation && sp.generation.name) indiceText=capitalize(sp.generation.name.replace("generation-","Génération "));
        else indiceText="Données indisponibles";
      }

      // texte simple
      card.innerHTML='';
      const idxEl = document.createElement('div'); idxEl.className='indice'; idxEl.textContent=indiceText;
      const revealBtn = document.createElement('button'); revealBtn.className='revealBtn'; revealBtn.textContent='Révéler';
      revealBtn.addEventListener('click', ()=>renderPokemonCard(pk, card), {once:true});
      card.appendChild(idxEl); card.appendChild(revealBtn);

    } catch(e){ console.error(e); card.innerHTML=`<div class="indice error">Erreur</div>`; }

    await new Promise(r=>setTimeout(r, 80));
  }

  rouletteResult.textContent='Indice appliqué à tous les Pokémon !';
  rouletteBtn.disabled=false; spawnBtn.disabled=false;
}

spawnBtn.addEventListener('click', spawnPokemons);
rouletteBtn.addEventListener('click', applyRoulette);

window._applyRoulette = applyRoulette;
