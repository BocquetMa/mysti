const typeSelect = document.getElementById('typeSelect');
const spawnBtn = document.getElementById('spawnBtn');
const rouletteBtn = document.getElementById('rouletteBtn');
const grid = document.getElementById('grid');
const langSelect = document.getElementById('lang');
const countInput = document.getElementById('count');
const rouletteChoice = document.getElementById('rouletteChoice');
const rouletteResult = document.getElementById('rouletteResult');

async function init() {
  try {
    const types = await fetchTypes();
    typeSelect.innerHTML = '<option value="all">Tous les types</option>';
    types.forEach(t=>{
      const opt=document.createElement('option'); opt.value=t.name; opt.textContent=capitalize(t.name);
      typeSelect.appendChild(opt);
    });
    setStatus('Prêt');
  } catch(e){
    setError('Erreur lors du chargement des types.');
  }
}
init();