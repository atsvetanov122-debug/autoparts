function qs(k){return new URLSearchParams(location.search).get(k)||"";}
function esc(v){return v==null?"":String(v).replace(/[&<>"]/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));}
function getRegion(){ return localStorage.getItem("region") || "US"; }
function setRegion(val){ localStorage.setItem("region", val); }

async function fetchParts(params){
  const url = new URL(location.origin + "/api");
  url.searchParams.set("category", params.category);
  url.searchParams.set("region", getRegion());
  if(params.q) url.searchParams.set("q", params.q);
  if(params.minPrice) url.searchParams.set("minPrice", params.minPrice);
  if(params.maxPrice) url.searchParams.set("maxPrice", params.maxPrice);
  if(params.condition) url.searchParams.set("condition", params.condition);
  url.searchParams.set("sort", params.sort||"BestMatch");
  url.searchParams.set("page", params.page||"1");
  url.searchParams.set("limit", params.limit||"50");

  const res = await fetch(url.toString());
  return await res.json();
}

function renderTable(items){
  const rows = document.getElementById("rows");
  rows.innerHTML = items.map(it=>`
    <tr>
      <td>${it.image? `<img src="${esc(it.image)}" alt="" class="thumb">` : ""}</td>
      <td><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.title)}</a></td>
      <td>${esc(it.seller||"")}</td>
      <td>${esc(it.price||"")}</td>
      <td>${esc(it.shipping||"")}</td>
      <td>${esc(it.condition||"")}</td>
      <td><button data-add='${esc(JSON.stringify(it))}'>Add</button></td>
    </tr>
  `).join("");
  rows.querySelectorAll("button[data-add]").forEach(btn=>{
    btn.addEventListener("click",()=>addToBuild(JSON.parse(btn.dataset.add)));
  });
}

function renderPager(page, count, limit){
  const pager = document.getElementById("pager");
  const totalPages = Math.max(1, Math.ceil(count/limit));
  let html = "";
  for(let p=1; p<=Math.min(totalPages, 10); p++){
    html += `<a class="page ${p==page?'active':''}" data-p="${p}">${p}</a>`;
  }
  pager.innerHTML = html;
  pager.querySelectorAll("a.page").forEach(a=>a.addEventListener("click",()=>{
    doSearch({page: a.dataset.p});
  }));
}

function addToBuild(item){
  const key = "build_items";
  const arr = JSON.parse(localStorage.getItem(key)||"[]");
  arr.push(item);
  localStorage.setItem(key, JSON.stringify(arr));
  alert("Added to build.");
}

async function doSearch(overrides={}){
  const params = {
    category: qs("category")||"engines",
    q: document.getElementById("q").value.trim(),
    minPrice: document.getElementById("minPrice").value,
    maxPrice: document.getElementById("maxPrice").value,
    condition: document.getElementById("condition").value,
    sort: document.getElementById("sort").value,
    page: overrides.page || "1",
    limit: "50"
  };
  const data = await fetchParts(params);
  document.getElementById("heading").textContent = (qs("category")||"Parts").toUpperCase() + " — " + (localStorage.getItem("region")||"US");
  renderTable(data.items||[]);
  renderPager(data.page||1, data.count||0, data.limit||50);
}

window.addEventListener("DOMContentLoaded",()=>{
  const regionSel = document.getElementById("region");
  regionSel.value = localStorage.getItem("region") || "US";
  regionSel.addEventListener("change",(e)=>{ setRegion(e.target.value); doSearch(); });
  document.getElementById("apply").addEventListener("click", ()=>doSearch());
  doSearch();
});
