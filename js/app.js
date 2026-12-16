'use strict';
/**
 * Studio Capas & Etiquetas — app independente.
 * Fluxo didático (passo a passo), layouts prontos + artes personalizadas,
 * configuração de papel/impressão. Pensado para operação simples no PC.
 */
(function (global) {
  const MM = { A4: [210, 297], 'A4 paisagem': [297, 210], A5: [148.5, 210], 'A5 paisagem': [210, 148.5], Carta: [215.9, 279.4], 'Carta paisagem': [279.4, 215.9] };
  const PAPER_OPTIONS = [
    { id: 'A4', label: 'A4', hint: '210 × 297 mm' },
    { id: 'A4 paisagem', label: 'A4 deitado', hint: '297 × 210 mm' },
    { id: 'A5', label: 'A5', hint: '148 × 210 mm' },
    { id: 'A5 paisagem', label: 'A5 deitado', hint: '210 × 148 mm' },
    { id: 'Carta', label: 'Carta', hint: '216 × 279 mm' },
    { id: 'custom', label: 'Personalizado', hint: 'Informe L × A' }
  ];

  const ENVELOPE_FIELDS = [
    { key: 'folderCode', label: 'Número', placeholder: 'Ex.: 142', format: 'number' },
    { key: 'patientName', label: 'Nome *', required: true, placeholder: 'Ex.: Glaucio Luiz Rezende da Silva', format: 'name', full: true },
    { key: 'phone', label: 'Telefone', placeholder: '(21) 98425-7097', format: 'phone' },
    { key: 'cpf', label: 'CPF', placeholder: '000.000.000-00', format: 'cpf' },
    { key: 'notes', label: 'OBS', full: true, placeholder: 'Observação (opcional)', format: 'text' }
  ];

  const BUILTIN = [
    {
      id: 'label-envelope',
      kind: 'label',
      name: 'Etiqueta de envelope',
      blurb: 'Como a da pasta: número, nome, telefone, CPF e OBS — já formatados.',
      paper: 'custom',
      widthMm: 100,
      heightMm: 70,
      layout: 'form-card',
      featured: true,
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'label-envelope-classic',
      kind: 'label',
      name: 'Etiqueta envelope (linhas)',
      blurb: 'Estilo clássico com linhas, mais limpo que o adesivo manuscrito.',
      paper: 'custom',
      widthMm: 100,
      heightMm: 60,
      layout: 'form-lines',
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'label-envelope-badge',
      kind: 'label',
      name: 'Etiqueta envelope (destaque)',
      blurb: 'Número em destaque e nome em caixa alta.',
      paper: 'custom',
      widthMm: 105,
      heightMm: 70,
      layout: 'form-badge',
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'cover-envelope-id',
      kind: 'cover',
      name: 'Capa de envelope identificado',
      blurb: 'Mesmos dados da etiqueta, em folha A5 para a frente do envelope.',
      paper: 'A5',
      theme: 'teal',
      layout: 'form-card',
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'cover-patient-folder',
      kind: 'cover',
      name: 'Capa de pasta do paciente',
      blurb: 'Nome grande, dados da pasta e clínica.',
      paper: 'A4',
      theme: 'teal',
      fields: [
        { key: 'patientName', label: 'Nome do paciente *', required: true, placeholder: 'Ex.: Maria Silva', format: 'name', full: true },
        { key: 'folderCode', label: 'Número da pasta', placeholder: 'Ex.: P-1042' },
        { key: 'phone', label: 'Telefone', placeholder: '(11) 98888-0000', format: 'phone' },
        { key: 'cpf', label: 'CPF', placeholder: '000.000.000-00', format: 'cpf' },
        { key: 'birthDate', label: 'Data de nascimento', type: 'date' },
        { key: 'dentist', label: 'Dentista responsável', placeholder: 'Ex.: Dr. Ana' },
        { key: 'notes', label: 'Observação', full: true, placeholder: 'Opcional' }
      ]
    },
    {
      id: 'cover-chart',
      kind: 'cover',
      name: 'Capa de prontuário',
      blurb: 'Visual sóbrio para pasta clínica.',
      paper: 'A4',
      theme: 'navy',
      fields: [
        { key: 'patientName', label: 'Nome do paciente *', required: true, format: 'name', full: true },
        { key: 'documentTitle', label: 'Título do documento', placeholder: 'Prontuário clínico' },
        { key: 'folderCode', label: 'Código / prontuário' },
        { key: 'cpf', label: 'CPF', format: 'cpf' },
        { key: 'phone', label: 'Telefone', format: 'phone' },
        { key: 'openDate', label: 'Data de abertura', type: 'date' },
        { key: 'dentist', label: 'Dentista responsável' }
      ]
    },
    {
      id: 'cover-work',
      kind: 'cover',
      name: 'Capa de trabalho / OS',
      blurb: 'Meia página — ideal para acompanhar a prótese.',
      paper: 'A5 paisagem',
      theme: 'simple',
      fields: [
        { key: 'patientName', label: 'Paciente *', required: true, format: 'name' },
        { key: 'workType', label: 'Tipo de trabalho', placeholder: 'Ex.: Coroa em zircônia' },
        { key: 'tooth', label: 'Elemento / dente', placeholder: 'Ex.: 16' },
        { key: 'code', label: 'Código', placeholder: 'Ex.: PT0001' },
        { key: 'lab', label: 'Laboratório' },
        { key: 'dueDate', label: 'Previsão', type: 'date' }
      ]
    },
    {
      id: 'label-folder',
      kind: 'label',
      name: 'Etiqueta de pasta (curta)',
      blurb: 'Cola na lombada ou capa da pasta.',
      paper: 'custom',
      widthMm: 70,
      heightMm: 30,
      layout: 'standard',
      fields: [
        { key: 'patientName', label: 'Nome *', required: true, format: 'name' },
        { key: 'folderCode', label: 'Número da pasta' },
        { key: 'dentist', label: 'Dentista' }
      ]
    },
    {
      id: 'label-spine',
      kind: 'label',
      name: 'Etiqueta de lombada',
      blurb: 'Texto na vertical para lateral da pasta.',
      paper: 'custom',
      widthMm: 25,
      heightMm: 100,
      layout: 'spine',
      fields: [
        { key: 'patientName', label: 'Nome *', required: true, format: 'name' },
        { key: 'folderCode', label: 'Número' }
      ]
    },
    {
      id: 'label-thermal',
      kind: 'label',
      name: 'Etiqueta térmica simples',
      blurb: 'Bobina ou adesivo 80 × 50 mm.',
      paper: 'custom',
      widthMm: 80,
      heightMm: 50,
      layout: 'compact',
      fields: [
        { key: 'patientName', label: 'Nome *', required: true, format: 'name' },
        { key: 'code', label: 'Código' },
        { key: 'workType', label: 'Trabalho' },
        { key: 'dueDate', label: 'Prazo', type: 'date' }
      ]
    }
  ];

  const DEFAULT_PRINT = {
    paper: 'A4',
    orientation: 'portrait',
    copies: 1,
    marginMm: 8,
    customW: 70,
    customH: 30,
    showClinic: true,
    printerHint: 'laser'
  };

  const state = {
    screen: 'home',
    kind: '',
    templateId: '',
    fields: {},
    print: { ...DEFAULT_PRINT },
    editingCustomId: '',
    draftCustom: null,
    toastTimer: 0
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STORAGE_KEY = 'etiquetaStudio.v1';
  const clinicName = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      const name = String(raw.orgName || '').trim();
      return name || 'Minha clínica';
    } catch (_) {
      return 'Minha clínica';
    }
  };

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        orgName: String(raw.orgName || '').trim(),
        customs: Array.isArray(raw.customs) ? raw.customs : [],
        print: { ...DEFAULT_PRINT, ...(raw.print && typeof raw.print === 'object' ? raw.print : {}) }
      };
    } catch (_) {
      return { orgName: '', customs: [], print: { ...DEFAULT_PRINT } };
    }
  }

  function saveStore(partial) {
    const cur = loadStore();
    const next = {
      orgName: partial.orgName !== undefined ? String(partial.orgName || '').trim() : cur.orgName,
      customs: partial.customs !== undefined ? partial.customs : cur.customs,
      print: partial.print !== undefined ? { ...DEFAULT_PRINT, ...partial.print } : cur.print
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state.print = { ...next.print };
    return next;
  }

  function allTemplates() {
    const customs = loadStore().customs.map((c) => ({ ...c, custom: true }));
    return [...BUILTIN, ...customs];
  }

  function templateById(id) {
    return allTemplates().find((t) => t.id === id) || null;
  }

  function todayIso() {
    const d = new Date();
    const tz = 'America/Sao_Paulo';
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
    } catch (_) {
      return d.toISOString().slice(0, 10);
    }
  }

  function formatDateBr(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }

  function onlyDigits(s) {
    return String(s || '').replace(/\D+/g, '');
  }

  function formatPhoneBr(raw) {
    const d = onlyDigits(raw).slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  }

  function formatCpf(raw) {
    const d = onlyDigits(raw).slice(0, 11);
    if (!d) return '';
    if (d.length <= 3) return d;
    if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
    if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
    return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
  }

  function formatNameUpper(raw) {
    return String(raw || '').trim().replace(/\s+/g, ' ').toLocaleUpperCase('pt-BR');
  }

  function formatFieldValue(key, raw, fieldDef) {
    const fmt = fieldDef?.format || key;
    if (fmt === 'phone' || key === 'phone') return formatPhoneBr(raw);
    if (fmt === 'cpf' || key === 'cpf') return formatCpf(raw);
    if (fmt === 'name' || key === 'patientName') return formatNameUpper(raw);
    if (key === 'birthDate' || key === 'openDate' || key === 'dueDate') return formatDateBr(raw) || String(raw || '').trim();
    return String(raw || '').trim();
  }

  function displayRows(tpl, values) {
    const rows = [];
    for (const f of tpl.fields || []) {
      const raw = values[f.key];
      const formatted = formatFieldValue(f.key, raw, f);
      const label = String(f.label || f.key).replace(/\s*\*$/, '');
      rows.push({
        key: f.key,
        label,
        value: formatted,
        empty: !formatted,
        line: f.key === 'notes' || f.key === 'folderCode'
      });
    }
    return rows;
  }

  function paperSize(tpl, print) {
    if (tpl?.kind === 'label' || print.paper === 'custom') {
      const w = Number(tpl?.widthMm || print.customW || 70);
      const h = Number(tpl?.heightMm || print.customH || 30);
      return [Math.max(15, w), Math.max(10, h)];
    }
    const key = print.paper || tpl?.paper || 'A4';
    return MM[key] || MM.A4;
  }

  function toast(msg) {
    const el = document.getElementById('doc-studio-toast');
    if (!el) {
      if (typeof global.notify === 'function') global.notify(msg);
      return;
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => el.classList.remove('show'), 4200);
  }

  function stepsHtml(current) {
    const items = [
      { id: 'pick', label: 'Escolher modelo' },
      { id: 'fill', label: 'Preencher' },
      { id: 'preview', label: 'Revisar e imprimir' }
    ];
    const order = { pick: 1, fill: 2, preview: 3 };
    const cur = order[current] || 0;
    return `<ol class="ds-steps" aria-label="Passos">${items.map((it, i) => {
      const n = i + 1;
      const cls = n < cur ? 'is-done' : n === cur ? 'is-current' : '';
      return `<li class="${cls}"><b>${n}</b>${esc(it.label)}</li>`;
    }).join('')}</ol>`;
  }

  function fieldValue(key) {
    return state.fields[key] ?? '';
  }

  function renderFormRows(rows, mode) {
    if (mode === 'lines') {
      return rows.map((r) => {
        const val = r.value || '';
        const under = r.empty || r.key === 'notes' || r.key === 'folderCode';
        return `<div class="ds-form-row ${under ? 'has-line' : ''}">
          <span class="ds-form-label">${esc(r.label)}:</span>
          <span class="ds-form-value ${under && !val ? 'is-blank' : ''}">${esc(val)}</span>
        </div>`;
      }).join('');
    }
    return rows.map((r) => `<div class="ds-form-row">
      <span class="ds-form-label">${esc(r.label)}</span>
      <strong class="ds-form-value ${r.empty ? 'is-blank' : ''}">${esc(r.value || '—')}</strong>
    </div>`).join('');
  }

  function renderArtHtml(tpl, values, opts = {}) {
    const print = { ...state.print, ...opts.print };
    const showClinic = print.showClinic !== false;
    const clinic = showClinic ? clinicName() : '';
    const rows = displayRows(tpl, values);
    const byKey = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const title = byKey.patientName || byKey.documentTitle || 'Documento';
    const layout = tpl.layout || 'standard';

    if (layout === 'form-card' || layout === 'form-lines' || layout === 'form-badge') {
      const mode = layout === 'form-lines' ? 'lines' : 'card';
      if (layout === 'form-badge') {
        return `<div class="ds-print-form form-badge">
          <div class="ds-form-top">
            ${clinic ? `<div class="ds-clinic">${esc(clinic)}</div>` : '<span></span>'}
            <div class="ds-num-badge">${esc(byKey.folderCode || 'Nº')}</div>
          </div>
          <div class="ds-form-name">${esc(title)}</div>
          <div class="ds-form-grid-print">
            ${byKey.phone ? `<div><span>Telefone</span><strong>${esc(byKey.phone)}</strong></div>` : ''}
            ${byKey.cpf ? `<div><span>CPF</span><strong>${esc(byKey.cpf)}</strong></div>` : ''}
          </div>
          <div class="ds-form-obs"><span>OBS</span><strong class="${byKey.notes ? '' : 'is-blank'}">${esc(byKey.notes || '')}</strong></div>
        </div>`;
      }
      return `<div class="ds-print-form ${mode === 'lines' ? 'form-lines' : 'form-card'} ${tpl.kind === 'cover' ? 'as-cover' : ''}">
        ${clinic ? `<div class="ds-clinic">${esc(clinic)}</div>` : ''}
        <div class="ds-form-accent" aria-hidden="true"></div>
        <div class="ds-form-body">${renderFormRows(rows, mode)}</div>
      </div>`;
    }

    if (tpl.kind === 'cover') {
      const theme = tpl.theme || 'teal';
      const meta = rows.filter((r) => r.key !== 'patientName' && r.key !== 'documentTitle' && !r.empty)
        .map((r) => [r.label, r.value]);
      const subtitle = byKey.documentTitle && byKey.patientName ? byKey.documentTitle : (byKey.workType || 'Documento clínico');
      return `<div class="ds-print-cover theme-${esc(theme)}">
        ${clinic ? `<div class="ds-clinic">${esc(clinic)}</div>` : ''}
        <div class="ds-bar" aria-hidden="true"></div>
        <div class="ds-title">${esc(title)}</div>
        <div class="ds-subtitle">${esc(subtitle)}</div>
        <div class="ds-meta">${meta.map(([k, val]) => `<div><span>${esc(k)}</span><strong>${esc(val)}</strong></div>`).join('')}</div>
      </div>`;
    }

    if (layout === 'spine') {
      return `<div class="ds-print-label folder-spine">
        ${clinic ? `<div class="ds-clinic">${esc(clinic)}</div>` : '<span></span>'}
        <div class="ds-title">${esc(title)}</div>
        <div class="ds-line">${esc(byKey.folderCode || byKey.code || '')}</div>
      </div>`;
    }

    const lines = rows.filter((r) => r.key !== 'patientName' && !r.empty).map((r) => r.value);
    return `<div class="ds-print-label ${layout === 'compact' ? 'compact' : ''}">
      ${clinic ? `<div class="ds-clinic">${esc(clinic)}</div>` : ''}
      <div class="ds-title">${esc(title)}</div>
      ${lines.map((l) => `<div class="ds-line">${esc(l)}</div>`).join('')}
    </div>`;
  }

  function previewScale(tpl) {
    const [w, h] = paperSize(tpl, state.print);
    const maxW = tpl.kind === 'label' ? 420 : 460;
    const maxH = tpl.kind === 'label' ? 320 : 560;
    // ~3.78 px/mm at 96dpi; keep labels readable on screen
    const natural = 3.78;
    const scale = Math.min(maxW / (w * natural), maxH / (h * natural), tpl.kind === 'label' ? 1.85 : 1.35);
    return { w, h, scale, pxW: Math.round(w * natural * scale), pxH: Math.round(h * natural * scale) };
  }

  function sheetWrapHtml(tpl, innerHtml, id) {
    const s = previewScale(tpl);
    const idAttr = id ? ` id="${esc(id)}"` : '';
    return `<div class="ds-preview-scale" style="width:${s.pxW}px;height:${s.pxH}px">
      <div class="ds-preview-sheet"${idAttr} style="width:${s.w}mm;height:${s.h}mm;transform:scale(${s.scale});transform-origin:top left">${innerHtml}</div>
    </div>`;
  }

  function homeScreen() {
    const customs = loadStore().customs;
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Modo fácil · passo a passo</div>
        <h1>O que você quer criar agora?</h1>
        <p>Escolha uma opção. O sistema guia cada etapa com textos claros — ideal para o dia a dia no computador da clínica.</p>
      </div>
      <div class="ds-help"><strong>Dica:</strong> a etiqueta de envelope já deixa telefone e CPF no formato certo. Escolha o visual (cartão, linhas ou destaque) e imprima.</div>
      <div class="ds-choice-grid">
        <button type="button" class="ds-choice" data-ds="start" data-kind="cover">
          <span class="ds-choice-icon" aria-hidden="true">C</span>
          <strong>Capa de documento</strong>
          <span>Pastas, prontuários, envelopes e capas de trabalho.</span>
        </button>
        <button type="button" class="ds-choice" data-ds="start" data-kind="label">
          <span class="ds-choice-icon" aria-hidden="true">E</span>
          <strong>Etiqueta de envelope / pasta</strong>
          <span>Preenche número, nome, telefone, CPF e OBS — o sistema formata sozinho.</span>
        </button>
        <button type="button" class="ds-choice" data-ds="goto" data-screen="create">
          <span class="ds-choice-icon" aria-hidden="true">+</span>
          <strong>Criar arte nova</strong>
          <span>Monte uma predefinição com o seu layout e salve para a equipe.</span>
        </button>
        <button type="button" class="ds-choice" data-ds="goto" data-screen="settings">
          <span class="ds-choice-icon" aria-hidden="true">P</span>
          <strong>Papel e impressão</strong>
          <span>Defina papel padrão, margens e cópias. Agora: ${esc(state.print.paper)}.</span>
        </button>
      </div>
      <div class="ds-actions">
        <button type="button" class="ds-btn soft" data-ds="goto" data-screen="my-arts">Minhas artes salvas (${customs.length})</button>
      </div>`;
  }

  function pickScreen() {
    const list = allTemplates()
      .filter((t) => t.kind === state.kind)
      .slice()
      .sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || String(a.name).localeCompare(String(b.name), 'pt-BR'));
    const title = state.kind === 'cover' ? 'Escolha o modelo de capa' : 'Escolha o modelo de etiqueta';
    const hint = state.kind === 'label'
      ? 'Comece pela Etiqueta de envelope — é o modelo mais usado na recepção.'
      : 'Toque no cartão do modelo. Você ainda poderá conferir tudo antes de imprimir.';
    return `
      ${stepsHtml('pick')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 1 de 3</div>
        <h1>${esc(title)}</h1>
        <p>${esc(hint)}</p>
      </div>
      <div class="ds-choice-grid templates">
        ${list.map((t) => {
          const [w, h] = paperSize(t, { ...state.print, paper: t.paper === 'custom' ? 'custom' : t.paper, customW: t.widthMm, customH: t.heightMm });
          return `<button type="button" class="ds-choice template ${t.featured ? 'is-featured' : ''}" data-ds="pick" data-id="${esc(t.id)}">
            <div class="ds-mini-preview" aria-hidden="true"><div class="ds-mini-sheet ${t.kind === 'cover' ? 'cover' : ''} ${String(t.layout || '').startsWith('form-') ? 'formish' : ''}"><b>${esc(t.kind === 'cover' ? 'Capa' : 'Etiqueta')}</b><span>${Math.round(w)}×${Math.round(h)} mm</span></div></div>
            <strong>${esc(t.name)}</strong>
            <span>${esc(t.blurb || '')}</span>
            <span class="ds-badge">${t.featured ? 'Recomendado · ' : ''}${t.custom ? 'Arte da clínica' : 'Modelo pronto'} · ${esc(t.paper === 'custom' ? `${t.widthMm||'?'}×${t.heightMm||'?'} mm` : t.paper)}</span>
          </button>`;
        }).join('')}
      </div>
      <div class="ds-actions">
        <button type="button" class="ds-btn" data-ds="goto" data-screen="home">← Voltar ao início</button>
      </div>`;
  }

  function fillScreen() {
    const tpl = templateById(state.templateId);
    if (!tpl) return homeScreen();
    const fields = tpl.fields || [];
    const live = String(tpl.layout || '').startsWith('form-') || tpl.id === 'cover-patient-folder';
    return `
      ${stepsHtml('fill')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 2 de 3 · ${esc(tpl.name)}</div>
        <h1>Preencha os dados</h1>
        <p>Digite os dados. Telefone e CPF já saem formatados. ${live ? 'A etiqueta ao lado atualiza enquanto você digita.' : 'No próximo passo você confere a prévia.'}</p>
      </div>
      <div class="ds-help"><strong>Modelo:</strong> ${esc(tpl.name)}. Nome sai em letras maiúsculas na impressão — não precisa digitar CAPS LOCK.</div>
      <div class="ds-workspace">
        <form class="ds-panel" id="ds-fill-form">
          <h2>Informações</h2>
          <p class="lead">Campos com * são obrigatórios.</p>
          <div class="ds-form-grid">
            ${fields.map((f) => {
              const type = f.type || 'text';
              const val = esc(fieldValue(f.key));
              const full = f.full ? 'full' : '';
              const fmt = f.format || '';
              const inputmode = fmt === 'phone' || fmt === 'cpf' ? 'numeric' : (fmt === 'number' ? 'numeric' : 'text');
              const autocomplete = f.key === 'patientName' ? 'name' : f.key === 'phone' ? 'tel' : 'off';
              if (type === 'textarea' || (f.full && f.key === 'notes')) {
                return `<div class="ds-field ${full}"><label for="ds-f-${esc(f.key)}">${esc(f.label)}</label>
                  <textarea id="ds-f-${esc(f.key)}" name="${esc(f.key)}" maxlength="400" data-format="${esc(fmt)}" placeholder="${esc(f.placeholder || '')}">${val}</textarea></div>`;
              }
              return `<div class="ds-field ${full}"><label for="ds-f-${esc(f.key)}">${esc(f.label)}</label>
                <input id="ds-f-${esc(f.key)}" name="${esc(f.key)}" type="${esc(type)}" value="${val}" maxlength="160" inputmode="${inputmode}" autocomplete="${autocomplete}" data-format="${esc(fmt)}" placeholder="${esc(f.placeholder || '')}" ${f.required ? 'required' : ''}></div>`;
            }).join('')}
          </div>
          <div class="ds-actions">
            <button type="button" class="ds-btn" data-ds="goto" data-screen="pick">← Trocar modelo</button>
            <button type="submit" class="ds-btn primary">Continuar para revisão →</button>
          </div>
        </form>
        ${live ? `<section class="ds-panel ds-live-preview">
          <h2>Prévia ao vivo</h2>
          <p class="lead">Como fica a arte com os dados digitados.</p>
          <div class="ds-preview-pad" id="ds-live-pad">${sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields), 'ds-live-sheet')}</div>
        </section>` : ''}
      </div>`;
  }

  function previewScreen() {
    const tpl = templateById(state.templateId);
    if (!tpl) return homeScreen();
    const [w, h] = paperSize(tpl, state.print);
    return `
      ${stepsHtml('preview')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 3 de 3 · conferência</div>
        <h1>Está certo? Então imprima</h1>
        <p>Olhe a prévia com atenção. Se precisar corrigir, volte. Na impressão do navegador, escolha a impressora e o papel certo.</p>
      </div>
      <div class="ds-workspace">
        <section class="ds-panel">
          <h2>Prévia</h2>
          <p class="lead">${esc(tpl.name)} · ${Math.round(w)} × ${Math.round(h)} mm · ${Number(state.print.copies) || 1} cópia(s)</p>
          <div class="ds-preview-pad">${sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields))}</div>
          <p class="ds-preview-caption">Isto é só uma prévia na tela. A impressão usa o tamanho real em milímetros.</p>
        </section>
        <section class="ds-panel">
          <h2>Antes de imprimir</h2>
          <div class="ds-help"><strong>Checklist:</strong> papel na impressora · nome correto · quantidade de cópias.</div>
          <div class="ds-form-grid">
            <div class="ds-field"><label for="ds-copies">Cópias</label>
              <input id="ds-copies" type="number" min="1" max="20" value="${esc(state.print.copies || 1)}"></div>
            <div class="ds-field"><label for="ds-margin">Margem (mm)</label>
              <input id="ds-margin" type="number" min="0" max="30" step="0.5" value="${esc(state.print.marginMm ?? 8)}"></div>
          </div>
          <div class="ds-actions">
            <button type="button" class="ds-btn primary" data-ds="print">Imprimir agora</button>
            <button type="button" class="ds-btn" data-ds="goto" data-screen="fill">← Corrigir dados</button>
            <button type="button" class="ds-btn soft" data-ds="goto" data-screen="settings">Papel e impressão</button>
            <button type="button" class="ds-btn" data-ds="goto" data-screen="home">Início</button>
          </div>
        </section>
      </div>`;
  }

  function settingsScreen() {
    const p = state.print;
    const org = esc(loadStore().orgName || '');
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Configurações</div>
        <h1>Papel e impressão</h1>
        <p>Essas preferências ficam salvas neste computador.</p>
      </div>
      <form class="ds-panel" id="ds-settings-form">
        <h2>Identificação</h2>
        <div class="ds-form-grid">
          <div class="ds-field full"><label for="ds-org-name">Nome da clínica / empresa</label>
            <input id="ds-org-name" name="orgName" maxlength="80" value="${org}" placeholder="Ex.: Clínica Exemplo"></div>
        </div>
        <h2 style="margin-top:22px">Papel padrão (capas)</h2>
        <p class="lead">As etiquetas usam o tamanho do próprio modelo. Capas seguem o papel abaixo, salvo se o modelo pedir outro.</p>
        <div class="ds-paper-cards" role="radiogroup" aria-label="Papel">
          ${PAPER_OPTIONS.map((opt) => `<button type="button" class="ds-paper-card ${p.paper === opt.id ? 'is-selected' : ''}" data-ds="set-paper" data-paper="${esc(opt.id)}" aria-pressed="${p.paper === opt.id}">
            <strong>${esc(opt.label)}</strong><span>${esc(opt.hint)}</span>
          </button>`).join('')}
        </div>
        <div class="ds-form-grid" style="margin-top:16px">
          <div class="ds-field"><label for="ds-custom-w">Largura personalizada (mm)</label>
            <input id="ds-custom-w" name="customW" type="number" min="15" max="320" step="0.1" value="${esc(p.customW)}"></div>
          <div class="ds-field"><label for="ds-custom-h">Altura personalizada (mm)</label>
            <input id="ds-custom-h" name="customH" type="number" min="10" max="450" step="0.1" value="${esc(p.customH)}"></div>
          <div class="ds-field"><label for="ds-set-copies">Cópias padrão</label>
            <input id="ds-set-copies" name="copies" type="number" min="1" max="20" value="${esc(p.copies)}"></div>
          <div class="ds-field"><label for="ds-set-margin">Margem (mm)</label>
            <input id="ds-set-margin" name="marginMm" type="number" min="0" max="30" step="0.5" value="${esc(p.marginMm)}"></div>
          <div class="ds-field"><label for="ds-printer-hint">Tipo de impressora</label>
            <select id="ds-printer-hint" name="printerHint">
              <option value="laser" ${p.printerHint === 'laser' ? 'selected' : ''}>Laser / jato de tinta (folha)</option>
              <option value="thermal" ${p.printerHint === 'thermal' ? 'selected' : ''}>Térmica (bobina / adesivo)</option>
            </select></div>
          <div class="ds-field"><label for="ds-show-clinic">Mostrar nome na arte</label>
            <select id="ds-show-clinic" name="showClinic">
              <option value="1" ${p.showClinic !== false ? 'selected' : ''}>Sim</option>
              <option value="0" ${p.showClinic === false ? 'selected' : ''}>Não</option>
            </select></div>
        </div>
        <div class="ds-help" style="margin-top:16px"><strong>Na hora de imprimir:</strong> no diálogo do navegador, desligue “Cabeçalhos e rodapés”, use escala 100% e o mesmo tamanho de papel configurado aqui.</div>
        <div class="ds-actions">
          <button type="submit" class="ds-btn primary">Salvar configurações</button>
          <button type="button" class="ds-btn" data-ds="goto" data-screen="home">← Voltar</button>
        </div>
      </form>`;
  }

  function createScreen() {
    const d = state.draftCustom || {
      name: '',
      kind: 'label',
      paper: 'custom',
      theme: 'teal',
      layout: 'form-card',
      widthMm: 100,
      heightMm: 55,
      blurb: '',
      include: { patientName: true, folderCode: true, phone: true, cpf: true, notes: true, documentTitle: false, dentist: false, code: false, openDate: false }
    };
    state.draftCustom = d;
    const checks = [
      ['folderCode', 'Número'],
      ['patientName', 'Nome'],
      ['phone', 'Telefone'],
      ['cpf', 'CPF'],
      ['notes', 'OBS'],
      ['documentTitle', 'Título do documento'],
      ['code', 'Código'],
      ['dentist', 'Dentista'],
      ['openDate', 'Data']
    ];
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Nova predefinição</div>
        <h1>Criar arte nova</h1>
        <p>Defina o tipo, o papel e quais campos a equipe vai preencher. Depois a arte fica em “Minhas artes”.</p>
      </div>
      <form class="ds-panel" id="ds-create-form">
        <h2>Dados da arte</h2>
        <div class="ds-form-grid">
          <div class="ds-field full"><label for="ds-c-name">Nome da arte *</label>
            <input id="ds-c-name" name="name" required maxlength="80" value="${esc(d.name)}" placeholder="Ex.: Capa pasta infantil"></div>
          <div class="ds-field"><label for="ds-c-kind">Tipo *</label>
            <select id="ds-c-kind" name="kind">
              <option value="cover" ${d.kind === 'cover' ? 'selected' : ''}>Capa</option>
              <option value="label" ${d.kind === 'label' ? 'selected' : ''}>Etiqueta</option>
            </select></div>
          <div class="ds-field"><label for="ds-c-paper">Papel</label>
            <select id="ds-c-paper" name="paper">
              ${PAPER_OPTIONS.map((o) => `<option value="${esc(o.id)}" ${d.paper === o.id ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
            </select></div>
          <div class="ds-field"><label for="ds-c-theme">Visual (capas)</label>
            <select id="ds-c-theme" name="theme">
              <option value="teal" ${d.theme === 'teal' ? 'selected' : ''}>Verde clínica</option>
              <option value="navy" ${d.theme === 'navy' ? 'selected' : ''}>Azul escuro</option>
              <option value="simple" ${d.theme === 'simple' ? 'selected' : ''}>Simples branco</option>
            </select></div>
          <div class="ds-field"><label for="ds-c-layout">Layout da arte</label>
            <select id="ds-c-layout" name="layout">
              <option value="form-card" ${d.layout === 'form-card' ? 'selected' : ''}>Cartão (rótulo + valor)</option>
              <option value="form-lines" ${d.layout === 'form-lines' ? 'selected' : ''}>Linhas clássicas</option>
              <option value="form-badge" ${d.layout === 'form-badge' ? 'selected' : ''}>Número em destaque</option>
              <option value="standard" ${d.layout === 'standard' ? 'selected' : ''}>Padrão simples</option>
              <option value="compact" ${d.layout === 'compact' ? 'selected' : ''}>Compacto</option>
              <option value="spine" ${d.layout === 'spine' ? 'selected' : ''}>Lombada vertical</option>
            </select></div>
          <div class="ds-field"><label for="ds-c-w">Largura mm (se personalizado / etiqueta)</label>
            <input id="ds-c-w" name="widthMm" type="number" min="15" max="320" step="0.1" value="${esc(d.widthMm)}"></div>
          <div class="ds-field"><label for="ds-c-h">Altura mm</label>
            <input id="ds-c-h" name="heightMm" type="number" min="10" max="450" step="0.1" value="${esc(d.heightMm)}"></div>
          <div class="ds-field full"><label for="ds-c-blurb">Descrição curta</label>
            <input id="ds-c-blurb" name="blurb" maxlength="140" value="${esc(d.blurb || '')}" placeholder="Aparece no cartão do modelo"></div>
        </div>
        <h2 style="margin-top:22px">Campos que a equipe preenche</h2>
        <p class="lead">Marque só o necessário — quanto menos campos, mais fácil de usar.</p>
        <div class="ds-form-grid">
          ${checks.map(([key, label]) => `<label class="ds-field" style="flex-direction:row;align-items:center;gap:12px;min-height:52px;border:1px solid var(--ds-line);border-radius:12px;padding:10px 14px">
            <input type="checkbox" name="inc_${key}" ${d.include?.[key] ? 'checked' : ''} style="width:22px;height:22px">
            <span>${esc(label)}</span>
          </label>`).join('')}
        </div>
        <div class="ds-actions">
          <button type="submit" class="ds-btn primary">Salvar arte</button>
          <button type="button" class="ds-btn" data-ds="goto" data-screen="home">Cancelar</button>
        </div>
      </form>`;
  }

  function myArtsScreen() {
    const customs = loadStore().customs;
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Biblioteca da clínica</div>
        <h1>Minhas artes salvas</h1>
        <p>Modelos criados por vocês neste computador. Dá para usar, editar o fluxo normal ou apagar.</p>
      </div>
      <div class="ds-panel">
        ${customs.length ? `<div class="ds-art-list">${customs.map((c) => `
          <div class="ds-art-row">
            <div><strong>${esc(c.name)}</strong><small>${c.kind === 'cover' ? 'Capa' : 'Etiqueta'} · ${esc(c.paper === 'custom' ? `${c.widthMm}×${c.heightMm} mm` : c.paper)}</small></div>
            <div class="ds-actions">
              <button type="button" class="ds-btn soft" data-ds="use-custom" data-id="${esc(c.id)}">Usar</button>
              <button type="button" class="ds-btn danger" data-ds="delete-custom" data-id="${esc(c.id)}">Apagar</button>
            </div>
          </div>`).join('')}</div>` : `<div class="ds-empty"><strong>Nenhuma arte personalizada ainda</strong>Crie a primeira em “Criar arte nova”.</div>`}
        <div class="ds-actions">
          <button type="button" class="ds-btn primary" data-ds="goto" data-screen="create">Criar arte nova</button>
          <button type="button" class="ds-btn" data-ds="goto" data-screen="home">← Início</button>
        </div>
      </div>`;
  }

  function render() {
    const root = document.getElementById('doc-studio-root');
    if (!root) return;
    const map = {
      home: homeScreen,
      pick: pickScreen,
      fill: fillScreen,
      preview: previewScreen,
      settings: settingsScreen,
      create: createScreen,
      'my-arts': myArtsScreen
    };
    root.innerHTML = (map[state.screen] || homeScreen)();
  }

  function collectForm(form) {
    const data = {};
    new FormData(form).forEach((v, k) => { data[k] = String(v); });
    return data;
  }

  function validateRequired(tpl, values) {
    for (const f of tpl.fields || []) {
      if (f.required && !String(values[f.key] || '').trim()) {
        return `Preencha o campo: ${f.label.replace(' *', '')}`;
      }
    }
    return '';
  }

  function buildFieldsFromInclude(include) {
    const defs = {
      folderCode: { key: 'folderCode', label: 'Número', format: 'number' },
      patientName: { key: 'patientName', label: 'Nome *', required: true, format: 'name', full: true },
      phone: { key: 'phone', label: 'Telefone', format: 'phone' },
      cpf: { key: 'cpf', label: 'CPF', format: 'cpf' },
      notes: { key: 'notes', label: 'OBS', full: true },
      documentTitle: { key: 'documentTitle', label: 'Título do documento' },
      code: { key: 'code', label: 'Código' },
      dentist: { key: 'dentist', label: 'Dentista' },
      openDate: { key: 'openDate', label: 'Data', type: 'date' }
    };
    const order = ['folderCode', 'patientName', 'phone', 'cpf', 'notes', 'documentTitle', 'code', 'dentist', 'openDate'];
    const out = [];
    order.forEach((k) => { if (include[k]) out.push(defs[k]); });
    if (!out.some((f) => f.key === 'patientName' || f.key === 'documentTitle')) {
      out.unshift(defs.patientName);
    }
    return out;
  }

  function doPrint() {
    const tpl = templateById(state.templateId);
    if (!tpl) return;
    const copies = Math.max(1, Math.min(20, Number(document.getElementById('ds-copies')?.value || state.print.copies || 1)));
    const margin = Math.max(0, Math.min(30, Number(document.getElementById('ds-margin')?.value || state.print.marginMm || 0)));
    state.print.copies = copies;
    state.print.marginMm = margin;
    saveStore({ print: state.print });

    const [w, h] = paperSize(tpl, state.print);
    const root = document.getElementById('doc-studio-print-root') || (() => {
      const el = document.createElement('div');
      el.id = 'doc-studio-print-root';
      document.body.appendChild(el);
      return el;
    })();

    const pages = Array.from({ length: copies }, () =>
      `<div class="ds-print-page" style="width:${w}mm;height:${h}mm;padding:${margin}mm;box-sizing:border-box;overflow:hidden">${renderArtHtml(tpl, state.fields)}</div>`
    ).join('');

    root.hidden = false;
    root.innerHTML = pages;
    root.style.display = 'block';

    const style = document.getElementById('doc-studio-print-style') || Object.assign(document.createElement('style'), { id: 'doc-studio-print-style' });
    style.textContent = `@page{size:${w}mm ${h}mm;margin:0} @media print{html,body{margin:0!important;background:#fff!important}}`;
    document.head.appendChild(style);

    document.body.classList.add('doc-studio-printing');
    const cleanup = () => {
      document.body.classList.remove('doc-studio-printing');
      root.innerHTML = '';
      root.hidden = true;
      root.style.display = 'none';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => {
      window.print();
      setTimeout(cleanup, 1500);
    }, 50);
    toast('Abrindo a impressão… confira o papel no diálogo.');
  }

  function syncFillFromForm(form) {
    if (!form) return;
    const tpl = templateById(state.templateId);
    const values = {};
    new FormData(form).forEach((v, k) => { values[k] = String(v); });
    (tpl?.fields || []).forEach((f) => {
      if (values[f.key] === undefined) return;
      if (f.format === 'phone' || f.key === 'phone') values[f.key] = formatPhoneBr(values[f.key]);
      else if (f.format === 'cpf' || f.key === 'cpf') values[f.key] = formatCpf(values[f.key]);
    });
    state.fields = values;
    const pad = document.getElementById('ds-live-pad');
    if (pad && tpl) pad.innerHTML = sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields), 'ds-live-sheet');
  }

  function onInput(e) {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return;
    if (!el.closest('#ds-fill-form')) return;
    const fmt = el.dataset.format || el.name;
    if (fmt === 'phone' || el.name === 'phone') {
      const next = formatPhoneBr(el.value);
      if (el.value !== next) {
        const pos = el.selectionStart;
        el.value = next;
        try { el.setSelectionRange(next.length, next.length); } catch (_) { /* ignore */ }
        void pos;
      }
    } else if (fmt === 'cpf' || el.name === 'cpf') {
      const next = formatCpf(el.value);
      if (el.value !== next) el.value = next;
    }
    syncFillFromForm(el.closest('#ds-fill-form'));
  }

  function onClick(e) {
    const btn = e.target.closest('[data-ds]');
    if (!btn) return;
    const action = btn.dataset.ds;

    if (action === 'goto') {
      state.screen = btn.dataset.screen || 'home';
      if (state.screen === 'create') state.draftCustom = null;
      render();
      return;
    }
    if (action === 'start') {
      state.kind = btn.dataset.kind || 'cover';
      state.templateId = '';
      state.fields = {};
      state.screen = 'pick';
      render();
      return;
    }
    if (action === 'pick') {
      const tpl = templateById(btn.dataset.id);
      if (!tpl) return;
      state.templateId = tpl.id;
      state.kind = tpl.kind;
      state.fields = {};
      if (tpl.paper && tpl.paper !== 'custom') state.print.paper = tpl.paper;
      if (tpl.widthMm) state.print.customW = tpl.widthMm;
      if (tpl.heightMm) state.print.customH = tpl.heightMm;
      (tpl.fields || []).forEach((f) => {
        if (f.type === 'date') state.fields[f.key] = todayIso();
      });
      state.screen = 'fill';
      render();
      return;
    }
    if (action === 'set-paper') {
      state.print.paper = btn.dataset.paper || 'A4';
      render();
      return;
    }
    if (action === 'print') {
      doPrint();
      return;
    }
    if (action === 'use-custom') {
      const tpl = templateById(btn.dataset.id);
      if (!tpl) return;
      state.kind = tpl.kind;
      state.templateId = tpl.id;
      state.fields = {};
      state.screen = 'fill';
      render();
      return;
    }
    if (action === 'delete-custom') {
      const id = btn.dataset.id;
      if (!id || !confirm('Apagar esta arte salva?')) return;
      const customs = loadStore().customs.filter((c) => c.id !== id);
      saveStore({ customs });
      toast('Arte removida.');
      render();
    }
  }

  function onSubmit(e) {
    const form = e.target;
    if (!(form instanceof HTMLFormElement)) return;

    if (form.id === 'ds-fill-form') {
      e.preventDefault();
      const tpl = templateById(state.templateId);
      if (!tpl) return;
      syncFillFromForm(form);
      const values = { ...state.fields };
      (tpl.fields || []).forEach((f) => {
        if (f.format === 'name' || f.key === 'patientName') values[f.key] = formatNameUpper(values[f.key]);
      });
      const err = validateRequired(tpl, values);
      if (err) { toast(err); return; }
      state.fields = values;
      state.screen = 'preview';
      render();
      return;
    }

    if (form.id === 'ds-settings-form') {
      e.preventDefault();
      const data = collectForm(form);
      const next = {
        ...state.print,
        customW: Number(data.customW) || 70,
        customH: Number(data.customH) || 30,
        copies: Math.max(1, Math.min(20, Number(data.copies) || 1)),
        marginMm: Math.max(0, Math.min(30, Number(data.marginMm) || 0)),
        printerHint: data.printerHint === 'thermal' ? 'thermal' : 'laser',
        showClinic: data.showClinic !== '0',
        paper: state.print.paper || 'A4'
      };
      saveStore({ print: next, orgName: data.orgName || '' });
      toast('Configurações salvas neste computador.');
      state.screen = 'home';
      render();
      return;
    }

    if (form.id === 'ds-create-form') {
      e.preventDefault();
      const data = collectForm(form);
      const include = {};
      ['folderCode', 'patientName', 'phone', 'cpf', 'notes', 'documentTitle', 'code', 'dentist', 'openDate'].forEach((k) => {
        include[k] = !!form.querySelector(`[name="inc_${k}"]`)?.checked;
      });
      const layout = ['form-card', 'form-lines', 'form-badge', 'standard', 'compact', 'spine'].includes(data.layout)
        ? data.layout
        : 'form-card';
      const name = String(data.name || '').trim();
      if (!name) { toast('Dê um nome para a arte.'); return; }
      const kind = data.kind === 'label' ? 'label' : 'cover';
      const paper = PAPER_OPTIONS.some((p) => p.id === data.paper) ? data.paper : 'A4';
      const art = {
        id: 'custom-' + Date.now().toString(36),
        kind,
        name,
        blurb: String(data.blurb || '').trim() || 'Arte personalizada da clínica',
        paper: kind === 'label' ? 'custom' : paper,
        theme: ['teal', 'navy', 'simple'].includes(data.theme) ? data.theme : 'teal',
        layout,
        widthMm: Number(data.widthMm) || (kind === 'label' ? 100 : 70),
        heightMm: Number(data.heightMm) || (kind === 'label' ? 55 : 30),
        fields: buildFieldsFromInclude(include),
        custom: true,
        createdAt: new Date().toISOString()
      };
      const customs = [...loadStore().customs, art];
      saveStore({ customs });
      toast('Arte salva. Já pode preencher e imprimir.');
      state.kind = art.kind;
      state.templateId = art.id;
      state.fields = {};
      (art.fields || []).forEach((f) => {
        if (f.type === 'date') state.fields[f.key] = todayIso();
      });
      state.screen = 'fill';
      render();
    }
  }

  function boot() {
    const store = loadStore();
    state.print = { ...DEFAULT_PRINT, ...store.print };
    state.screen = 'home';
    const root = document.getElementById('doc-studio-root');
    if (!root) return;
    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('input', onInput);
    render();
  }

  global.EtiquetaStudio = { render, state, allTemplates };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
