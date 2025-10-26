const API_BASE = "/api"; // proxied to backend

const districts = [
  {code: "4310", name: "Pune"},
  {code: "4311", name: "Mumbai"},
  {code: "4312", name: "Nagpur"},
  {code: "4313", name: "Nashik"}
];

function el(id){return document.getElementById(id)}
function speakHindi(text){
  if('speechSynthesis' in window){
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'hi-IN';
    window.speechSynthesis.speak(u);
  } else alert('TTS not supported in this browser');
}

function loadDistrictOptions(){
  const sel = el('districtSelect');
  sel.innerHTML = '<option value="">Select District</option>';
  districts.forEach(d=>{
    const opt = document.createElement('option');
    opt.value = d.code; opt.textContent = d.name;
    sel.appendChild(opt);
  });
}
function renderKpis(data){
  const container = el('kpiRow');
  container.innerHTML = '';
  const items = [
    {key:'jobs_generated', label:'Jobs Created', hint:'कितने रोजगार बने'},
    {key:'households_worked', label:'Households Worked', hint:'कितने घरों ने काम किया'},
    {key:'wages_paid', label:'Wages Paid', hint:'कुल वेतन (₹)'}
  ];
  items.forEach(it=>{
    const val = data[it.key] ?? 0;
    const tile = document.createElement('div');
    tile.className='kpi';
    // color coding simple rule
    const colour = val>100000 ? 'var(--good)' : (val>20000 ? 'var(--avg)' : 'var(--bad)');
    tile.style.borderLeft = '6px solid '+colour;
    tile.innerHTML = `<div class="label">${it.label}</div>
                      <div class="value">${val.toLocaleString()}</div>
                      <button class="play" onclick="speakHindi('${it.hint} ${val}');">🔊 Read</button>`;
    container.appendChild(tile);
  });
}

async function fetchDataForDistrict(code){
  el('note').textContent = 'Loading...';
  try{
    const res = await fetch(`${API_BASE}/district/${code}`);
    if(!res.ok) throw new Error('Network error');
    const j = await res.json();
    renderKpis(j.current);
    drawTrend(j.history || []);
    el('note').textContent = 'Last updated: ' + (j.last_updated || 'unknown');
  }catch(e){
    el('note').textContent = 'Unable to fetch live data. Showing cached sample.';
    // fetch sample from local file (bundled)
    const sample = await fetch('/sample_snapshot.json').then(r=>r.json());
    renderKpis(sample.current);
    drawTrend(sample.history);
  }
}

function drawTrend(history){
  const canvas = document.getElementById('trendChart');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if(!history || history.length===0) return;
  const vals = history.map(h=>h.jobs_generated);
  const max = Math.max(...vals);
  ctx.beginPath();
  vals.forEach((v,i)=>{
    const x = 20 + i*( (canvas.width-40)/(vals.length-1) );
    const y = canvas.height-20 - ( (v/max)*(canvas.height-40) );
    if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    ctx.fillRect(x-2,y-2,4,4);
  });
  ctx.stroke();
}

document.addEventListener('DOMContentLoaded', ()=>{
  loadDistrictOptions();
  el('loadBtn').addEventListener('click', ()=>{
    const code = el('districtSelect').value;
    if(!code) return alert('Select a district');
    fetchDataForDistrict(code);
  });
  el('detectBtn').addEventListener('click', async ()=>{
    if(!navigator.geolocation) return alert('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(async (pos)=>{
      const {latitude,longitude} = pos.coords;
      // In production use reverse-geocode; here we use a naive mapping for demo
      // Simple bounding box sample that maps to Pune for demonstration
      let detected = '4310';
      if(latitude && longitude){
        // crude check: Pune approx (18.5,73.9)
        detected = '4310';
      }
      el('districtSelect').value = detected;
      fetchDataForDistrict(detected);
    }, (err)=>{
      alert('Permission denied or location unavailable');
    }, {timeout:10000});
  });
});