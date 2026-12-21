const API = "https://api.gbif.org/v1";
const form = document.getElementById("searchForm");
const input = document.getElementById("plantSearch");
const results = document.getElementById("results");
const statusBox = document.getElementById("status");
const count = document.getElementById("resultCount");
const loadMore = document.getElementById("loadMore");
let offset = 0, lastQuery = "", total = 0;

const starterGuides = {
  rose: {name:"Rose", scientific:"Rosa (genus)", description:"Roses are flowering shrubs known for their fragrant blooms. Different rose species and cultivars vary in size, hardiness and care needs.", light:"Usually 6+ hours of sun", water:"Deep watering; avoid soggy soil", soil:"Rich, well-draining soil", planting:"Plant when conditions are mild", steps:["Choose a spot with good airflow and suitable sunlight.","Loosen the soil and mix in mature compost.","Set the plant at the recommended depth for its type; spread roots gently if bare-root.","Backfill, water thoroughly and add mulch while keeping it away from the stem.","Water regularly while establishing; prune according to the rose type."]},
  sunflower: {name:"Sunflower", scientific:"Helianthus annuus", description:"The common sunflower is an annual flowering plant. It grows best in a sunny position and well-drained soil; height varies greatly by cultivar.", light:"Full sun", water:"Regularly while establishing", soil:"Well-drained garden soil", planting:"Sow after frost risk has passed", steps:["Choose a sunny place with enough room for the variety.","Sow seeds directly into prepared soil at the packet's depth and spacing.","Cover lightly with soil and water gently.","Keep soil evenly moist while seedlings establish.","Support tall varieties if needed and protect young plants from pests."]},
  mango: {name:"Mango", scientific:"Mangifera indica", description:"Mango is a tropical evergreen fruit tree. It needs warmth, plenty of sun and room to mature. Fruit quality and time to fruit depend on variety and growing conditions.", light:"Full sun", water:"Deep water; reduce once established", soil:"Deep, well-draining soil", planting:"Plant in warm, frost-free weather", steps:["Select a warm, sunny site with plenty of space and good drainage.","Use a healthy grafted sapling suited to your climate when fruit is desired.","Dig a hole wider than the root ball, but no deeper than its root flare.","Set the tree upright, backfill and water slowly.","Mulch the root zone without piling mulch against the trunk; protect young trees from cold."]}
};

function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function cardHTML(item){
  const name = item.canonicalName || item.scientificName || "Unknown plant";
  const rank = (item.rank || "PLANT").replaceAll("_"," ");
  const sci = item.scientificName || name;
  const common = item.vernacularName || "";
  return `<article class="plant-card"><div class="plant-photo" style="background:#edf3e8">🌿</div><div class="plant-info"><span class="plant-type">${escapeHTML(rank)}</span><h3>${escapeHTML(common || name)}</h3><p><i>${escapeHTML(sci)}</i>${common ? " · "+escapeHTML(name) : ""}</p><button class="text-btn" data-key="${item.key}" data-name="${escapeHTML(common || name)}" data-sci="${escapeHTML(sci)}">Discover plant <span>→</span></button></div></article>`;
}
async function commonNameFor(key){
  try{
    const r=await fetch(`${API}/species/${key}/vernacularNames?limit=100`);
    if(!r.ok) return "";
    const data=await r.json();
    const names=data.results||[];
    const preferred=names.find(n=>n.language==="eng" && n.vernacularName) || names.find(n=>n.vernacularName);
    return preferred?.vernacularName || "";
  }catch{return "";}
}
async function searchPlants(query, append=false){
  if(!query.trim()) return;
  if(!append){offset=0;lastQuery=query;results.innerHTML="";statusBox.textContent="Searching the plant library…";loadMore.hidden=true;}
  else {statusBox.textContent="Loading more plants…";}
  try{
    const url=`${API}/species/search?q=${encodeURIComponent(query)}&rank=SPECIES&limit=18&offset=${offset}`;
    const response=await fetch(url);
    if(!response.ok) throw new Error("The plant database is temporarily unavailable.");
    const data=await response.json(); total=data.count||0;
    const items=(data.results||[]).filter(x=>x.scientificName);
    const named=await Promise.all(items.map(async item=>({...item,vernacularName:await commonNameFor(item.key)})));
    const unique=named.filter((item,i,arr)=>arr.findIndex(x=>x.key===item.key)===i);
    if(!append) results.innerHTML="";
    if(!unique.length && !append){results.innerHTML='<div class="empty-state">No matching plants found. Try another common or scientific name.</div>';}
    else results.insertAdjacentHTML("beforeend",unique.map(cardHTML).join(""));
    offset += items.length;
    count.textContent=`Showing ${Math.min(offset,total).toLocaleString()} of ${total.toLocaleString()} matching records`;
    statusBox.textContent=total>100000?"Explore the catalogue using search. Results are supplied by GBIF.":"";
    loadMore.hidden=offset>=total || items.length===0;
  }catch(error){statusBox.textContent=error.message+" Please check your internet connection and try again.";}
}
form.addEventListener("submit",e=>{e.preventDefault();searchPlants(input.value);});
document.querySelectorAll(".chip").forEach(btn=>btn.addEventListener("click",()=>{input.value=btn.dataset.search;searchPlants(btn.dataset.search);}));
loadMore.addEventListener("click",()=>searchPlants(lastQuery,true));

