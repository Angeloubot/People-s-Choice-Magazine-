
/* People's Choice Magazine — Newspaper Studio Upgrade
   Works alongside the existing admin dashboard. It does not write to Supabase
   or change the source articles; all design edits are local to the newspaper edition. */
(function(){
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const state = { selected: [], lead: '', edits: {}, image: {}, style: 'classic' };
  const styles = {
    classic:{label:'Classic Broadsheet',font:"Georgia, 'Times New Roman', serif",mast:"Georgia, serif",layout:'classic'},
    modern:{label:'Modern Editorial',font:"Arial, Helvetica, sans-serif",mast:"Arial, Helvetica, sans-serif",layout:'modern'},
    tabloid:{label:'Bold Tabloid',font:"Arial, Helvetica, sans-serif",mast:"Impact, 'Arial Black', sans-serif",layout:'tabloid'},
    premium:{label:'Premium Magazine',font:"'Palatino Linotype', Palatino, serif",mast:"'Palatino Linotype', Palatino, serif",layout:'premium'}
  };
  const css = `
  .np-upgrade{border:1px solid #e5e5e5;border-radius:10px;padding:18px;margin-top:24px;background:#fff}
  .np-upgrade h3{margin:4px 0 8px}.np-control-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
  .np-control-grid label,.np-story-editor label{display:block}.np-control-grid input,.np-control-grid select{margin:6px 0 12px}
  .np-story-list{display:grid;gap:10px;margin:12px 0}.np-story-editor{border:1px solid #e6e6e6;border-radius:8px;padding:12px;display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;align-items:start}
  .np-story-editor input[type=checkbox],.np-story-editor input[type=radio]{width:auto;margin:4px}.np-story-editor .np-story-tools{display:flex;gap:6px;flex-wrap:wrap}
  .np-story-editor .np-story-tools button{padding:7px 10px}.np-image-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:8px}
  .np-image-tools label{font-size:11px}.np-image-tools input,.np-image-tools select{margin:4px 0 8px;padding:8px}
  .np-front-preview{background:#e9e9e9;padding:16px;margin-top:16px;overflow:auto}.np-front-page{max-width:900px;min-height:1100px;margin:auto;background:#fff;color:#171717;padding:30px;box-shadow:0 3px 18px #0002}
  .np-front-page .np-front-mast{border-bottom:5px double var(--np-accent);text-align:center;padding:4px 0 14px;margin-bottom:12px}
  .np-front-page .np-front-mast h1{font:900 42px/1.05 var(--np-mast-font);letter-spacing:-.5px;margin:0;color:var(--np-headline)}
  .np-front-page .np-front-tag{font:700 10px Arial,sans-serif;letter-spacing:2px;margin-top:8px}
  .np-front-meta{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #777;padding:8px 0;font:10px Arial,sans-serif;text-transform:uppercase}
  .np-front-lead{padding:18px 0;border-bottom:1px solid #aaa}.np-front-kicker{font:800 10px Arial,sans-serif;letter-spacing:2px;color:var(--np-accent);margin-bottom:8px}
  .np-front-lead h2{font:900 var(--np-head-size)/1.02 var(--np-font);color:var(--np-headline);margin:0 0 10px}
  .np-front-deck{font:italic 16px/1.4 Georgia,serif;color:#444;margin:8px 0}.np-front-byline{font:700 10px Arial,sans-serif;text-transform:uppercase;margin:10px 0}
  .np-front-image{display:block;width:100%;height:320px;margin:12px 0;object-fit:contain;object-position:center;background:#f2f2f2}
  .np-front-support{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;padding-top:16px}
  .np-front-card{border-bottom:1px solid #aaa;padding-bottom:14px;break-inside:avoid}.np-front-card h3{font:800 22px/1.12 var(--np-font);color:var(--np-headline);margin:8px 0}
  .np-front-card img{width:100%;height:170px;object-fit:contain;object-position:center;background:#f2f2f2;display:block}
  .np-front-card p{font:13px/1.5 var(--np-font);margin:6px 0;color:#333}.np-front-footer{border-top:3px double var(--np-accent);margin-top:20px;padding-top:8px;text-align:center;font:9px Arial,sans-serif;letter-spacing:1px}
  .np-layout-modern .np-front-mast{border-bottom:2px solid var(--np-accent);text-align:left}.np-layout-modern .np-front-mast h1{letter-spacing:-2px}
  .np-layout-modern .np-front-lead{background:#f7f7f7;padding:20px}.np-layout-modern .np-front-lead h2{font-weight:700}
  .np-layout-tabloid .np-front-mast{background:#171717;color:#fff;padding:16px}.np-layout-tabloid .np-front-mast h1{color:#fff;font-family:Impact,sans-serif;font-size:48px}
  .np-layout-tabloid .np-front-lead h2{text-transform:uppercase;font-weight:1000}.np-layout-tabloid .np-front-card h3{text-transform:uppercase}
  .np-layout-premium .np-front-mast{border-bottom:1px solid var(--np-accent)}.np-layout-premium .np-front-lead{padding:24px 8px}.np-layout-premium .np-front-lead h2{font-weight:600}
  @media(max-width:700px){.np-control-grid{grid-template-columns:1fr 1fr}.np-image-tools{grid-template-columns:1fr 1fr}.np-front-page{padding:18px}.np-front-page .np-front-mast h1{font-size:30px}.np-front-lead h2{font-size:30px!important}.np-front-support{grid-template-columns:1fr}}
  @media print{.np-front-page{box-shadow:none;max-width:none;min-height:0;padding:0}.np-front-image{height:280px}}
  `;
  function addStyle(){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);}
  function getArticles(){try{return Array.isArray(articles)?articles:[]}catch(_){return []}}
  function addPanel(){
    const tab=$('tab-newspaper'); if(!tab || $('npUpgradePanel')) return;
    const panel=document.createElement('section'); panel.className='np-upgrade';panel.id='npUpgradePanel';
    panel.innerHTML=`<h2>Front Page Designer</h2><p class="help">Choose a newspaper style, select several articles, arrange the front page and adjust headlines, colours and image framing. These changes affect this edition only; your original articles remain unchanged.</p>
      <h3>1. Newspaper style and appearance</h3>
      <div class="np-control-grid">
        <div><label for="npStyle">Newspaper style</label><select id="npStyle"><option value="classic">Classic Broadsheet</option><option value="modern">Modern Editorial</option><option value="tabloid">Bold Tabloid</option><option value="premium">Premium Magazine</option></select></div>
        <div><label for="npMasthead">Masthead</label><input id="npMasthead" value="PEOPLE'S CHOICE"></div>
        <div><label for="npEdition">Edition line</label><input id="npEdition" value="THE VOICE OF THE PEOPLE · ZIMBABWE"></div>
        <div><label for="npAccent">Accent colour</label><input id="npAccent" type="color" value="#e7549b"></div>
        <div><label for="npHeadlineColour">Headline colour</label><input id="npHeadlineColour" type="color" value="#171717"></div>
        <div><label for="npHeadlineSize">Lead headline size</label><input id="npHeadlineSize" type="range" min="24" max="64" value="42"><small id="npHeadlineSizeValue">42 px</small></div>
        <div><label for="npFont">Headline font</label><select id="npFont"><option value="Georgia,serif">Georgia / Newspaper</option><option value="Arial,sans-serif">Arial / Clean</option><option value="Impact,sans-serif">Impact / Bold</option><option value="'Palatino Linotype',serif">Palatino / Editorial</option></select></div>
        <div><label for="npIssueDate">Issue date</label><input id="npIssueDate" type="date"></div>
        <div><label for="npFooter">Footer line</label><input id="npFooter" value="PEOPLE'S CHOICE MAGAZINE · YOUR VOICE. YOUR STORIES. YOUR CHOICE."></div>
      </div>
      <hr><h3>2. Select and arrange articles</h3><p class="help">Tick every story you want on the front page. Choose one lead story. Use the arrows to change the order of supporting stories.</p>
      <button type="button" class="secondary" id="npRefresh">Refresh article list</button><div id="npStoryList" class="np-story-list"><p class="help">Loading articles…</p></div>
      <hr><h3>3. Preview and export</h3><div class="row"><button type="button" id="npBuild">Generate front page preview</button><button type="button" class="secondary" id="npPrint" disabled>Print / Save front page as PDF</button></div>
      <div id="npMessage" class="notice hidden" aria-live="polite"></div><div id="npPreview" class="np-front-preview"><p class="help">Select multiple articles and generate your front page.</p></div>`;
    const oldPreview=$('newspaperPreview'); oldPreview.insertAdjacentElement('afterend',panel);
    $('npIssueDate').value=new Date().toISOString().slice(0,10);
    $('npStyle').addEventListener('change',()=>state.style=$('npStyle').value);
    ['npMasthead','npEdition','npAccent','npHeadlineColour','npHeadlineSize','npFont','npIssueDate','npFooter'].forEach(id=>$(id).addEventListener('input',()=>{if(id==='npHeadlineSize')$('npHeadlineSizeValue').textContent=$('npHeadlineSize').value+' px';}));
    $('npRefresh').addEventListener('click',renderStoryList);$('npBuild').addEventListener('click',buildFrontPage);$('npPrint').addEventListener('click',printFrontPage);
    renderStoryList();
  }
  function renderStoryList(){
    const host=$('npStoryList');if(!host)return;const all=getArticles();
    if(!all.length){host.innerHTML='<p class="help">No articles have loaded yet. Use Refresh article list after the dashboard finishes loading articles.</p>';return;}
    const selectedSet=new Set(state.selected.map(String));
    host.innerHTML=all.map(a=>{
      const id=String(a.id),checked=selectedSet.has(id),title=state.edits[id]?.title ?? a.title ?? 'Untitled';
      const image=state.image[id]||{};
      return `<div class="np-story-editor" data-story="${esc(id)}"><div><input type="checkbox" class="np-select" data-id="${esc(id)}" ${checked?'checked':''} aria-label="Select ${esc(title)}"><input type="radio" name="npLead" class="np-lead" data-id="${esc(id)}" ${state.lead===id?'checked':''} ${checked?'':'disabled'} aria-label="Set as lead story"></div><div><strong>${esc(a.status||'draft').toUpperCase()} · ${esc(a.title||'Untitled')}</strong><label>Front-page headline<input class="np-title-edit" data-id="${esc(id)}" value="${esc(title)}"></label><div class="np-story-tools"><button type="button" class="secondary np-up" data-id="${esc(id)}" ${!checked?'disabled':''}>↑ Move up</button><button type="button" class="secondary np-down" data-id="${esc(id)}" ${!checked?'disabled':''}>↓ Move down</button></div>${a.image_url?`<div class="np-image-tools"><label>Image fit<select class="np-fit" data-id="${esc(id)}"><option value="contain" ${(image.fit||'contain')==='contain'?'selected':''}>Fit entire image</option><option value="cover" ${image.fit==='cover'?'selected':''}>Fill frame / crop</option></select></label><label>Zoom<input class="np-zoom" data-id="${esc(id)}" type="range" min="70" max="160" value="${image.zoom||100}"></label><label>Horizontal position<input class="np-x" data-id="${esc(id)}" type="range" min="0" max="100" value="${image.x??50}"></label><label>Vertical position<input class="np-y" data-id="${esc(id)}" type="range" min="0" max="100" value="${image.y??50}"></label></div>`:'<small>No article image</small>'}</div></div>`;
    }).join('');
    host.querySelectorAll('.np-select').forEach(el=>el.addEventListener('change',()=>{const id=el.dataset.id;if(el.checked){if(!state.selected.includes(id))state.selected.push(id);if(!state.lead)state.lead=id;}else{state.selected=state.selected.filter(x=>x!==id);if(state.lead===id)state.lead=state.selected[0]||'';}renderStoryList();}));
    host.querySelectorAll('.np-lead').forEach(el=>el.addEventListener('change',()=>{state.lead=el.dataset.id;}));
    host.querySelectorAll('.np-title-edit').forEach(el=>el.addEventListener('input',()=>{state.edits[el.dataset.id]={...(state.edits[el.dataset.id]||{}),title:el.value};}));
    host.querySelectorAll('.np-up,.np-down').forEach(el=>el.addEventListener('click',()=>{const i=state.selected.indexOf(el.dataset.id),j=i+(el.classList.contains('np-up')?-1:1);if(i<0||j<0||j>=state.selected.length)return;[state.selected[i],state.selected[j]]=[state.selected[j],state.selected[i]];renderStoryList();}));
    host.querySelectorAll('.np-fit,.np-zoom,.np-x,.np-y').forEach(el=>el.addEventListener('input',()=>{const id=el.dataset.id;state.image[id]=state.image[id]||{fit:'contain',zoom:100,x:50,y:50};if(el.classList.contains('np-fit'))state.image[id].fit=el.value;if(el.classList.contains('np-zoom'))state.image[id].zoom=+el.value;if(el.classList.contains('np-x'))state.image[id].x=+el.value;if(el.classList.contains('np-y'))state.image[id].y=+el.value;}));
  }
  function buildFrontPage(){
    const all=getArticles(),chosen=state.selected.map(id=>all.find(a=>String(a.id)===id)).filter(Boolean);const msg=$('npMessage');
    if(!chosen.length){msg.textContent='Select at least one article for the front page.';msg.classList.remove('hidden');return;}
    let lead=chosen.find(a=>String(a.id)===state.lead)||chosen[0];const supporting=chosen.filter(a=>a!==lead);
    const style=styles[$('npStyle').value]||styles.classic;
    const date=$('npIssueDate').value?new Date($('npIssueDate').value+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):new Date().toLocaleDateString('en-GB');
    const imageHtml=(a,cls)=>{if(!a.image_url)return '';const p=state.image[String(a.id)]||{};return `<img class="${cls}" src="${esc(a.image_url)}" alt="${esc(a.title||'Article image')}" style="object-fit:${p.fit||'contain'};object-position:${p.x??50}% ${p.y??50}%;transform:scale(${(p.zoom||100)/100});">`;};
    const headline=a=>state.edits[String(a.id)]?.title ?? a.title ?? 'Untitled';
    const leadHtml=`<section class="np-front-lead"><div class="np-front-kicker">${esc(String(lead.section||lead.category||'TOP STORY').replace(/-/g,' ').toUpperCase())} · LEAD STORY</div><h2>${esc(headline(lead))}</h2><div class="np-front-deck">${esc(lead.excerpt||'')}</div><div class="np-front-byline">By ${esc(lead.journalist_name||lead.author_name||'People’s Choice News Desk')}</div>${imageHtml(lead,'np-front-image')}<p>${esc(String(lead.content||'').replace(/\s+/g,' ').slice(0,620))}${String(lead.content||'').length>620?'…':''}</p></section>`;
    const cards=supporting.map(a=>`<article class="np-front-card"><div class="np-front-kicker">${esc(String(a.section||a.category||'NEWS').replace(/-/g,' ').toUpperCase())}</div>${imageHtml(a,'')}<h3>${esc(headline(a))}</h3><p>${esc(a.excerpt||String(a.content||'').replace(/\s+/g,' ').slice(0,210))}</p><div class="np-front-byline">By ${esc(a.journalist_name||a.author_name||'People’s Choice News Desk')}</div></article>`).join('');
    $('npPreview').innerHTML=`<article class="np-front-page np-layout-${style.layout}" style="--np-accent:${$('npAccent').value};--np-headline:${$('npHeadlineColour').value};--np-head-size:${$('npHeadlineSize').value}px;--np-font:${$('npFont').value};--np-mast-font:${style.mast}"><header class="np-front-mast"><h1>${esc($('npMasthead').value||"PEOPLE'S CHOICE")}</h1><div class="np-front-tag">${esc($('npEdition').value||'THE VOICE OF THE PEOPLE')}</div></header><div class="np-front-meta"><span>${esc(date)}</span><span>FRONT PAGE · ${chosen.length} STORIES</span><span>PEOPLE'S CHOICE MAGAZINE</span></div>${leadHtml}${supporting.length?`<section class="np-front-support">${cards}</section>`:''}<footer class="np-front-footer">${esc($('npFooter').value)}</footer></article>`;
    $('npPrint').disabled=false;msg.textContent='Front-page preview generated. Your headline and layout edits are local to this edition and have not changed the article records.';msg.classList.remove('hidden');
  }
  function printFrontPage(){const page=$('npPreview').querySelector('.np-front-page');if(!page)return;const w=window.open('','_blank','width=1100,height=900');if(!w){const m=$('npMessage');m.textContent='Please allow pop-ups for this dashboard, then try again.';m.classList.remove('hidden');return;}
    const stylesText=css;w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>People's Choice — Front Page</title><style>@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:Georgia,serif}.np-front-page{width:100%;max-width:none;min-height:0;padding:0;box-shadow:none}.np-front-image{height:270px}.np-front-card img{height:135px}.np-front-support{gap:12px}.np-front-lead h2{font-size:36px!important}.np-front-card h3{font-size:18px}.np-front-card p,.np-front-lead>p{font-size:11px;line-height:1.4}@media print{img{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style><style>${stylesText}</style></head><body>${page.outerHTML}<script>window.onload=()=>setTimeout(()=>window.print(),450)<\/script></body></html>`);w.document.close();}
  function init(){addStyle();addPanel();renderStoryList();const select=$('newspaperArticle');if(select){new MutationObserver(()=>renderStoryList()).observe(select,{childList:true});}let tries=0;const timer=setInterval(()=>{renderStoryList();tries++;if(getArticles().length||tries>30)clearInterval(timer);},1000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
