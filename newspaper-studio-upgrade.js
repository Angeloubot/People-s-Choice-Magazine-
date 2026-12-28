/* People's Choice Magazine — Newspaper Studio
   Edition-only design controls. Does not modify Supabase article records. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const STORAGE_KEY = 'pcm_newspaper_studio_design_v2';

  const defaults = {
    type: 'broadsheet',
    pageSize: 'A4',
    columns: '2',
    paper: '#ffffff',
    mastBg: '#171717',
    mastText: '#ffffff',
    mastTagline: '#ffffff',
    accent: '#e7549b',
    headline: '#171717',
    body: '#292929',
    meta: '#666666',
    mastFont: "Georgia, 'Times New Roman', serif",
    headlineFont: "Georgia, 'Times New Roman', serif",
    bodyFont: "Georgia, 'Times New Roman', serif",
    mastSize: 34,
    headlineSize: 34,
    bodySize: 12,
    lineHeight: 1.65,
    margin: 14,
    mastHeight: 16,
    imageFit: 'contain',
    showImage: true,
    showExcerpt: true,
    showByline: true,
    showFooter: true
  };

  let design = loadDesign();
  let renderTimer = null;
  let lastArticleId = '';

  function loadDesign() {
    try {
      return Object.assign(
        {},
        defaults,
        JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
      );
    } catch (_) {
      return Object.assign({}, defaults);
    }
  }

  function saveDesign() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(design));
    } catch (_) {}
  }

  function getArticles() {
    try {
      return Array.isArray(articles) ? articles : [];
    } catch (_) {
      return [];
    }
  }

  function selectedArticle() {
    const select = $('newspaperArticle');
    if (!select || !select.value) return null;

    return getArticles().find(
      a => String(a.id) === String(select.value)
    ) || null;
  }

  function addStudioStyles() {
    if ($('pcmNewspaperStudioStyles')) return;

    const style = document.createElement('style');
    style.id = 'pcmNewspaperStudioStyles';

    style.textContent = `
      #npDesignPanel {
        border:1px solid #e5e5e5;
        border-radius:9px;
        padding:16px;
        margin:18px 0;
        background:#fff;
      }

      #npDesignPanel h3 {
        margin:4px 0 12px;
        font-size:17px;
      }

      #npDesignPanel .np-control-grid {
        display:grid;
        grid-template-columns:repeat(3,minmax(0,1fr));
        gap:10px 14px;
      }

      #npDesignPanel label {
        display:block;
        font-size:12px;
        font-weight:700;
        color:#333;
      }

      #npDesignPanel input,
      #npDesignPanel select {
        margin:5px 0 10px;
        padding:9px;
        min-width:0;
      }

      #npDesignPanel input[type=color] {
        height:40px;
        padding:3px;
      }

      #npDesignPanel input[type=checkbox] {
        width:auto;
        margin-right:7px;
      }

      #npDesignPanel .np-checks {
        display:flex;
        gap:16px;
        flex-wrap:wrap;
        margin:8px 0;
      }

      #npDesignPanel .np-checks label {
        display:flex;
        align-items:center;
      }

      #npDesignPanel .np-design-note {
        font-size:12px;
        color:#666;
        line-height:1.5;
      }

      .newspaper-preview {
        background:#dedee2;
        padding:18px;
        margin-top:18px;
        overflow:auto;
      }

      .pcm-paper {
        --pcm-paper:#fff;
        --pcm-mast-bg:#171717;
        --pcm-mast-text:#fff;
        --pcm-mast-tagline:#fff;
        --pcm-accent:#e7549b;
        --pcm-head:#171717;
        --pcm-body:#292929;
        --pcm-meta:#666;
        --pcm-mast-font:Georgia,serif;
        --pcm-head-font:Georgia,serif;
        --pcm-body-font:Georgia,serif;
        --pcm-mast-size:34px;
        --pcm-head-size:34px;
        --pcm-body-size:12px;
        --pcm-line:1.65;
        --pcm-pad:14mm;

        box-sizing:border-box;
        width:var(--pcm-page-width,210mm);
        min-height:var(--pcm-page-height,297mm);
        margin:0 auto;
        padding:var(--pcm-pad);
        background:var(--pcm-paper);
        color:var(--pcm-body);
        font-family:var(--pcm-body-font);
        box-shadow:0 3px 18px #0002;
        overflow-wrap:anywhere;
      }

      .pcm-paper * {
        box-sizing:border-box;
      }

      .pcm-mast {
        background:var(--pcm-mast-bg);
        color:var(--pcm-mast-text);
        text-align:center;
        padding:var(--pcm-mast-height,16px) 12px 12px;
        margin-bottom:10px;
        break-inside:avoid;
      }

      .pcm-mast h1 {
        font:900 var(--pcm-mast-size)/1.08 var(--pcm-mast-font);
        color:var(--pcm-mast-text);
        margin:0;
        letter-spacing:.2px;
      }

      .pcm-edition {
        font:700 9px/1.4 Arial,sans-serif;
        letter-spacing:2px;
        margin-top:7px;
        color:var(--pcm-mast-tagline);
      }

      .pcm-meta {
        display:flex;
        justify-content:space-between;
        gap:8px;
        border-bottom:1px solid var(--pcm-meta);
        padding:7px 0;
        font:9px/1.4 Arial,sans-serif;
        color:var(--pcm-meta);
        text-transform:uppercase;
      }

      .pcm-kicker {
        font:800 9px/1.4 Arial,sans-serif;
        letter-spacing:1.8px;
        color:var(--pcm-accent);
        text-transform:uppercase;
        margin:15px 0 7px;
      }

      .pcm-headline {
        font:900 var(--pcm-head-size)/1.04 var(--pcm-head-font);
        color:var(--pcm-head);
        margin:0 0 10px;
        break-after:avoid;
      }

      .pcm-excerpt {
        font:italic 14px/1.45 Georgia,serif;
        color:var(--pcm-meta);
        border-bottom:1px solid #aaa;
        padding-bottom:11px;
        margin:0 0 10px;
      }

      .pcm-byline {
        font:700 9px/1.4 Arial,sans-serif;
        color:var(--pcm-meta);
        text-transform:uppercase;
        margin:8px 0 12px;
      }

      .pcm-photo {
        display:block;
        width:100%;
        max-height:112mm;
        object-fit:var(--pcm-image-fit);
        object-position:center;
        margin:10px auto 14px;
        break-inside:avoid;
      }

      .pcm-article-body {
        font:var(--pcm-body-size)/var(--pcm-line) var(--pcm-body-font);
        color:var(--pcm-body);
        text-align:justify;
        column-count:var(--pcm-columns,2);
        column-gap:7mm;
        column-fill:balance;
      }

      .pcm-article-body p {
        margin:0 0 9px;
        orphans:3;
        widows:3;
      }

      .pcm-footer {
        border-top:3px double var(--pcm-accent);
        margin-top:18px;
        padding-top:8px;
        text-align:center;
        font:700 8px/1.4 Arial,sans-serif;
        letter-spacing:1px;
        color:var(--pcm-meta);
      }

      .pcm-paper[data-type=tabloid] .pcm-mast {
        padding-top:20px;
        padding-bottom:18px;
      }

      .pcm-paper[data-type=tabloid] .pcm-mast h1 {
        text-transform:uppercase;
        letter-spacing:-.5px;
      }

      .pcm-paper[data-type=tabloid] .pcm-headline {
        text-transform:uppercase;
      }

      .pcm-paper[data-type=magazine] .pcm-mast {
        border-bottom:4px solid var(--pcm-accent);
      }

      .pcm-paper[data-type=magazine] .pcm-headline {
        font-weight:700;
        line-height:1.1;
      }

      @media(max-width:700px) {
        .np-control-grid {
          grid-template-columns:repeat(2,minmax(0,1fr))!important;
        }

        .pcm-paper {
          margin:0;
        }
      }

      @media print {
        @page {
          size:var(--pcm-page-size,A4) portrait;
          margin:0;
        }

        html,
        body {
          margin:0!important;
          padding:0!important;
          background:#fff!important;
          -webkit-print-color-adjust:exact!important;
          print-color-adjust:exact!important;
        }

        .pcm-paper {
          width:var(--pcm-page-width,210mm)!important;
          min-height:var(--pcm-page-height,297mm)!important;
          margin:0!important;
          padding:var(--pcm-pad)!important;
          box-shadow:none!important;
          overflow:visible!important;
          -webkit-print-color-adjust:exact!important;
          print-color-adjust:exact!important;
        }

        .pcm-mast,
        .pcm-photo,
        .pcm-footer {
          -webkit-print-color-adjust:exact!important;
          print-color-adjust:exact!important;
        }

        .pcm-article-body {
          column-count:var(--pcm-columns,2)!important;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function control(id, label, html) {
    return `<div><label for="${id}">${label}</label>${html}</div>`;
  }

  function addDesignPanel() {
    const tab = $('tab-newspaper');
    if (!tab || $('npDesignPanel')) return;

    const panel = document.createElement('section');
    panel.id = 'npDesignPanel';

    panel.innerHTML = `
      <h3>Newspaper design controls</h3>

      <p class="np-design-note">
        Changes update the preview immediately. These settings apply to this
        newspaper edition only and do not change the original article.
      </p>

      <div class="np-control-grid">

        ${control('npType','Type of newspaper',`
          <select id="npType">
            <option value="broadsheet">Classic broadsheet</option>
            <option value="tabloid">Bold tabloid</option>
            <option value="magazine">Magazine editorial</option>
          </select>
        `)}

        ${control('npPageSize','Paper size',`
          <select id="npPageSize">
            <option value="A4">A4</option>
            <option value="A3">A3</option>
            <option value="Letter">US Letter</option>
          </select>
        `)}

        ${control('npColumns','Article columns',`
          <select id="npColumns">
            <option value="1">1 column</option>
            <option value="2">2 columns</option>
            <option value="3">3 columns</option>
            <option value="4">4 columns</option>
          </select>
        `)}

        ${control('npPaper','Paper colour',`
          <input id="npPaper" type="color">
        `)}

        ${control('npMastBg','Masthead background',`
          <input id="npMastBg" type="color">
        `)}

        ${control('npMastText','Publication name colour',`
          <input id="npMastText" type="color">
        `)}

        ${control('npMastTagline','Tagline colour',`
          <input id="npMastTagline" type="color">
        `)}

        ${control('npAccent','Accent / divider colour',`
          <input id="npAccent" type="color">
        `)}

        ${control('npHeadline','Headline colour',`
          <input id="npHeadline" type="color">
        `)}

        ${control('npBody','Article text colour',`
          <input id="npBody" type="color">
        `)}

        ${control('npMeta','Date, byline and secondary text',`
          <input id="npMeta" type="color">
        `)}

        ${control('npMastFont','Masthead font',`
          <select id="npMastFont">
            <option value="Georgia, 'Times New Roman', serif">Georgia</option>
            <option value="Arial, Helvetica, sans-serif">Arial</option>
            <option value="'Palatino Linotype', Palatino, serif">Palatino</option>
            <option value="Impact, 'Arial Black', sans-serif">Impact</option>
          </select>
        `)}

        ${control('npHeadlineFont','Headline font',`
          <select id="npHeadlineFont">
            <option value="Georgia, 'Times New Roman', serif">Georgia / Newspaper</option>
            <option value="Arial, Helvetica, sans-serif">Arial / Modern</option>
            <option value="'Palatino Linotype', Palatino, serif">Palatino / Editorial</option>
            <option value="Impact, 'Arial Black', sans-serif">Impact / Bold</option>
          </select>
        `)}

        ${control('npBodyFont','Article font',`
          <select id="npBodyFont">
            <option value="Georgia, 'Times New Roman', serif">Georgia / Serif</option>
            <option value="Arial, Helvetica, sans-serif">Arial / Sans serif</option>
            <option value="'Palatino Linotype', Palatino, serif">Palatino</option>
            <option value="'Times New Roman', Times, serif">Times New Roman</option>
          </select>
        `)}

        ${control('npMastSize','Masthead size (px)',`
          <input id="npMastSize" type="number" min="18" max="72" step="1">
        `)}

        ${control('npHeadlineSize','Headline size (px)',`
          <input id="npHeadlineSize" type="number" min="18" max="64" step="1">
        `)}

        ${control('npBodySize','Article text size (px)',`
          <input id="npBodySize" type="number" min="9" max="22" step="0.5">
        `)}

        ${control('npLineHeight','Article line spacing',`
          <input id="npLineHeight" type="number" min="1.1" max="2.4" step="0.05">
        `)}

        ${control('npMargin','Page margins (mm)',`
          <input id="npMargin" type="number" min="5" max="30" step="1">
        `)}

        ${control('npMastHeight','Masthead vertical spacing (px)',`
          <input id="npMastHeight" type="number" min="4" max="60" step="1">
        `)}

        ${control('npImageFit','Photograph fitting',`
          <select id="npImageFit">
            <option value="contain">Show full photograph</option>
            <option value="cover">Fill frame / crop</option>
          </select>
        `)}
      </div>

      <div class="np-checks">
        <label><input id="npShowImage" type="checkbox"> Show photograph</label>
        <label><input id="npShowExcerpt" type="checkbox"> Show introduction</label>
        <label><input id="npShowByline" type="checkbox"> Show byline</label>
        <label><input id="npShowFooter" type="checkbox"> Show footer</label>
      </div>

      <button type="button" class="secondary" id="npResetDesign">
        Reset design settings
      </button>
    `;

    const articleSelect = $('newspaperArticle');

    if (articleSelect) {
      articleSelect.insertAdjacentElement('afterend', panel);
    } else {
      tab.insertBefore(panel, tab.firstChild);
    }

    bindDesignControls();
    fillDesignControls();
  }

  const map = {
    npType:'type',
    npPageSize:'pageSize',
    npColumns:'columns',
    npPaper:'paper',
    npMastBg:'mastBg',
    npMastText:'mastText',
    npMastTagline:'mastTagline',
    npAccent:'accent',
    npHeadline:'headline',
    npBody:'body',
    npMeta:'meta',
    npMastFont:'mastFont',
    npHeadlineFont:'headlineFont',
    npBodyFont:'bodyFont',
    npMastSize:'mastSize',
    npHeadlineSize:'headlineSize',
    npBodySize:'bodySize',
    npLineHeight:'lineHeight',
    npMargin:'margin',
    npMastHeight:'mastHeight',
    npImageFit:'imageFit',
    npShowImage:'showImage',
    npShowExcerpt:'showExcerpt',
    npShowByline:'showByline',
    npShowFooter:'showFooter'
  };

  function fillDesignControls() {
    Object.keys(map).forEach(id => {
      const el = $(id);
      if (!el) return;

      if (el.type === 'checkbox') {
        el.checked = !!design[map[id]];
      } else {
        el.value = design[map[id]];
      }
    });
  }

  function bindDesignControls() {
    Object.keys(map).forEach(id => {
      const el = $(id);
      if (!el) return;

      el.addEventListener('input', () => {
        const key = map[id];

        design[key] = el.type === 'checkbox'
          ? el.checked
          : (
              ['mastSize','headlineSize','bodySize','lineHeight','margin','mastHeight']
                .includes(key)
                ? Number(el.value)
                : el.value
            );

        saveDesign();
        scheduleRender();
      });

      el.addEventListener('change', () => {
        const key = map[id];

        design[key] = el.type === 'checkbox'
          ? el.checked
          : (
              ['mastSize','headlineSize','bodySize','lineHeight','margin','mastHeight']
                .includes(key)
                ? Number(el.value)
                : el.value
            );

        saveDesign();
        scheduleRender();
      });
    });

    $('npResetDesign').addEventListener('click', () => {
      design = Object.assign({}, defaults);
      saveDesign();
      fillDesignControls();
      scheduleRender();
    });
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(() => renderPreview(), 80);
  }

  function articleParagraphs(article) {
    let raw = String(
      article.content || article.excerpt || article.description || ''
    ).replace(/\r/g, '').trim();

    let parts = raw.split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);

    const normal = s => String(s || '')
      .replace(/\s+/g, ' ')
      .replace(/[“”‘’"'.,:;!?—–-]/g, '')
      .toLowerCase();

    if (parts.length && normal(parts[0]) === normal(article.title)) {
      parts.shift();
    }

    if (!parts.length && raw) {
      parts = [raw];
    }

    return parts.map(p => `<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  }

  function pageDimensions() {
    if (design.pageSize === 'A3') {
      return { w:'297mm', h:'420mm', css:'A3' };
    }

    if (design.pageSize === 'Letter') {
      return { w:'215.9mm', h:'279.4mm', css:'Letter' };
    }

    return { w:'210mm', h:'297mm', css:'A4' };
  }

  function renderPreview() {
    const host = $('newspaperPreview');
    if (!host) return;

    const article = selectedArticle();

    if (!article) {
      $('newspaperPrintBtn').disabled = true;
      return;
    }

    lastArticleId = String(article.id);

    const masthead = String(
      $('newspaperMasthead')?.value || "PEOPLE'S CHOICE MAGAZINE"
    ).trim();

    const edition = String(
      $('newspaperEdition')?.value || 'THE VOICE OF THE PEOPLE'
    ).trim();

    const dateValue = $('newspaperDate')?.value;

    const issueDate = dateValue
      ? new Date(dateValue + 'T12:00:00').toLocaleDateString('en-GB', {
          day:'2-digit',
          month:'long',
          year:'numeric'
        })
      : new Date().toLocaleDateString('en-GB');

    const byline = String(
      $('newspaperByline')?.value ||
      article.journalist_name ||
      article.author_name ||
      article.journalist ||
      ''
    ).trim();

    const excerpt = String(article.excerpt || article.description || '').trim();

    const image = design.showImage && article.image_url
      ? `<img class="pcm-photo" src="${esc(article.image_url)}" alt="Article photograph">`
      : '';

    const dimensions = pageDimensions();

    const vars = [
      `--pcm-paper:${design.paper}`,
      `--pcm-mast-bg:${design.mastBg}`,
      `--pcm-mast-text:${design.mastText}`,
      `--pcm-mast-tagline:${design.mastTagline || design.mastText}`,
      `--pcm-accent:${design.accent}`,
      `--pcm-head:${design.headline}`,
      `--pcm-body:${design.body}`,
      `--pcm-meta:${design.meta}`,
      `--pcm-mast-font:${design.mastFont}`,
      `--pcm-head-font:${design.headlineFont}`,
      `--pcm-body-font:${design.bodyFont}`,
      `--pcm-mast-size:${Number(design.mastSize) || 34}px`,
      `--pcm-head-size:${Number(design.headlineSize) || 34}px`,
      `--pcm-body-size:${Number(design.bodySize) || 12}px`,
      `--pcm-line:${Number(design.lineHeight) || 1.65}`,
      `--pcm-pad:${Number(design.margin) || 14}mm`,
      `--pcm-mast-height:${Number(design.mastHeight) || 16}px`,
      `--pcm-columns:${Math.max(1,Math.min(4,Number(design.columns) || 2))}`,
      `--pcm-image-fit:${design.imageFit === 'cover' ? 'cover' : 'contain'}`,
      `--pcm-page-size:${dimensions.css}`,
      `--pcm-page-width:${dimensions.w}`,
      `--pcm-page-height:${dimensions.h}`
    ].join(';');

    const footer = design.showFooter
      ? `<footer class="pcm-footer">${esc(masthead)} · YOUR VOICE. YOUR STORIES. YOUR CHOICE.</footer>`
      : '';

    host.innerHTML = `
      <article class="pcm-paper" data-type="${esc(design.type)}" style="${vars}">
        <header class="pcm-mast">
          <h1>${esc(masthead)}</h1>
          <div class="pcm-edition">${esc(edition)}</div>
        </header>

        <div class="pcm-meta">
          <span>${esc(issueDate)}</span>
          <span>${esc(String(article.category || article.section || 'NEWS').replace(/-/g,' ').toUpperCase())}</span>
          <span>PEOPLE'S CHOICE</span>
        </div>

        <div class="pcm-kicker">
          ${esc(String(article.section || article.category || 'TOP STORY').replace(/-/g,' ').toUpperCase())}
        </div>

        <h2 class="pcm-headline">${esc(article.title || 'Untitled')}</h2>

        ${design.showExcerpt && excerpt
          ? `<div class="pcm-excerpt">${esc(excerpt)}</div>`
          : ''}

        ${design.showByline && byline
          ? `<div class="pcm-byline">By ${esc(byline)}</div>`
          : ''}

        ${image}

        <div class="pcm-article-body">
          ${articleParagraphs(article)}
        </div>

        ${footer}
      </article>
    `;

    $('newspaperPrintBtn').disabled = false;

    const message = $('newspaperMessage');

    if (message) {
      message.textContent =
        'Preview updated. The PDF uses this same newspaper layout and design.';
      message.classList.remove('hidden');
    }
  }

  function waitForImages(doc) {
    const images = Array.from(doc.images);

    return Promise.all(images.map(img => {
      if (img.complete) return Promise.resolve();

      return new Promise(resolve => {
        const done = () => resolve();

        img.addEventListener('load', done, { once:true });
        img.addEventListener('error', done, { once:true });

        setTimeout(done, 12000);
      });
    }));
  }

  function printPreview() {
    const page = $('newspaperPreview')?.querySelector('.pcm-paper');

    if (!page) {
      const m = $('newspaperMessage');
      if (m) {
        m.textContent = 'Generate the newspaper preview before printing.';
        m.classList.remove('hidden');
      }
      return;
    }

    // Open synchronously during the click so the browser does not block the print tab.
    const win = window.open('', '_blank');

    if (!win) {
      const m = $('newspaperMessage');
      if (m) {
        m.textContent = 'Allow pop-ups for this dashboard, then tap Print / Save as PDF again.';
        m.classList.remove('hidden');
      }
      return;
    }

    let style = $('pcmNewspaperStudioStyles')?.textContent || '';

    const printPageSize = design.pageSize === 'Letter'
      ? 'Letter'
      : (design.pageSize === 'A3' ? 'A3' : 'A4');

    style = style.replace(
      '@page{size:var(--pcm-page-size,A4) portrait;margin:0}',
      `@page{size:${printPageSize} portrait;margin:0}`
    );

    const clone = page.cloneNode(true);

    win.document.open();

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width,initial-scale=1">
          <title>People's Choice Magazine — Newspaper</title>
          <style>${style}</style>
        </head>
        <body>${clone.outerHTML}</body>
      </html>
    `);

    win.document.close();

    const run = async () => {
      if (win.__pcmPrintStarted) return;
      win.__pcmPrintStarted = true;

      try {
        if (win.document.fonts?.ready) {
          await win.document.fonts.ready;
        }

        await waitForImages(win.document);

        win.focus();

        setTimeout(() => {
          try {
            win.print();
          } catch (e) {
            win.alert('Use the browser menu and choose Print or Save as PDF.');
          }
        }, 250);

      } catch (error) {
        try {
          win.focus();
          win.print();
        } catch (_) {
          win.alert('Use the browser menu and choose Print or Save as PDF.');
        }
      }
    };

    if (win.document.readyState === 'complete') {
      run();
    } else {
      win.addEventListener('load', run, { once:true });
    }

    // Some mobile browsers do not fire load for a document written into a new tab.
    setTimeout(() => {
      run();
    }, 900);
  }

  function init() {
    addStudioStyles();

    const tab = $('tab-newspaper');

    if (!tab || !$('newspaperPreview') || !$('newspaperArticle')) {
      return false;
    }

    addDesignPanel();

    const select = $('newspaperArticle');
    const previewButton = $('newspaperPreviewBtn');
    const printButton = $('newspaperPrintBtn');

    if (previewButton) {
      previewButton.onclick = renderPreview;
    }

    if (printButton) {
      printButton.onclick = printPreview;
    }

    [
      'newspaperMasthead',
      'newspaperEdition',
      'newspaperDate',
      'newspaperByline'
    ].forEach(id => {
      const el = $(id);

      if (el) {
        el.addEventListener('input', scheduleRender);
        el.addEventListener('change', scheduleRender);
      }
    });

    if (select) {
      select.addEventListener('change', () => {
        lastArticleId = String(select.value || '');
        renderPreview();
      });

      // Dashboard article options load asynchronously; render when the selected item changes.
      new MutationObserver(() => {
        if (select.value && String(select.value) !== lastArticleId) {
          renderPreview();
        }
      }).observe(select, { childList:true });
    }

    renderPreview();
    return true;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else if (!init()) {
    let attempts = 0;

    const timer = setInterval(() => {
      attempts++;

      if (init() || attempts > 40) {
        clearInterval(timer);
      }
    }, 250);
  }
})();