const modal=document.getElementById("plantModal");
function openGuide(guide){
  document.getElementById("modalTitle").textContent=guide.name;
  document.getElementById("modalScientific").textContent=guide.scientific;
  document.getElementById("modalDescription").textContent=guide.description;
  document.getElementById("modalLight").textContent=guide.light;
  document.getElementById("modalWater").textContent=guide.water;
  document.getElementById("modalSoil").textContent=guide.soil;
  document.getElementById("modalPlanting").textContent=guide.planting;
  document.getElementById("modalSteps").innerHTML=guide.steps.map(s=>`<li>${escapeHTML(s)}</li>`).join("");
  document.getElementById("gbifLink").href="https://www.gbif.org/species/search?q="+encodeURIComponent(guide.scientific);
  modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
async function openRecord(button){
  const key=button.dataset.key;
  const name=button.dataset.name;
  const sci=button.dataset.sci;
  const generic={name,scientific:sci,description:`${name} is listed in the GBIF global biodiversity database. A reliable species-specific growing profile is not available in this demo, so check a trusted local horticultural source before planting.`,light:"Check species requirements",water:"Check species requirements",soil:"Check species requirements",planting:"Confirm local growing advice",steps:["Confirm the plant's identity and whether it is suitable for your region.","Check trusted local guidance for sunlight, soil, spacing and planting season.","Choose a healthy seed, cutting or nursery plant from a responsible source.","Prepare suitable soil or a container with drainage.","Plant at the recommended depth, water as advised and monitor new growth."]};
  openGuide(generic);
  document.getElementById("modalTitle").textContent="Loading plant details…";
  try{
    const [speciesRes, namesRes]=await Promise.all([fetch(`${API}/species/${key}`),fetch(`${API}/species/${key}/vernacularNames?limit=100`)]);
    if(speciesRes.ok){
      const s=await speciesRes.json();
      const ns=namesRes.ok?(await namesRes.json()).results||[]:[];
      const common=ns.find(n=>n.language==="eng")?.vernacularName || name;
      document.getElementById("modalTitle").textContent=common;
      document.getElementById("modalScientific").textContent=s.scientificName||s.canonicalName||sci;
      document.getElementById("modalDescription").textContent=`${common} is recorded in GBIF as ${s.scientificName||s.canonicalName||sci}. ${s.family?`Family: ${s.family}. `:""}${s.genus?`Genus: ${s.genus}. `:""}This catalogue record provides taxonomic information; species-specific cultivation requirements should be checked with a trusted horticultural source.`;
      document.getElementById("gbifLink").href=`https://www.gbif.org/species/${key}`;
    }
  }catch{}
}
results.addEventListener("click",e=>{
  const button=e.target.closest("[data-key],[data-detail]");
  if(!button)return;
  if(button.dataset.detail && starterGuides[button.dataset.detail])openGuide(starterGuides[button.dataset.detail]);
  else if(button.dataset.key)openRecord(button);
});
modal.addEventListener("click",e=>{if(e.target.hasAttribute("data-close")){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow="";}});


// Play & learn: quick quiz, daily plant spotlight and garden missions.
const quizData = [
  {q:"Which part of a plant usually absorbs water from the soil?",a:["Roots","Flowers","Leaves","Fruit"],correct:0,why:"Roots take up water and minerals from the soil. 🌱"},
  {q:"What do most green plants use sunlight for?",a:["Making food","Making seeds only","Drinking water","Growing thorns"],correct:0,why:"Plants use light energy in photosynthesis to make sugars. ☀️"},
  {q:"Which of these is usually a succulent?",a:["Aloe vera","Rice","Fern","Bamboo"],correct:0,why:"Aloe vera stores water in its thick, fleshy leaves. 💚"}
];
let quizIndex=0, quizScore=0, quizAnswered=false;
function renderQuiz(){
  const q=quizData[quizIndex];
  const qEl=document.getElementById("quizQuestion");
  const opts=document.getElementById("quizOptions");
  if(!qEl||!opts)return;
  document.getElementById("quizCount").textContent=`${quizIndex+1} / ${quizData.length}`;
  qEl.textContent=q.q;
  document.getElementById("quizFeedback").textContent="Pick an answer to grow your score!";
  document.getElementById("quizNext").hidden=true;
  opts.innerHTML=q.a.map((a,i)=>`<button class="quiz-option" data-answer="${i}">${a}</button>`).join("");
  quizAnswered=false;
}
document.getElementById("quizOptions")?.addEventListener("click",e=>{
  const btn=e.target.closest("[data-answer]");
  if(!btn||quizAnswered)return;
  quizAnswered=true;
  const chosen=Number(btn.dataset.answer), q=quizData[quizIndex];
  document.querySelectorAll(".quiz-option").forEach((option,i)=>{
    option.disabled=true;
    if(i===q.correct)option.classList.add("correct");
    if(i===chosen&&chosen!==q.correct)option.classList.add("wrong");
  });
  if(chosen===q.correct){quizScore++;document.getElementById("quizFeedback").textContent="That's right! "+q.why;}
  else document.getElementById("quizFeedback").textContent="Good try! "+q.why;
  const next=document.getElementById("quizNext");
  next.hidden=false;
  next.textContent=quizIndex===quizData.length-1?`See your score (${quizScore}/${quizData.length}) →`:"Next question →";
});
document.getElementById("quizNext")?.addEventListener("click",()=>{
  if(quizIndex===quizData.length-1){
    document.getElementById("quizQuestion").textContent=quizScore===3?"You're a garden genius! 🌟":`You scored ${quizScore} out of ${quizData.length}!`;
    document.getElementById("quizOptions").innerHTML="";
    document.getElementById("quizFeedback").textContent="Keep exploring and try again anytime.";
    const next=document.getElementById("quizNext");next.textContent="Play again ↻";
    next.onclick=()=>{quizIndex=0;quizScore=0;next.onclick=null;renderQuiz();};
  }else{quizIndex++;renderQuiz();}
});
renderQuiz();

const spotlights=[
  {name:"Hibiscus",emoji:"🌺",fact:"Its large, colourful flowers brighten tropical gardens.",query:"Hibiscus"},
  {name:"Aloe vera",emoji:"🪴",fact:"This succulent stores water in its thick leaves.",query:"Aloe vera"},
  {name:"Sunflower",emoji:"🌻",fact:"A sunny annual loved by pollinators and gardeners.",query:"Helianthus annuus"},
  {name:"Lotus",emoji:"🪷",fact:"A beautiful aquatic plant with leaves that float on water.",query:"Nelumbo nucifera"},
  {name:"Basil",emoji:"🌿",fact:"A fragrant herb that enjoys warmth and plenty of light.",query:"Ocimum basilicum"}
];
const dayIndex=Math.floor(Date.now()/86400000)%spotlights.length;
const todayPlant=spotlights[dayIndex];
const se=document.getElementById("spotlightEmoji");
if(se){se.textContent=todayPlant.emoji;document.getElementById("spotlightName").textContent=todayPlant.name;document.getElementById("spotlightFact").textContent=todayPlant.fact;document.getElementById("spotlightButton").addEventListener("click",()=>{document.getElementById("plantSearch").value=todayPlant.query;document.getElementById("searchForm").dispatchEvent(new Event("submit",{bubbles:true,cancelable:true}));document.getElementById("explore").scrollIntoView({behavior:"smooth"});});}

const missionChecks=[...document.querySelectorAll(".mission-check")];
function updateMissions(){
  const done=missionChecks.filter(c=>c.checked).length;
  document.getElementById("missionProgress").textContent=`${done} / ${missionChecks.length} done`;
  document.getElementById("missionProgressBar").style.width=`${done/missionChecks.length*100}%`;
  document.getElementById("missionCheer").textContent=done===missionChecks.length?"Amazing! You've completed today's garden missions! 🎉":"You've got this, garden explorer! 🌼";
}
missionChecks.forEach(c=>c.addEventListener("change",updateMissions));
