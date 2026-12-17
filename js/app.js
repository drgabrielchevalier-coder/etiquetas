'use strict';
/**
 * Studio Capas & Etiquetas — app independente.
 * Fluxo didático (passo a passo), layouts prontos + artes personalizadas,
 * configuração de papel/impressão. Pensado para operação simples no PC.
 */
(function (global) {
  const MM = {
    A4: [210, 297],
    'A4 paisagem': [297, 210],
    A5: [148.5, 210],
    'A5 paisagem': [210, 148.5],
    Carta: [215.9, 279.4],
    'Carta paisagem': [279.4, 215.9],
    'Ofício 2': [216, 330]
  };
  const PAPER_OPTIONS = [
    { id: 'A4', label: 'A4', hint: '210 × 297 mm' },
    { id: 'Ofício 2', label: 'Ofício 2', hint: '216 × 330 mm' },
    { id: 'A4 paisagem', label: 'A4 deitado', hint: '297 × 210 mm' },
    { id: 'A5', label: 'A5', hint: '148 × 210 mm' },
    { id: 'A5 paisagem', label: 'A5 deitado', hint: '210 × 148 mm' },
    { id: 'Carta', label: 'Carta', hint: '216 × 279 mm' },
    { id: 'custom', label: 'Personalizado', hint: 'Informe L × A' }
  ];
  const AGENDA_PAPER_OPTIONS = [
    { id: 'A4', label: 'A4', hint: '210 × 297 mm — folha comum' },
    { id: 'Ofício 2', label: 'Ofício 2', hint: '216 × 330 mm — folha alongada' }
  ];
  const AGENDA_MAX_DAYS = 31;

  const BRAND = {
    doctor: 'Dr. Allan Roter',
    tagline: 'ODONTOLOGIA ESTÉTICA E FUNCIONAL',
    monogram: 'AR',
    logoSrc: 'build/logo-ar.png'
  };
  const QUEUE_KEY = 'etiquetaStudio.queue.v1';

  /** Empacota 2 fichas por folha A4 paisagem (uma sob a outra). */
  const PACK_A4_LAND_2 = 'a4-land-2';
  const A4_LAND = MM['A4 paisagem'];

  const DEFAULT_SIZE_MAP = {
    'ficha-ortodontia': { widthMm: 260, heightMm: 90, marginMm: 5, pack: PACK_A4_LAND_2 },
    'ficha-clinico': { widthMm: 120, heightMm: 70, marginMm: 5, pack: 'none' }
  };

  function defaultPreset() {
    return {
      id: 'allan-roter',
      name: 'Allan Roter',
      orgName: BRAND.doctor,
      brandDoctor: BRAND.doctor,
      brandTagline: BRAND.tagline,
      sizes: { ...DEFAULT_SIZE_MAP },
      print: {
        paper: 'A4',
        copies: 1,
        marginMm: 5,
        customW: 70,
        customH: 30,
        showClinic: true,
        printerHint: 'laser'
      }
    };
  }

  const ENVELOPE_FIELDS = [
    { key: 'folderCode', label: 'Número', placeholder: 'Ex.: 142', format: 'number' },
    { key: 'patientName', label: 'Nome *', required: true, placeholder: 'Ex.: Nome do paciente', format: 'name', full: true },
    { key: 'phone', label: 'Telefone', placeholder: '(00) 00000-0000', format: 'phone' },
    { key: 'cpf', label: 'CPF', placeholder: '000.000.000-00', format: 'cpf' },
    { key: 'notes', label: 'OBS', full: true, placeholder: 'Observação (opcional)', format: 'text' }
  ];

  const FICHA_FIELDS = [
    { key: 'folderCode', label: 'Número', placeholder: 'Ex.: 142', format: 'number' },
    { key: 'patientName', label: 'Nome *', required: true, placeholder: 'Ex.: Nome do paciente', format: 'name', full: true },
    { key: 'phone', label: 'Telefone', placeholder: '(00) 00000-0000', format: 'phone' },
    { key: 'cpf', label: 'CPF', placeholder: '000.000.000-00', format: 'cpf' },
    { key: 'notes', label: 'OBS', full: true, placeholder: 'Observação (opcional)', format: 'text' }
  ];

  const AGENDA_FIELDS_BASE = [
    { key: 'dateFrom', label: 'De (data inicial) *', type: 'date', required: true },
    { key: 'dateTo', label: 'Até (data final) *', type: 'date', required: true },
    {
      key: 'serviceDays',
      label: 'Dias de atendimento *',
      type: 'weekdays',
      required: true,
      full: true
    },
    {
      key: 'period',
      label: 'Período *',
      type: 'select',
      required: true,
      full: true,
      options: [
        { value: 'manha', label: 'Só manhã' },
        { value: 'tarde', label: 'Só tarde' },
        { value: 'ambos', label: 'Manhã e tarde (2 folhas por dia)' }
      ]
    },
    {
      key: 'agendaPaper',
      label: 'Tamanho do papel *',
      type: 'select',
      required: true,
      full: true,
      options: AGENDA_PAPER_OPTIONS.map((p) => ({ value: p.id, label: `${p.label} — ${p.hint}` }))
    },
    { key: 'dentist', label: 'Dentista responsável', placeholder: 'Ex.: Nome do dentista', full: true }
  ];

  /** CLÍNICO / CIRURGIA: pacientes por horário + início (ORTO é fixa). */
  const AGENDA_FIELDS_CLINICO = [
    ...AGENDA_FIELDS_BASE.slice(0, 4),
    {
      key: 'patientsPerSlot',
      label: 'Pacientes por horário *',
      type: 'select',
      required: true,
      full: true,
      options: [
        { value: '1', label: '1 paciente por horário (ex.: 09:00, 09:30, 10:00…)' },
        { value: '2', label: '2 pacientes por horário (duas linhas em cada horário)' }
      ]
    },
    {
      key: 'startTimeManha',
      label: 'Início do atendimento — manhã *',
      type: 'time',
      required: true,
      hint: 'Gera horários de 30 em 30 min até 13:00'
    },
    {
      key: 'startTimeTarde',
      label: 'Início do atendimento — tarde *',
      type: 'time',
      required: true,
      hint: 'Gera horários de 30 em 30 min até 18:00'
    },
    ...AGENDA_FIELDS_BASE.slice(4)
  ];

  const AGENDA_FIELDS_ORTO = AGENDA_FIELDS_BASE.map((f) => {
    if (f.key !== 'period') return f;
    return {
      ...f,
      options: [
        { value: 'manha', label: 'Só manhã (08:00–14:20 · 10 min · fixo)' },
        { value: 'tarde', label: 'Só tarde (14:30–18:50 · 10 min · fixo)' },
        { value: 'ambos', label: 'Manhã e tarde (2 folhas · 10 min · fixo)' }
      ]
    };
  });

  function coverFields(defaultTitle, defaultYear) {
    return [
      { key: 'coverTitle', label: 'Nome da capa *', required: true, placeholder: defaultTitle, full: true },
      { key: 'dentist', label: 'Dentista responsável', placeholder: 'Nome para a linha da capa', full: true },
      { key: 'year', label: 'Ano', placeholder: defaultYear || '2027', format: 'number' }
    ];
  }

  const BUILTIN = [
    {
      id: 'ficha-clinico',
      kind: 'ficha',
      name: 'Ficha de paciente — Clínico',
      blurb: 'Modelo Allan Roter: número, nome, telefone, CPF e OBS, com selo CLÍNICO.',
      paper: 'custom',
      widthMm: 120,
      heightMm: 70,
      layout: 'ar-ficha',
      category: 'CLÍNICO',
      featured: true,
      fields: FICHA_FIELDS
    },
    {
      id: 'ficha-ortodontia',
      kind: 'ficha',
      name: 'Ficha de paciente — Ortodontia',
      blurb: '26 × 9 cm — até 2 por folha A4 deitada (paisagem).',
      paper: 'custom',
      widthMm: 260,
      heightMm: 90,
      pack: PACK_A4_LAND_2,
      layout: 'ar-ficha',
      category: 'ORTODONTIA',
      featured: true,
      fields: FICHA_FIELDS
    },
    {
      id: 'agenda-clinico',
      kind: 'agenda',
      name: 'Agenda diária — CLÍNICO',
      blurb: '30 em 30 min — escolha 1 ou 2 pacientes por horário e o início do atendimento.',
      paper: 'A4',
      layout: 'ar-agenda',
      category: 'CLÍNICO',
      featured: true,
      fields: AGENDA_FIELDS_CLINICO
    },
    {
      id: 'agenda-orto',
      kind: 'agenda',
      name: 'Agenda diária — ORTODONTIA',
      blurb: 'Grade fixa: horários de 10 em 10 min (SEG–SÁB). Não altera intervalo nem pacientes/horário.',
      paper: 'A4',
      layout: 'ar-agenda',
      category: 'ORTODONTIA',
      schedule: 'orto',
      featured: true,
      fields: AGENDA_FIELDS_ORTO
    },
    {
      id: 'agenda-cirurgia',
      kind: 'agenda',
      name: 'Agenda diária — CIRURGIA',
      blurb: '30 em 30 min — escolha 1 ou 2 pacientes por horário e o início do atendimento.',
      paper: 'A4',
      layout: 'ar-agenda',
      category: 'CIRURGIA',
      fields: AGENDA_FIELDS_CLINICO
    },
    {
      id: 'cover-ficha-clinico',
      kind: 'cover',
      name: 'Capa — Ficha Clínica',
      blurb: 'Capa creme e dourada com linha para dentista responsável.',
      paper: 'A4',
      layout: 'ar-cover',
      coverTitleDefault: 'FICHA CLÍNICA',
      featured: true,
      fields: coverFields('FICHA CLÍNICA', '2027')
    },
    {
      id: 'cover-ficha-orto',
      kind: 'cover',
      name: 'Capa — Ficha Ortodontia',
      blurb: 'Capa elegante para pastas de ortodontia.',
      paper: 'A4',
      layout: 'ar-cover',
      coverTitleDefault: 'FICHA ORTODONTIA',
      fields: coverFields('FICHA ORTODONTIA', '2027')
    },
    {
      id: 'cover-agenda-clinico',
      kind: 'cover',
      name: 'Capa — Agenda Clínica',
      blurb: 'Capa da agenda clínica (nome e ano editáveis).',
      paper: 'A4',
      layout: 'ar-cover',
      coverTitleDefault: 'AGENDA CLÍNICA',
      fields: coverFields('AGENDA CLÍNICA', '2027')
    },
    {
      id: 'cover-agenda-orto',
      kind: 'cover',
      name: 'Capa — Agenda Orto',
      blurb: 'Capa da agenda de ortodontia.',
      paper: 'A4',
      layout: 'ar-cover',
      coverTitleDefault: 'AGENDA ORTO',
      fields: coverFields('AGENDA ORTO', '2027')
    },
    {
      id: 'cover-agenda-cirurgia',
      kind: 'cover',
      name: 'Capa — Agenda Cirurgia',
      blurb: 'Capa da agenda de cirurgia.',
      paper: 'A4',
      layout: 'ar-cover',
      coverTitleDefault: 'AGENDA CIRURGIA',
      fields: coverFields('AGENDA CIRURGIA', '2027')
    },
    {
      id: 'label-envelope',
      kind: 'label',
      name: 'Etiqueta de envelope',
      blurb: 'Layout Allan Roter com ângulo da marca — número, nome, telefone, CPF e OBS.',
      paper: 'custom',
      widthMm: 120,
      heightMm: 70,
      layout: 'ar-ficha',
      category: 'ENVELOPE',
      featured: true,
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'label-envelope-classic',
      kind: 'label',
      name: 'Etiqueta envelope (compacta)',
      blurb: 'Mesmo layout com ângulo, em formato um pouco menor.',
      paper: 'custom',
      widthMm: 100,
      heightMm: 60,
      layout: 'ar-ficha',
      category: 'ENVELOPE',
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'label-envelope-badge',
      kind: 'label',
      name: 'Etiqueta envelope (pasta)',
      blurb: 'Layout padrão com ângulo — ideal para pasta/envelope.',
      paper: 'custom',
      widthMm: 120,
      heightMm: 70,
      layout: 'ar-ficha',
      category: 'PASTA',
      fields: ENVELOPE_FIELDS
    },
    {
      id: 'cover-envelope-id',
      kind: 'cover',
      name: 'Capa de envelope identificado',
      blurb: 'Mesmos dados da etiqueta, em folha A5 com marca Allan Roter.',
      paper: 'A5',
      layout: 'ar-ficha',
      category: 'ENVELOPE',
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
      blurb: 'Layout Allan Roter curto — cola na capa da pasta.',
      paper: 'custom',
      widthMm: 90,
      heightMm: 40,
      layout: 'ar-label-short',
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
      blurb: 'Lombada vertical com ângulo e marca Allan Roter.',
      paper: 'custom',
      widthMm: 25,
      heightMm: 100,
      layout: 'ar-spine',
      fields: [
        { key: 'patientName', label: 'Nome *', required: true, format: 'name' },
        { key: 'folderCode', label: 'Número' }
      ]
    },
    {
      id: 'label-thermal',
      kind: 'label',
      name: 'Etiqueta térmica',
      blurb: 'Bobina 80 × 50 mm no visual da marca.',
      paper: 'custom',
      widthMm: 80,
      heightMm: 50,
      layout: 'ar-label-short',
      fields: [
        { key: 'patientName', label: 'Nome *', required: true, format: 'name' },
        { key: 'code', label: 'Código' },
        { key: 'workType', label: 'Trabalho' },
        { key: 'dueDate', label: 'Prazo', type: 'date' }
      ]
    },

    /* ——— Documentos clínicos (placeholders até upload dos modelos finais) ——— */
    ...([
      ['doc-tcle', 'Termo de consentimento livre e esclarecido', 'Consentimento geral para procedimentos.', 'Declaro ter sido informado(a) sobre o diagnóstico, as alternativas, os riscos e os benefícios do tratamento proposto, podendo esclarecer dúvidas a qualquer momento.'],
      ['doc-tcle-orto', 'Termo — Ortodontia', 'Consentimento específico para tratamento ortodôntico.', 'Declaro estar ciente da duração estimada, da necessidade de cooperação, dos riscos (reabsorção, recidiva, desconforto) e do uso de contenção após a remoção do aparelho.'],
      ['doc-tcle-cirurgia', 'Termo — Cirurgia', 'Consentimento para procedimento cirúrgico.', 'Declaro estar ciente dos riscos cirúrgicos (sangramento, infecção, edema, parestesia), dos cuidados pós-operatórios e da necessidade de retorno.'],
      ['doc-tcle-estetica', 'Termo — Estética', 'Consentimento para procedimentos estéticos.', 'Declaro ter sido informado(a) sobre expectativas estéticas, limitações do resultado, possíveis retoques e cuidados de manutenção.'],
      ['doc-anamnese', 'Anamnese / ficha de saúde', 'Questionário de saúde do paciente.', 'Responda com sinceridade. Informe alergias, medicamentos em uso, doenças sistêmicas e histórico odontológico relevante.'],
      ['doc-solicitacao-exame', 'Solicitação de exame', 'Pedido de exame radiográfico ou laboratorial.', 'Solicito a realização do(s) exame(s) abaixo para avaliação diagnóstica e planejamento do tratamento.'],
      ['doc-encaminhamento', 'Encaminhamento', 'Encaminhamento a especialista ou serviço.', 'Encaminho o(a) paciente para avaliação/acompanhamento conforme indicação clínica abaixo.'],
      ['doc-atestado', 'Atestado odontológico', 'Atestado de atendimento ou afastamento.', 'Atesto, para os devidos fins, que o(a) paciente esteve sob cuidados odontológicos nesta data.'],
      ['doc-declaracao', 'Declaração de comparecimento', 'Comprovante de presença na clínica.', 'Declaro que o(a) paciente compareceu a esta clínica odontológica no horário e data indicados.'],
      ['doc-receita-simples', 'Receituário simples', 'Prescrição medicamentosa comum.', 'Uso contínuo conforme posologia. Em caso de reação adversa, interrompa e entre em contato com a clínica.'],
      ['doc-receita-controlado', 'Receituário controlado', 'Prescrição de medicamento controlado (modelo clínico).', 'Receituário destinado a medicamento sujeito a controle especial. Preencha conforme normas vigentes e retenha a via exigida.'],
      ['doc-pos-op', 'Orientações pós-operatórias', 'Cuidados após cirurgia ou procedimento.', 'Repouso relativo, compressas frias nas primeiras horas, dieta pastosa/fria, higiene suave e uso da medicação prescrita. Retorne se houver sangramento intenso, febre ou dor intensa.'],
      ['doc-higiene', 'Orientações de higiene', 'Higiene bucal e cuidados diários.', 'Escove após as refeições com escova macia, use fio dental diariamente e siga as orientações específicas do seu tratamento.'],
      ['doc-contencao-orto', 'Aviso de contenção — Ortodontia', 'Orientação sobre contenção ortodôntica.', 'A contenção é obrigatória para manter o resultado. Uso conforme prescrito. Perda ou quebra deve ser comunicada imediatamente.'],
      ['doc-plano-tratamento', 'Plano de tratamento', 'Resumo do plano proposto ao paciente.', 'Este documento resume etapas, prazos estimados e procedimentos planejados. Valores constam em orçamento à parte, quando aplicável.'],
      ['doc-orcamento', 'Folha de orçamento', 'Orçamento detalhado do tratamento.', 'Valores sujeitos a alteração após reavaliação clínica. Validade conforme indicado abaixo.'],
      ['doc-limpeza', 'Controle de limpeza e esterilização', 'Registro de limpeza / esterilização.', 'Registro de ciclo de limpeza, desinfecção e/ou esterilização de instrumentais e áreas, com responsável e horário.'],
      ['doc-checklist', 'Checklist clínico', 'Checklist de box / sala / procedimento.', 'Conferir itens antes e após o atendimento. Marque o que foi realizado e assine.'],
      ['doc-comprovante', 'Comprovante de pagamento', 'Recibo de valores recebidos.', 'Recebemos do(a) paciente o valor abaixo referente aos serviços odontológicos descritos.']
    ].map(([id, name, blurb, intro], i) => {
      const commonHead = [
        { key: 'docDate', label: 'Data *', type: 'date', required: true }
      ];
      let fields;
      if (id === 'doc-limpeza') {
        fields = [
          ...commonHead,
          { key: 'cycleType', label: 'Tipo de ciclo *', required: true, full: true, placeholder: 'Ex.: Autoclave · desinfecção de superfície · limpeza de box' },
          { key: 'areaOrLoad', label: 'Área / carga', full: true, placeholder: 'Ex.: Box 2 · instrumental cirúrgico · sala de esterilização' },
          { key: 'startTime', label: 'Horário início', type: 'time' },
          { key: 'endTime', label: 'Horário fim', type: 'time' },
          { key: 'responsible', label: 'Responsável *', required: true, full: true, placeholder: 'Nome de quem executou / conferiu' },
          { key: 'equipment', label: 'Equipamento / lote', full: true, placeholder: 'Ex.: Autoclave 01 · lote / ciclo nº' },
          { key: 'body', label: 'Observações', type: 'textarea', full: true, placeholder: 'Anotações do ciclo (opcional)' }
        ];
      } else if (id === 'doc-checklist') {
        fields = [
          ...commonHead,
          { key: 'roomOrBox', label: 'Box / sala *', required: true, full: true, placeholder: 'Ex.: Box 1 · sala cirúrgica' },
          { key: 'dentist', label: 'Profissional', full: true, placeholder: 'Ex.: Dr. Allan Roter' },
          { key: 'patientName', label: 'Paciente (se aplicável)', format: 'name', full: true },
          { key: 'checkBefore', label: 'Itens — antes do atendimento', type: 'textarea', full: true, required: true, placeholder: 'Ex.: barreira / sugador / kit / RX / consentimento…' },
          { key: 'checkAfter', label: 'Itens — após o atendimento', type: 'textarea', full: true, required: true, placeholder: 'Ex.: descarte / limpeza / reposição / anotações…' },
          { key: 'body', label: 'Pendências / notas', type: 'textarea', full: true, placeholder: 'Opcional' }
        ];
      } else {
        fields = [
          { key: 'patientName', label: 'Paciente *', required: true, format: 'name', full: true },
          { key: 'cpf', label: 'CPF', format: 'cpf' },
          { key: 'dentist', label: 'Dentista responsável', full: true, placeholder: 'Ex.: Dr. Allan Roter' },
          ...commonHead,
          { key: 'procedure', label: 'Procedimento / assunto', full: true, placeholder: 'Ex.: Extração, aparelho, clareamento…' },
          { key: 'amount', label: 'Valor (R$) — se aplicável', placeholder: 'Ex.: 350,00' },
          { key: 'body', label: 'Texto complementar', type: 'textarea', full: true, placeholder: 'Complemente o modelo padrão (opcional)' }
        ];
      }
      return {
        id,
        kind: 'doc',
        name,
        blurb,
        paper: 'A4',
        layout: 'ar-doc',
        featured: i < 6,
        docIntro: intro,
        docVariant: id === 'doc-limpeza' ? 'limpeza' : (id === 'doc-checklist' ? 'checklist' : 'standard'),
        fields
      };
    }))
  ];

  const DEFAULT_PRINT = {
    paper: 'A4',
    orientation: 'portrait',
    copies: 1,
    marginMm: 5,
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
    activePresetId: 'allan-roter',
    editingCustomId: '',
    draftCustom: null,
    toastTimer: 0
  };

  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STORAGE_KEY = 'etiquetaStudio.v1';

  function normalizePreset(raw) {
    const base = defaultPreset();
    const p = raw && typeof raw === 'object' ? raw : {};
    const sizes = { ...base.sizes, ...(p.sizes && typeof p.sizes === 'object' ? p.sizes : {}) };
    Object.keys(sizes).forEach((k) => {
      const s = sizes[k] || {};
      sizes[k] = {
        widthMm: Math.max(15, Number(s.widthMm) || base.sizes[k]?.widthMm || 70),
        heightMm: Math.max(10, Number(s.heightMm) || base.sizes[k]?.heightMm || 30),
        marginMm: Math.max(0, Math.min(30, Number(s.marginMm ?? base.sizes[k]?.marginMm ?? 5))),
        pack: s.pack === PACK_A4_LAND_2 ? PACK_A4_LAND_2 : 'none'
      };
    });
    return {
      id: String(p.id || base.id),
      name: String(p.name || base.name).trim() || base.name,
      orgName: String(p.orgName || '').trim(),
      brandDoctor: String(p.brandDoctor || base.brandDoctor).trim() || base.brandDoctor,
      brandTagline: String(p.brandTagline || base.brandTagline).trim() || base.brandTagline,
      sizes,
      print: { ...DEFAULT_PRINT, ...base.print, ...(p.print && typeof p.print === 'object' ? p.print : {}) }
    };
  }

  function loadStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      let presets = Array.isArray(raw.presets) ? raw.presets.map(normalizePreset) : [];
      if (!presets.length) {
        const migrated = defaultPreset();
        migrated.orgName = String(raw.orgName || migrated.orgName).trim();
        migrated.print = { ...DEFAULT_PRINT, ...(raw.print && typeof raw.print === 'object' ? raw.print : {}), ...migrated.print };
        presets = [migrated];
      }
      const activePresetId = String(raw.activePresetId || presets[0].id);
      const active = presets.find((p) => p.id === activePresetId) || presets[0];
      return {
        orgName: String(raw.orgName || active.orgName || '').trim(),
        customs: Array.isArray(raw.customs) ? raw.customs : [],
        print: { ...DEFAULT_PRINT, ...active.print, ...(raw.print && typeof raw.print === 'object' ? raw.print : {}) },
        presets,
        activePresetId: active.id
      };
    } catch (_) {
      const p = defaultPreset();
      return { orgName: p.orgName, customs: [], print: { ...DEFAULT_PRINT, ...p.print }, presets: [p], activePresetId: p.id };
    }
  }

  function saveStore(partial) {
    const cur = loadStore();
    const next = {
      orgName: partial.orgName !== undefined ? String(partial.orgName || '').trim() : cur.orgName,
      customs: partial.customs !== undefined ? partial.customs : cur.customs,
      print: partial.print !== undefined ? { ...DEFAULT_PRINT, ...partial.print } : cur.print,
      presets: partial.presets !== undefined ? partial.presets.map(normalizePreset) : cur.presets,
      activePresetId: partial.activePresetId !== undefined ? String(partial.activePresetId) : cur.activePresetId
    };
    if (!next.presets.some((p) => p.id === next.activePresetId) && next.presets[0]) {
      next.activePresetId = next.presets[0].id;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    state.print = { ...next.print };
    state.activePresetId = next.activePresetId;
    return next;
  }

  function activePreset() {
    const store = loadStore();
    return store.presets.find((p) => p.id === store.activePresetId) || store.presets[0] || defaultPreset();
  }

  function setActivePreset(id) {
    const store = loadStore();
    const preset = store.presets.find((p) => p.id === id);
    if (!preset) return null;
    saveStore({
      activePresetId: preset.id,
      orgName: preset.orgName || store.orgName,
      print: { ...store.print, ...preset.print }
    });
    return preset;
  }

  function brandNow() {
    const p = activePreset();
    return {
      doctor: p.brandDoctor || BRAND.doctor,
      tagline: p.brandTagline || BRAND.tagline,
      monogram: BRAND.monogram,
      logoSrc: BRAND.logoSrc
    };
  }

  const clinicName = () => {
    const store = loadStore();
    const name = String(store.orgName || activePreset().orgName || '').trim();
    return name || brandNow().doctor;
  };

  function sizeForTemplate(tpl) {
    if (!tpl) return { widthMm: 70, heightMm: 30, marginMm: 5, pack: 'none' };
    const preset = activePreset();
    const fromPreset = preset.sizes?.[tpl.id];
    const fallback = DEFAULT_SIZE_MAP[tpl.id] || {};
    return {
      widthMm: Math.max(15, Number(fromPreset?.widthMm ?? tpl.widthMm ?? fallback.widthMm ?? state.print.customW ?? 70)),
      heightMm: Math.max(10, Number(fromPreset?.heightMm ?? tpl.heightMm ?? fallback.heightMm ?? state.print.customH ?? 30)),
      marginMm: Math.max(0, Math.min(30, Number(fromPreset?.marginMm ?? fallback.marginMm ?? state.print.marginMm ?? 5))),
      pack: (fromPreset?.pack || tpl.pack || fallback.pack || 'none') === PACK_A4_LAND_2 ? PACK_A4_LAND_2 : 'none'
    };
  }

  function withEffectiveSize(tpl) {
    if (!tpl) return null;
    const size = sizeForTemplate(tpl);
    return {
      ...tpl,
      widthMm: size.widthMm,
      heightMm: size.heightMm,
      pack: size.pack,
      paper: tpl.kind === 'label' || tpl.kind === 'ficha' ? 'custom' : tpl.paper
    };
  }

  function allTemplates() {
    const customs = loadStore().customs.map((c) => ({ ...c, custom: true }));
    return [...BUILTIN, ...customs].map(withEffectiveSize);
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
    if (key === 'birthDate' || key === 'openDate' || key === 'dueDate' || key === 'docDate') {
      return formatDateBr(raw) || String(raw || '').trim();
    }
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

  function paperSize(tpl, print, values) {
    if (tpl?.kind === 'label' || tpl?.kind === 'ficha' || print.paper === 'custom') {
      const size = sizeForTemplate(tpl);
      const w = Number(size.widthMm || print.customW || 70);
      const h = Number(size.heightMm || print.customH || 30);
      return [Math.max(15, w), Math.max(10, h)];
    }
    if (tpl?.kind === 'agenda') {
      const key = (values && values.agendaPaper) || print.paper || 'A4';
      return MM[key] || MM.A4;
    }
    const key = print.paper || tpl?.paper || 'A4';
    return MM[key] || MM.A4;
  }

  function parseIsoLocal(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function isoFromLocalDate(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function weekdayCodeFromDate(dt) {
    const map = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    return map[dt.getDay()] || '';
  }

  function weekdayLongPt(code) {
    const map = {
      SEG: 'Segunda-feira',
      TER: 'Terça-feira',
      QUA: 'Quarta-feira',
      QUI: 'Quinta-feira',
      SEX: 'Sexta-feira',
      SÁB: 'Sábado',
      DOM: 'Domingo'
    };
    return map[code] || code;
  }

  function parseServiceDays(raw, schedule) {
    const allowed = weekdayOptions(schedule);
    const parts = String(raw || '')
      .split(/[,;\s]+/)
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const picked = parts.filter((d) => allowed.includes(d));
    // unique preserve order of allowed
    return allowed.filter((d) => picked.includes(d));
  }

  function defaultServiceDays(schedule) {
    return weekdayOptions(schedule).join(',');
  }

  function expandDateRange(fromIso, toIso, opts = {}) {
    const from = parseIsoLocal(fromIso);
    const to = parseIsoLocal(toIso);
    if (!from || !to) return { days: [], error: 'Informe as datas inicial e final.', skipped: 0 };
    if (to < from) return { days: [], error: 'A data final precisa ser igual ou depois da inicial.', skipped: 0 };
    const allow = Array.isArray(opts.allowedWeekdays) && opts.allowedWeekdays.length
      ? new Set(opts.allowedWeekdays)
      : null;
    if (allow && allow.size === 0) {
      return { days: [], error: 'Marque pelo menos um dia de atendimento.', skipped: 0 };
    }
    const days = [];
    let skipped = 0;
    const cur = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    while (cur <= to) {
      const weekday = weekdayCodeFromDate(cur);
      if (allow && !allow.has(weekday)) {
        skipped += 1;
        cur.setDate(cur.getDate() + 1);
        continue;
      }
      const iso = isoFromLocalDate(cur);
      days.push({ iso, weekday, label: `${formatDateBr(iso)} · ${weekdayLongPt(weekday)}` });
      if (days.length > AGENDA_MAX_DAYS) {
        return { days: [], error: `O intervalo pode ter no máximo ${AGENDA_MAX_DAYS} dias de atendimento na agenda.`, skipped };
      }
      cur.setDate(cur.getDate() + 1);
    }
    if (!days.length) {
      return {
        days: [],
        error: 'Nenhum dia de atendimento cai nesse intervalo. Ajuste as datas ou os dias marcados.',
        skipped
      };
    }
    return { days, error: '', skipped };
  }

  function agendaPeriods(period) {
    if (period === 'tarde') return ['tarde'];
    if (period === 'ambos') return ['manha', 'tarde'];
    return ['manha'];
  }

  function periodSheetLabel(period, schedule, values) {
    if (schedule === 'orto') {
      return period === 'tarde' ? 'Tarde (14:30–18:50)' : 'Manhã (08:00–14:20)';
    }
    const slots = agendaSlots(period, schedule, values || {});
    if (!slots.length) return period === 'tarde' ? 'Tarde' : 'Manhã';
    return period === 'tarde'
      ? `Tarde (${slots[0]}–${slots[slots.length - 1]})`
      : `Manhã (${slots[0]}–${slots[slots.length - 1]})`;
  }

  function buildAgendaPageSpecs(values, tpl) {
    const schedule = tpl?.schedule || 'clinico';
    const serviceDays = parseServiceDays(values.serviceDays, schedule);
    if (!serviceDays.length) {
      return { pages: [], error: 'Marque pelo menos um dia de atendimento.', skipped: 0, schedule, serviceDays: [] };
    }
    const range = expandDateRange(values.dateFrom, values.dateTo, { allowedWeekdays: serviceDays });
    if (range.error) return { pages: [], error: range.error, skipped: range.skipped || 0, schedule, serviceDays };
    const periods = agendaPeriods(values.period);
    const pages = [];
    range.days.forEach((day) => {
      periods.forEach((period) => {
        pages.push({
          iso: day.iso,
          weekday: day.weekday,
          period,
          dentist: values.dentist || '',
          agendaPaper: values.agendaPaper || 'A4',
          schedule,
          label: `${day.label} · ${periodSheetLabel(period, schedule, values)}`
        });
      });
    });
    return {
      pages,
      error: '',
      dayCount: range.days.length,
      skipped: range.skipped || 0,
      schedule,
      serviceDays
    };
  }

  function agendaValuesForPage(base, page) {
    return {
      ...base,
      agendaDate: page.iso,
      weekday: page.weekday,
      period: page.period,
      dentist: page.dentist,
      agendaPaper: page.agendaPaper
    };
  }

  function brandMarkSvg(cls) {
    return `<svg class="${cls || 'ar-mark'}" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
      <text x="32" y="34" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="28" font-weight="700" fill="currentColor">AR</text>
    </svg>`;
  }

  function brandLogoHtml(size) {
    const b = brandNow();
    return `<div class="ar-logo ${size || ''}"><img src="${esc(b.logoSrc)}" alt="${esc(b.doctor)} — ${esc(b.tagline)}"></div>`;
  }

  const LEGEND_COLORS = {
    green: '#2e9b57',
    red: '#d64545',
    blue: '#3b7ddd',
    orange: '#e0892c'
  };

  function legendSwatch(color, glyph) {
    const fill = LEGEND_COLORS[color] || '#666';
    const g = esc(glyph);
    // SVG fill survives print better than CSS background alone
    return `<svg class="ar-swatch ar-swatch--${esc(color)}" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <rect width="12" height="12" rx="2" fill="${fill}"/>
      <text x="6" y="9" text-anchor="middle" font-size="8" font-weight="800" font-family="Arial,sans-serif" fill="#fff">${g}</text>
    </svg>`;
  }

  function loadQueue() {
    try {
      const raw = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  }

  function saveQueue(items) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(Array.isArray(items) ? items : []));
  }

  function queueTotals(items) {
    const list = items || loadQueue();
    const jobs = list.length;
    const sheets = estimateQueueSheets(list);
    return { jobs, sheets };
  }

  function jobSummaryLabel(job) {
    const bits = [job.templateName || 'Arte'];
    if (job.fields?.dentist) bits.push(job.fields.dentist);
    if (job.fields?.patientName) bits.push(job.fields.patientName);
    if (job.fields?.dateFrom && job.fields?.dateTo) {
      bits.push(`${formatDateBr(job.fields.dateFrom)}–${formatDateBr(job.fields.dateTo)}`);
    } else if (job.fields?.coverTitle) {
      bits.push(job.fields.coverTitle);
    }
    return bits.filter(Boolean).join(' · ');
  }

  function countSheetsForCurrent(tpl, fields, copies) {
    const c = Math.max(1, Number(copies) || 1);
    if (tpl.layout === 'ar-agenda') {
      const spec = buildAgendaPageSpecs(fields, tpl);
      if (spec.error || !spec.pages.length) return { sheetCount: 0, error: spec.error || 'Informe o intervalo de datas.' };
      return { sheetCount: spec.pages.length * c, error: '', pageSpecs: spec.pages };
    }
    return { sheetCount: c, error: '' };
  }

  function tplSnapshot(tpl) {
    const eff = withEffectiveSize(tpl) || tpl;
    return {
      id: eff.id,
      kind: eff.kind,
      name: eff.name,
      layout: eff.layout,
      schedule: eff.schedule || null,
      category: eff.category || null,
      coverTitleDefault: eff.coverTitleDefault || null,
      paper: eff.paper,
      widthMm: eff.widthMm,
      heightMm: eff.heightMm,
      pack: eff.pack || 'none',
      theme: eff.theme || null,
      fields: eff.fields || []
    };
  }

  function resolveJobTemplate(job) {
    const live = templateById(job.templateId);
    if (live) return live;
    return job.tpl ? withEffectiveSize(job.tpl) : null;
  }

  function canPackFicha(tpl) {
    if (!tpl) return false;
    if (tpl.kind !== 'ficha' && tpl.kind !== 'label') return false;
    return sizeForTemplate(tpl).pack === PACK_A4_LAND_2;
  }

  function packSlotHtml(tpl, fields, artW, artH) {
    return `<div class="ds-pack-slot" style="width:${artW}mm;height:${artH}mm">${renderArtHtml(tpl, fields)}</div>`;
  }

  function buildPackedSheetHtml(slots, sheetMargin) {
    const [sw, sh] = A4_LAND;
    const pad = Math.max(0, Number(sheetMargin) || 0);
    const bodies = slots.map((s) => s || '<div class="ds-pack-slot is-empty" aria-hidden="true"></div>').join('');
    return `<div class="ds-print-page ds-pack-sheet" style="width:${sw}mm;height:${sh}mm;padding:${pad}mm;box-sizing:border-box">${bodies}</div>`;
  }

  function expandJobInstances(job) {
    const tpl = resolveJobTemplate(job);
    if (!tpl) return [];
    const fields = job.fields || {};
    const copies = Math.max(1, Number(job.copies) || 1);
    const instances = [];
    if (tpl.layout === 'ar-agenda') {
      const spec = buildAgendaPageSpecs(fields, tpl);
      if (spec.error || !spec.pages.length) return [{ error: spec.error || 'Agenda sem páginas.' }];
      for (let c = 0; c < copies; c += 1) {
        spec.pages.forEach((page) => {
          instances.push({
            tpl,
            fields: agendaValuesForPage(fields, page),
            packable: false
          });
        });
      }
      return instances;
    }
    for (let c = 0; c < copies; c += 1) {
      instances.push({ tpl, fields, packable: canPackFicha(tpl) });
    }
    return instances;
  }

  function buildPrintBundle(jobs, marginOverride) {
    const list = jobs || [];
    if (!list.length) return { html: '', error: 'Nada para imprimir.', w: 210, h: 297, sheetCount: 0 };
    const defaultMargin = Math.max(0, Math.min(30, Number(marginOverride ?? state.print.marginMm ?? 0)));
    let html = '';
    let sheetCount = 0;
    let pageW = 210;
    let pageH = 297;
    let packBuf = [];

    const flushPack = () => {
      if (!packBuf.length) return;
      const first = packBuf[0];
      const size = sizeForTemplate(first.tpl);
      const artW = size.widthMm;
      const artH = size.heightMm;
      const sheetMargin = size.marginMm ?? defaultMargin;
      while (packBuf.length) {
        const a = packBuf.shift();
        const b = packBuf.length ? packBuf.shift() : null;
        const slots = [
          packSlotHtml(a.tpl, a.fields, artW, artH),
          b ? packSlotHtml(b.tpl, b.fields, artW, artH) : null
        ];
        html += buildPackedSheetHtml(slots, sheetMargin);
        sheetCount += 1;
        pageW = A4_LAND[0];
        pageH = A4_LAND[1];
      }
    };

    for (const job of list) {
      const instances = expandJobInstances(job);
      if (instances[0]?.error) return { html: '', error: instances[0].error, w: pageW, h: pageH, sheetCount: 0 };
      for (const inst of instances) {
        if (inst.packable) {
          packBuf.push(inst);
        } else {
          flushPack();
          const [w, h] = paperSize(inst.tpl, { ...state.print, paper: inst.fields.agendaPaper || inst.tpl.paper || state.print.paper }, inst.fields);
          const m = sizeForTemplate(inst.tpl).marginMm ?? defaultMargin;
          html += `<div class="ds-print-page" style="width:${w}mm;height:${h}mm;padding:${m}mm;box-sizing:border-box;overflow:hidden">${renderArtHtml(inst.tpl, inst.fields)}</div>`;
          sheetCount += 1;
          pageW = w;
          pageH = h;
        }
      }
    }
    flushPack();
    return { html, error: '', w: pageW, h: pageH, sheetCount };
  }

  function estimateQueueSheets(jobs) {
    const list = jobs || loadQueue();
    let sheets = 0;
    let packUnits = 0;
    for (const job of list) {
      const tpl = resolveJobTemplate(job);
      const copies = Math.max(1, Number(job.copies) || 1);
      if (!tpl) {
        sheets += (Number(job.sheetCount) || 1) * copies;
        continue;
      }
      if (tpl.layout === 'ar-agenda') {
        sheets += (Number(job.sheetCount) || 1) * copies;
        continue;
      }
      if (canPackFicha(tpl)) packUnits += copies;
      else sheets += copies;
    }
    sheets += Math.ceil(packUnits / 2) || 0;
    return sheets;
  }

  function iconSvg(name) {
    const icons = {
      user: '<path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z"/>',
      phone: '<path d="M6.6 10.2c1.4 2.8 3.6 5 6.4 6.4l2.1-2.1a1 1 0 0 1 1-.24c1.1.36 2.3.56 3.5.56a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1h3.2a1 1 0 0 1 1 1c0 1.2.2 2.4.56 3.5a1 1 0 0 1-.24 1z"/>',
      id: '<path d="M3 6h18v12H3zm2 2v8h14V8zm2 2h4v2H7zm0 3h6v2H7zm8-3h2v5h-2z"/>',
      chat: '<path d="M4 4h16v11H8l-4 4V4zm2 2v8.2L7.2 13H18V6z"/>',
      clock: '<path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 10.4 3.2 1.9-.8 1.3L11 13V6h2z"/>',
      clipboard: '<path d="M9 2h6v2h3v16H6V4h3zm2 0v2h2V2zm-3 4v12h12V6z"/>',
      tooth: '<path d="M12 3c-2.4 0-4 1.8-4 4.2 0 1.4.4 2.6.4 4.2 0 1.5-.7 2.7-1.4 3.8-.6 1-.6 2.1.2 2.8.7.6 1.7.4 2.3-.4.5-.7 1.2-2 2.5-2s2 .13 2.5 2c.6.8 1.6 1 2.3.4.8-.7.8-1.8.2-2.8-.7-1.1-1.4-2.3-1.4-3.8 0-1.6.4-2.8.4-4.2C16 4.8 14.4 3 12 3z"/>'
    };
    return `<svg class="ar-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name] || icons.user}</svg>`;
  }

  function buildTimeSlots(startH, startM, endH, endM, stepMin) {
    const slots = [];
    let m = startH * 60 + startM;
    const end = endH * 60 + endM;
    if (m > end) return slots;
    while (m <= end) {
      const hh = String(Math.floor(m / 60)).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      slots.push(`${hh}:${mm}`);
      m += stepMin;
    }
    return slots;
  }

  function parseHm(raw, fallbackH, fallbackM) {
    const m = String(raw || '').trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return [fallbackH, fallbackM];
    const h = Math.max(0, Math.min(23, Number(m[1])));
    const min = Math.max(0, Math.min(59, Number(m[2])));
    return [h, min];
  }

  function agendaSlots(period, schedule, values) {
    if (schedule === 'orto') {
      // ORTO fixa: 1ª 08:00–14:20 · 2ª 14:30–18:50 (10 em 10 min)
      if (period === 'tarde') return buildTimeSlots(14, 30, 18, 50, 10);
      return buildTimeSlots(8, 0, 14, 20, 10);
    }
    // CLÍNICO / CIRURGIA: 30 em 30 min a partir do início informado
    const vals = values || {};
    if (period === 'tarde') {
      const [sh, sm] = parseHm(vals.startTimeTarde, 13, 30);
      return buildTimeSlots(sh, sm, 18, 0, 30);
    }
    const [sh, sm] = parseHm(vals.startTimeManha, 8, 0);
    return buildTimeSlots(sh, sm, 13, 0, 30);
  }

  function patientsPerSlotCount(schedule, values) {
    if (schedule === 'orto') return 1;
    const n = Number(values?.patientsPerSlot);
    return n === 2 ? 2 : 1;
  }

  function weekdayOptions(schedule) {
    if (schedule === 'orto') return ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
    return ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  }

  function renderArFicha(tpl, byKey) {
    const cat = esc(tpl.category || 'CLÍNICO');
    const row = (icon, label, value, blankClass) => `<div class="ar-ficha-row">
      <span class="ar-ficha-ico">${iconSvg(icon)}</span>
      <span class="ar-ficha-goldbar" aria-hidden="true"></span>
      <div class="ar-ficha-text">
        <span class="ar-ficha-label">${esc(label)}</span>
        <strong class="ar-ficha-value ${blankClass || ''}">${esc(value || '')}</strong>
      </div>
    </div>`;
    return `<div class="ar-ficha">
      <div class="ar-ficha-main">
        <div class="ar-ficha-num">
          <span class="ar-ficha-goldbar tall" aria-hidden="true"></span>
          <span>Número:</span>
          <strong class="${byKey.folderCode ? '' : 'is-blank'}">${esc(byKey.folderCode || '')}</strong>
        </div>
        ${row('user', 'NOME', byKey.patientName, byKey.patientName ? '' : 'is-blank')}
        ${row('phone', 'TELEFONE', byKey.phone, byKey.phone ? '' : 'is-blank')}
        ${row('id', 'CPF', byKey.cpf, byKey.cpf ? '' : 'is-blank')}
        <div class="ar-ficha-obs">
          <span class="ar-ficha-ico">${iconSvg('chat')}</span>
          <span class="ar-ficha-goldbar" aria-hidden="true"></span>
          <span class="ar-ficha-obs-lab">OBS:</span>
          <div class="ar-ficha-obs-box ${byKey.notes ? '' : 'is-blank'}">${esc(byKey.notes || '')}</div>
        </div>
      </div>
      <aside class="ar-ficha-brand">
        <div class="ar-ficha-brand-inner">
          ${brandLogoHtml('ficha')}
          <div class="ar-ficha-cat">${cat}</div>
        </div>
      </aside>
    </div>`;
  }

  function renderArAgenda(tpl, byKey) {
    const schedule = tpl.schedule || 'clinico';
    const isOrto = schedule === 'orto';
    const period = byKey.period === 'tarde' ? 'tarde' : 'manha';
    const slots = agendaSlots(period, schedule, byKey);
    const perSlot = patientsPerSlotCount(schedule, byKey);
    const day = String(byKey.weekday || '').toUpperCase();
    const cat = esc(tpl.category || 'CLÍNICO');
    const dateShow = byKey.agendaDate || '';
    const days = weekdayOptions(schedule).map((d) => `<label class="ar-day ${day === d ? 'is-on' : ''}"><span class="ar-day-box">${day === d ? '✓' : ''}</span>${d}</label>`).join('');
    // ORTO: 1 linha fixa · CLÍNICO/CIRURGIA: 1 ou 2 pacientes por horário
    const rows = slots.map((t) => Array.from({ length: perSlot }, () => `<tr>
        <td class="ar-td-time">${esc(t)}</td>
        <td class="ar-td-fill"></td>
        <td class="ar-td-fill"></td>
        <td class="ar-td-fill"></td>
        <td class="ar-td-confirm">
          <span class="ar-c green"></span><span class="ar-c red"></span><span class="ar-c blue"></span><span class="ar-c orange"></span>
        </td>
      </tr>`).join('')).join('');
    const showNotes = isOrto ? period === 'tarde' : period === 'manha';
    const titleBlock = isOrto
      ? `<h1>AGENDA DIÁRIA</h1>
          <div class="ar-agenda-tooth">${iconSvg('tooth')}</div>
          <div class="ar-agenda-specialty">${cat}</div>`
      : `<h1>AGENDA DIÁRIA</h1>
          <div class="ar-agenda-tooth">${iconSvg('tooth')}<span class="ar-cat-pill">${cat}</span></div>`;
    return `<div class="ar-agenda ${isOrto ? 'is-orto' : 'is-clinico'}">
      <header class="ar-agenda-head">
        <div class="ar-agenda-brand">
          ${brandLogoHtml('agenda')}
        </div>
        <div class="ar-agenda-title">
          ${titleBlock}
          ${byKey.dentist ? `<div class="ar-agenda-dentist">Dentista: ${esc(byKey.dentist)}</div>` : ''}
        </div>
        <div class="ar-agenda-meta">
          <div class="ar-agenda-date">DATA: <strong class="${dateShow ? '' : 'is-blank'}">${esc(dateShow || '________')}</strong></div>
          <div class="ar-agenda-days"><span>DIA DA SEMANA</span><div class="ar-days">${days}</div></div>
          <div class="ar-legend">
            <span>${legendSwatch('green', '✓')} CONFIRMADO</span>
            <span>${legendSwatch('red', '✕')} FALTOU</span>
            <span>${legendSwatch('blue', '?')} NÃO RESP.</span>
            <span>${legendSwatch('orange', 'R')} REMARCOU</span>
          </div>
        </div>
      </header>
      <table class="ar-agenda-table ${isOrto ? 'dense' : ''}">
        <thead>
          <tr>
            <th>${iconSvg('clock')} HORA</th>
            <th>${iconSvg('user')} NOME DO PACIENTE</th>
            <th>${iconSvg('clipboard')} PROCEDIMENTO / SERVIÇO</th>
            <th>${iconSvg('phone')} TELEFONE</th>
            <th>CONFIRMAÇÃO DA CONSULTA</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      ${showNotes ? `<section class="ar-notes"><h2>ANOTAÇÕES DO DIA</h2><div class="ar-notes-lines" aria-hidden="true"></div></section>` : ''}
      <footer class="ar-agenda-foot">${brandLogoHtml('foot')}</footer>
    </div>`;
  }

  function renderArCover(tpl, byKey) {
    const title = formatNameUpper(byKey.coverTitle || tpl.coverTitleDefault || 'CAPA');
    const year = String(byKey.year || '2027').replace(/\s+/g, '');
    const yearSpaced = year.split('').join(' ');
    const dentist = byKey.dentist || '';
    return `<div class="ar-cover">
      <div class="ar-cover-orn top-left" aria-hidden="true"></div>
      <div class="ar-cover-orn top-right" aria-hidden="true"></div>
      <div class="ar-cover-orn bottom-left" aria-hidden="true"></div>
      <div class="ar-cover-orn bottom-right" aria-hidden="true"></div>
      <div class="ar-cover-inner">
        ${brandLogoHtml('cover')}
        <div class="ar-cover-rule">${iconSvg('tooth')}</div>
        <div class="ar-cover-role">DENTISTA RESPONSÁVEL</div>
        <div class="ar-cover-line ${dentist ? '' : 'is-blank'}">${esc(dentist)}</div>
        <div class="ar-cover-title">${esc(title)}</div>
        <div class="ar-cover-year">${esc(yearSpaced)}</div>
      </div>
    </div>`;
  }

  function renderArLabelShort(tpl, byKey) {
    const name = byKey.patientName || '';
    const code = byKey.folderCode || byKey.code || '';
    const phone = byKey.phone || '';
    const work = byKey.workType || byKey.dentist || '';
    const due = byKey.dueDate || '';
    return `<div class="ar-label-short">
      <div class="ar-label-short-main">
        <div class="ar-label-short-kicker">${esc(tpl.name || 'ETIQUETA')}</div>
        <strong class="ar-label-short-name ${name ? '' : 'is-blank'}">${esc(name || 'NOME DO PACIENTE')}</strong>
        <div class="ar-label-short-meta">
          ${code ? `<span>Nº ${esc(code)}</span>` : '<span class="is-muted">Nº ———</span>'}
          ${phone ? `<span>${esc(phone)}</span>` : ''}
          ${work ? `<span>${esc(work)}</span>` : ''}
          ${due ? `<span>Prazo ${esc(due)}</span>` : ''}
        </div>
      </div>
      <aside class="ar-label-short-brand">
        ${brandLogoHtml('ficha')}
      </aside>
    </div>`;
  }

  function renderArSpine(tpl, byKey) {
    const name = byKey.patientName || '';
    const code = byKey.folderCode || byKey.code || '';
    return `<div class="ar-spine">
      <div class="ar-spine-brand">${brandLogoHtml('foot')}</div>
      <div class="ar-spine-body">
        <strong class="ar-spine-name ${name ? '' : 'is-blank'}">${esc(name || 'PACIENTE')}</strong>
        <span class="ar-spine-code ${code ? '' : 'is-blank'}">${esc(code || 'Nº')}</span>
      </div>
    </div>`;
  }

  function renderArDoc(tpl, byKey) {
    const title = tpl.name || 'Documento';
    const intro = tpl.docIntro || '';
    const dateShow = byKey.docDate || '';
    const amount = byKey.amount || '';
    const body = byKey.body || '';
    const clinic = clinicName();
    const variant = tpl.docVariant || 'standard';
    let lines;
    if (variant === 'limpeza') {
      lines = [
        ['Data', dateShow],
        ['Ciclo', byKey.cycleType],
        ['Área / carga', byKey.areaOrLoad],
        ['Início', byKey.startTime],
        ['Fim', byKey.endTime],
        ['Responsável', byKey.responsible],
        ['Equipamento / lote', byKey.equipment]
      ].filter(([, v]) => v);
    } else if (variant === 'checklist') {
      lines = [
        ['Data', dateShow],
        ['Box / sala', byKey.roomOrBox],
        ['Profissional', byKey.dentist],
        ['Paciente', byKey.patientName]
      ].filter(([, v]) => v);
    } else {
      lines = [
        ['Paciente', byKey.patientName],
        ['CPF', byKey.cpf],
        ['Dentista', byKey.dentist],
        ['Data', dateShow],
        ['Assunto', byKey.procedure]
      ].filter(([, v]) => v);
    }
    const showAmount = variant === 'standard' && (amount || /orcamento|comprovante|pagamento/i.test(tpl.id || ''));
    const checklistBlocks = variant === 'checklist'
      ? `<div class="ar-doc-checks">
          <div class="ar-doc-check-block">
            <h2>Antes do atendimento</h2>
            ${byKey.checkBefore ? `<p>${esc(byKey.checkBefore)}</p>` : '<ul class="ar-doc-check-blank" aria-hidden="true"><li></li><li></li><li></li><li></li></ul>'}
          </div>
          <div class="ar-doc-check-block">
            <h2>Após o atendimento</h2>
            ${byKey.checkAfter ? `<p>${esc(byKey.checkAfter)}</p>` : '<ul class="ar-doc-check-blank" aria-hidden="true"><li></li><li></li><li></li><li></li></ul>'}
          </div>
        </div>`
      : '';
    const signLeft = variant === 'limpeza' || variant === 'checklist'
      ? 'Conferido por'
      : 'Assinatura do paciente / responsável';
    const signRight = variant === 'limpeza' || variant === 'checklist'
      ? 'Responsável / profissional'
      : 'Assinatura do profissional';
    return `<div class="ar-doc ${variant !== 'standard' ? `is-${variant}` : ''}">
      <header class="ar-doc-head">
        <div class="ar-doc-brand">${brandLogoHtml('agenda')}</div>
        <div class="ar-doc-head-text">
          <div class="ar-doc-clinic">${esc(clinic)}</div>
          <div class="ar-doc-tag">Documento clínico · modelo provisório</div>
        </div>
      </header>
      <h1 class="ar-doc-title">${esc(title)}</h1>
      ${intro ? `<p class="ar-doc-intro">${esc(intro)}</p>` : ''}
      <dl class="ar-doc-meta">
        ${lines.map(([lab, val]) => `<div><dt>${esc(lab)}</dt><dd class="${val ? '' : 'is-blank'}">${esc(val || '')}</dd></div>`).join('')}
        ${showAmount ? `<div><dt>Valor (R$)</dt><dd class="${amount ? '' : 'is-blank'}">${esc(amount || '')}</dd></div>` : ''}
      </dl>
      <section class="ar-doc-body">
        ${checklistBlocks}
        ${body
          ? `<p>${esc(body)}</p>`
          : (variant === 'checklist' ? '' : `<div class="ar-doc-lines" aria-hidden="true"></div>`)}
      </section>
      <footer class="ar-doc-foot">
        <div class="ar-doc-sign">
          <span class="ar-doc-sign-line"></span>
          <span>${esc(signLeft)}</span>
        </div>
        <div class="ar-doc-sign">
          <span class="ar-doc-sign-line"></span>
          <span>${esc(signRight)}</span>
        </div>
      </footer>
      <p class="ar-doc-note">Placeholder até o upload do modelo oficial da clínica. Pode enfileirar e imprimir normalmente.</p>
    </div>`;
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
    // Keep raw select values for agenda period/weekday/paper
    (tpl.fields || []).forEach((f) => {
      if (f.type === 'select' && values[f.key] != null && values[f.key] !== '') {
        byKey[f.key] = String(values[f.key]);
      }
      if (f.key === 'coverTitle' && !byKey[f.key] && tpl.coverTitleDefault) {
        byKey[f.key] = tpl.coverTitleDefault;
      }
    });
    if (values.agendaDate) {
      byKey.agendaDate = formatDateBr(values.agendaDate) || String(values.agendaDate);
    }
    if (values.weekday) byKey.weekday = String(values.weekday);
    if (values.period) byKey.period = String(values.period);
    if (values.dentist != null) byKey.dentist = String(values.dentist || '');
    const title = byKey.patientName || byKey.documentTitle || byKey.coverTitle || 'Documento';
    const layout = tpl.layout || 'standard';

    if (layout === 'ar-ficha') return renderArFicha(tpl, byKey);
    if (layout === 'ar-agenda') return renderArAgenda(tpl, byKey);
    if (layout === 'ar-cover') return renderArCover(tpl, byKey);
    if (layout === 'ar-label-short') return renderArLabelShort(tpl, byKey);
    if (layout === 'ar-spine') return renderArSpine(tpl, byKey);
    if (layout === 'ar-doc') return renderArDoc(tpl, byKey);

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

  function sheetLabel(n) {
    const c = Math.max(0, Number(n) || 0);
    return c === 1 ? '1 folha' : `${c} folhas`;
  }

  function previewScale(tpl, values) {
    const [w, h] = paperSize(tpl, state.print, values || state.fields);
    const isFichaWide = tpl.kind === 'ficha' && w >= 200;
    const isDoc = tpl.kind === 'doc' || tpl.layout === 'ar-doc';
    const isSmall = tpl.kind === 'label' || tpl.kind === 'ficha';
    // Wide ORTO ficha / documentos A4: full-width workspace; keep under ~1100px so it never clips
    const maxW = (isFichaWide || isDoc) ? 1100 : (isSmall ? 420 : 460);
    const maxH = isFichaWide ? 380 : (isDoc ? 720 : (isSmall ? 320 : (tpl.kind === 'agenda' ? 640 : 560)));
    const natural = 3.78;
    const scale = Math.min(maxW / (w * natural), maxH / (h * natural), (isFichaWide || isDoc) ? 1.05 : (isSmall ? 1.85 : 1.35));
    return { w, h, scale, pxW: Math.round(w * natural * scale), pxH: Math.round(h * natural * scale) };
  }

  function sheetWrapHtml(tpl, innerHtml, id, values) {
    const s = previewScale(tpl, values);
    const idAttr = id ? ` id="${esc(id)}"` : '';
    return `<div class="ds-preview-scale" style="width:${s.pxW}px;height:${s.pxH}px">
      <div class="ds-preview-sheet"${idAttr} style="width:${s.w}mm;height:${s.h}mm;transform:scale(${s.scale});transform-origin:top left">${innerHtml}</div>
    </div>`;
  }

  function agendaDaysSummaryHtml(values, tpl) {
    const spec = buildAgendaPageSpecs(values || {}, tpl);
    if (spec.error) {
      return `<div class="ds-agenda-summary is-warn"><strong>Atenção:</strong> ${esc(spec.error)}</div>`;
    }
    if (!spec.pages.length) {
      return `<div class="ds-agenda-summary"><strong>Dias calculados:</strong> escolha as datas para ver a lista.</div>`;
    }
    const dayLabels = [];
    const seen = new Set();
    spec.pages.forEach((p) => {
      if (seen.has(p.iso)) return;
      seen.add(p.iso);
      dayLabels.push(`${formatDateBr(p.iso)} (${p.weekday})`);
    });
    const periodLabel = values.period === 'tarde' ? 'só tarde' : values.period === 'ambos' ? 'manhã e tarde' : 'só manhã';
    const paper = values.agendaPaper || 'A4';
    const skipNote = spec.skipped ? ` · ${spec.skipped} dia(s) fora do atendimento` : '';
    const perSlot = patientsPerSlotCount(spec.schedule, values);
    const slotNote = spec.schedule === 'orto'
      ? ' · horários de 10 em 10 min'
      : ` · 30 min · ${perSlot} paciente(s)/horário`;
    const daysNote = (spec.serviceDays && spec.serviceDays.length)
      ? ` · atende: ${spec.serviceDays.join(', ')}`
      : '';
    return `<div class="ds-agenda-summary">
      <strong>${spec.dayCount} dia(s)</strong> · <strong>${spec.pages.length} folha(s)</strong> · período: ${esc(periodLabel)} · papel: ${esc(paper)}${esc(daysNote)}${esc(skipNote)}${esc(slotNote)}
      <ul>${dayLabels.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
    </div>`;
  }

  function agendaPreviewStackHtml(tpl, values, opts = {}) {
    const spec = buildAgendaPageSpecs(values || {}, tpl);
    if (spec.error || !spec.pages.length) {
      const [w, h] = paperSize(tpl, state.print, values);
      const empty = `<div class="ar-agenda ar-agenda-empty"><p>Informe o intervalo de datas para gerar a prévia.</p><p>${Math.round(w)} × ${Math.round(h)} mm</p></div>`;
      return sheetWrapHtml(tpl, empty, opts.id, values);
    }
    const limit = opts.limit || spec.pages.length;
    const pages = spec.pages.slice(0, limit);
    const more = spec.pages.length - pages.length;
    return `<div class="ds-agenda-stack" id="${esc(opts.id || '')}">
      ${pages.map((page, i) => {
        const pageVals = agendaValuesForPage(values, page);
        return `<figure class="ds-agenda-stack-item">
          <figcaption>Folha ${i + 1} de ${spec.pages.length} · ${esc(page.label)}</figcaption>
          ${sheetWrapHtml(tpl, renderArtHtml(tpl, pageVals), '', pageVals)}
        </figure>`;
      }).join('')}
      ${more > 0 ? `<p class="ds-preview-caption">… e mais ${more} folha(s) na impressão.</p>` : ''}
    </div>`;
  }

  function kindLabel(kind) {
    if (kind === 'cover') return 'Capa';
    if (kind === 'ficha') return 'Ficha';
    if (kind === 'agenda') return 'Agenda';
    if (kind === 'doc') return 'Documento';
    return 'Etiqueta';
  }

  function visibleFields(tpl, values) {
    const fields = tpl?.fields || [];
    if (tpl?.layout !== 'ar-agenda' || tpl?.schedule === 'orto') return fields;
    const period = String((values && values.period) || state.fields.period || 'ambos');
    return fields.filter((f) => {
      if (f.key === 'startTimeManha' && period === 'tarde') return false;
      if (f.key === 'startTimeTarde' && period === 'manha') return false;
      return true;
    });
  }

  function homeScreen() {
    const customs = loadStore().customs;
    const q = queueTotals();
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Central de impressos</div>
        <h1>Escolha o ambiente de trabalho</h1>
        <p>Monte fichas, agendas, capas, etiquetas e documentos. Enfileire e imprima o lote de uma vez.</p>
      </div>
      ${q.jobs ? `<div class="ds-queue-banner">
        <div><strong>Fila de impressão:</strong> ${q.jobs} item(ns) · ${q.sheets} folha(s)</div>
        <button type="button" class="ds-btn primary" data-ds="goto" data-screen="queue">Revisar fila →</button>
      </div>` : ''}
      <div class="ds-choice-grid">
        <button type="button" class="ds-choice" data-ds="start" data-kind="ficha">
          <span class="ds-choice-icon" aria-hidden="true">F</span>
          <strong>Ficha de paciente</strong>
          <span>Clínico ou Ortodontia — número, nome, telefone, CPF e OBS.</span>
          <span class="ds-badge is-ok">Disponível</span>
        </button>
        <button type="button" class="ds-choice" data-ds="start" data-kind="agenda">
          <span class="ds-choice-icon" aria-hidden="true">A</span>
          <strong>Agenda diária</strong>
          <span>CLÍNICO, ORTO ou CIRURGIA — grade para preencher à mão ou na tela.</span>
          <span class="ds-badge is-ok">Disponível</span>
        </button>
        <button type="button" class="ds-choice" data-ds="start" data-kind="cover">
          <span class="ds-choice-icon" aria-hidden="true">C</span>
          <strong>Capa de documento</strong>
          <span>Capas de ficha e agenda (nome da capa, dentista e ano).</span>
          <span class="ds-badge is-ok">Disponível</span>
        </button>
        <button type="button" class="ds-choice" data-ds="start" data-kind="doc">
          <span class="ds-choice-icon" aria-hidden="true">D</span>
          <strong>Documentos</strong>
          <span>TCLE, anamnese, receita, orçamento, atestado, checklist e mais — A4 com marca.</span>
          <span class="ds-badge is-ok">Disponível</span>
        </button>
        <button type="button" class="ds-choice" data-ds="start" data-kind="label">
          <span class="ds-choice-icon" aria-hidden="true">E</span>
          <strong>Etiqueta de envelope</strong>
          <span>Número, nome, telefone, CPF e OBS — o sistema formata sozinho.</span>
          <span class="ds-badge is-ok">Disponível</span>
        </button>
        <button type="button" class="ds-choice" data-ds="goto" data-screen="queue">
          <span class="ds-choice-icon" aria-hidden="true">Q</span>
          <strong>Fila de impressão</strong>
          <span>${q.jobs ? `${q.jobs} na fila · ${q.sheets} folha(s) no lote.` : 'Ainda vazia — envie artes pela tela de revisão.'}</span>
          <span class="ds-badge ${q.jobs ? 'is-ok' : ''}">${q.jobs ? 'Com itens' : 'Vazia'}</span>
        </button>
        <button type="button" class="ds-choice" data-ds="goto" data-screen="settings">
          <span class="ds-choice-icon" aria-hidden="true">P</span>
          <strong>Predefinições e tamanhos</strong>
          <span>Marca, larguras, margens e empacotamento. Ativa: ${esc(activePreset().name)} · papel ${esc(state.print.paper)}.</span>
          <span class="ds-badge">Ajustes</span>
        </button>
      </div>
      <div class="ds-actions">
        <button type="button" class="ds-btn soft" data-ds="goto" data-screen="my-arts">Minhas artes (${customs.length})</button>
        <button type="button" class="ds-btn soft" data-ds="goto" data-screen="create">Criar arte nova</button>
      </div>`;
  }

  function pickScreen() {
    const list = allTemplates()
      .filter((t) => t.kind === state.kind)
      .slice()
      .sort((a, b) => {
        const feat = Number(!!b.featured) - Number(!!a.featured);
        if (feat !== 0) return feat;
        // Documentos: manter a ordem aprovada (TCLE → … → comprovante)
        if (state.kind === 'doc') return 0;
        return String(a.name).localeCompare(String(b.name), 'pt-BR');
      });
    const titles = {
      cover: 'Escolha o modelo de capa',
      label: 'Escolha o modelo de etiqueta',
      ficha: 'Escolha a ficha de paciente',
      agenda: 'Escolha a agenda',
      doc: 'Escolha o documento'
    };
    const hints = {
      cover: 'Capas Allan Roter: edite o nome da capa, o dentista e o ano.',
      label: 'Comece pela Etiqueta de envelope — é o modelo mais usado na recepção.',
      ficha: 'Clínico ou Ortodontia — o selo muda, os campos são os mesmos.',
      agenda: 'CLÍNICO, ORTO ou CIRURGIA. Depois informe de qual dia até qual dia, o período e o papel.',
      doc: 'Modelos A4 com marca Allan Roter. Textos provisórios até o upload dos arquivos oficiais — já dão para prévia, fila e impressão.'
    };
    const title = titles[state.kind] || 'Escolha o modelo';
    const hint = hints[state.kind] || 'Toque no cartão do modelo. Você ainda poderá conferir tudo antes de imprimir.';
    return `
      ${stepsHtml('pick')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 1 de 3 · modelos</div>
        <h1>${esc(title)}</h1>
        <p>${esc(hint)}</p>
      </div>
      <div class="ds-choice-grid templates">
        ${list.map((t) => {
          const [w, h] = paperSize(t, { ...state.print, paper: t.paper === 'custom' ? 'custom' : t.paper, customW: t.widthMm, customH: t.heightMm });
          const paperLabel = t.paper === 'custom' ? `${t.widthMm || '?'}×${t.heightMm || '?'} mm` : t.paper;
          return `<button type="button" class="ds-choice template ${t.featured ? 'is-featured' : ''}" data-ds="pick" data-id="${esc(t.id)}">
            <span class="ds-choice-icon" aria-hidden="true">${esc(kindLabel(t.kind).slice(0, 1))}</span>
            <strong>${esc(t.name)}</strong>
            <span>${esc(t.blurb || `${Math.round(w)}×${Math.round(h)} mm`)}</span>
            <span class="ds-badge ${t.featured ? 'is-ok' : ''}">${t.featured ? 'Recomendado · ' : ''}${t.custom ? 'Arte da clínica' : 'Modelo pronto'} · ${esc(paperLabel)}</span>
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
    const fields = visibleFields(tpl, state.fields);
    const isAgenda = tpl.layout === 'ar-agenda';
    const isDoc = tpl.kind === 'doc' || tpl.layout === 'ar-doc';
    const isOrto = tpl.schedule === 'orto';
    const live = String(tpl.layout || '').startsWith('form-') || String(tpl.layout || '').startsWith('ar-') || tpl.id === 'cover-patient-folder';
    const help = isAgenda
      ? `<strong>Modelo:</strong> ${esc(tpl.name)}. Marque os <em>dias de atendimento</em> do profissional — o calendário adapta só esses dias na janela escolhida.${isOrto ? ' Ortodontia: horários de 10 em 10 min (SEG–SÁB).' : ' CLÍNICO/CIRURGIA: 30 min; escolha 1 ou 2 pacientes por horário e o horário de início.'}`
      : isDoc
        ? `<strong>Modelo:</strong> ${esc(tpl.name)}. Texto-base provisório com a marca Allan Roter — depois você troca pelo arquivo oficial.`
        : `<strong>Modelo:</strong> ${esc(tpl.name)}. Nome do paciente sai em letras maiúsculas na impressão — não precisa digitar CAPS LOCK.`;
    const lead = isAgenda
      ? 'Informe o intervalo, marque os dias em que o profissional atende, o período, o papel e o dentista. A lista e a prévia atualizam sozinhas.'
      : isDoc
        ? 'Preencha paciente, data e o assunto. A prévia A4 atualiza ao vivo.'
        : 'Campos com * são obrigatórios.';
    const liveHtml = isAgenda
      ? agendaPreviewStackHtml(tpl, state.fields, { id: 'ds-live-sheet', limit: 2 })
      : sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields), 'ds-live-sheet');
    const periodOptsOrto = [
      { value: 'manha', label: 'Só manhã (08:00–14:20)' },
      { value: 'tarde', label: 'Só tarde (14:30–18:50 + anotações)' },
      { value: 'ambos', label: 'Manhã e tarde (2 folhas por dia)' }
    ];
    const schedule = tpl.schedule || 'clinico';
    const serviceDaySet = new Set(parseServiceDays(fieldValue('serviceDays') || defaultServiceDays(schedule), schedule));
    const [artW] = paperSize(tpl, state.print, state.fields);
    const isWideArt = !isAgenda && tpl.kind === 'ficha' && artW >= 200;
    return `
      ${stepsHtml('fill')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 2 de 3 · ${esc(tpl.name)}</div>
        <h1>${isAgenda ? 'Monte o período da agenda' : (isDoc ? 'Preencha o documento' : 'Preencha os dados')}</h1>
        <p>${isAgenda
          ? 'De data tal até data tal + dias de atendimento: calculamos só os dias certos e a prévia.'
          : `Digite os dados. Telefone e CPF já saem formatados. ${live ? 'A prévia atualiza enquanto você digita.' : 'No próximo passo você confere a prévia.'}`}</p>
      </div>
      <div class="ds-help">${help}</div>
      <div class="ds-workspace ${isWideArt ? 'is-wide-art' : ''}">
        <form class="ds-panel" id="ds-fill-form">
          <h2>${isAgenda ? 'Período e impressão' : (isDoc ? 'Dados do documento' : 'Informações')}</h2>
          <p class="lead">${lead}</p>
          <div class="ds-form-grid">
            ${fields.map((f) => {
              const type = f.type || 'text';
              const rawVal = fieldValue(f.key);
              const val = esc(rawVal);
              const full = (f.full || f.key === 'serviceDays') ? 'full' : '';
              const fmt = f.format || '';
              const inputmode = fmt === 'phone' || fmt === 'cpf' ? 'numeric' : (fmt === 'number' ? 'numeric' : 'text');
              const autocomplete = f.key === 'patientName' ? 'name' : f.key === 'phone' ? 'tel' : 'off';
              if (type === 'weekdays') {
                const opts = weekdayOptions(schedule);
                return `<div class="ds-field ${full}"><span class="ds-field-label">${esc(f.label)}</span>
                  <div class="ds-weekday-picks" role="group" aria-label="${esc(f.label)}">
                    ${opts.map((d) => `<label class="ds-weekday-chip ${serviceDaySet.has(d) ? 'is-on' : ''}">
                      <input type="checkbox" name="serviceDay" value="${esc(d)}" ${serviceDaySet.has(d) ? 'checked' : ''}>
                      <span>${esc(d)}</span>
                    </label>`).join('')}
                  </div>
                  <small class="ds-field-hint">Ex.: se atende só terça e quinta, desmarque os outros — a lista de datas se adapta.</small>
                </div>`;
              }
              if (type === 'select') {
                const selectOpts = (f.key === 'period' && isOrto) ? periodOptsOrto : (f.options || []);
                const opts = selectOpts.map((o) => `<option value="${esc(o.value)}" ${String(rawVal) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
                return `<div class="ds-field ${full}"><label for="ds-f-${esc(f.key)}">${esc(f.label)}</label>
                  <select id="ds-f-${esc(f.key)}" name="${esc(f.key)}" data-format="${esc(fmt)}" ${f.required ? 'required' : ''}>
                    <option value="">Selecione…</option>${opts}
                  </select>${f.hint ? `<small class="ds-field-hint">${esc(f.hint)}</small>` : ''}</div>`;
              }
              if (type === 'textarea' || (f.full && f.key === 'notes')) {
                return `<div class="ds-field ${full}"><label for="ds-f-${esc(f.key)}">${esc(f.label)}</label>
                  <textarea id="ds-f-${esc(f.key)}" name="${esc(f.key)}" maxlength="800" data-format="${esc(fmt)}" placeholder="${esc(f.placeholder || '')}">${val}</textarea></div>`;
              }
              return `<div class="ds-field ${full}"><label for="ds-f-${esc(f.key)}">${esc(f.label)}</label>
                <input id="ds-f-${esc(f.key)}" name="${esc(f.key)}" type="${esc(type)}" value="${val}" maxlength="160" inputmode="${inputmode}" autocomplete="${autocomplete}" data-format="${esc(fmt)}" placeholder="${esc(f.placeholder || '')}" ${f.required ? 'required' : ''}>
                ${f.hint ? `<small class="ds-field-hint">${esc(f.hint)}</small>` : ''}</div>`;
            }).join('')}
          </div>
          ${isAgenda ? `<div id="ds-agenda-days">${agendaDaysSummaryHtml(state.fields, tpl)}</div>` : ''}
          <div class="ds-actions">
            <button type="button" class="ds-btn" data-ds="goto" data-screen="pick">← Trocar modelo</button>
            <button type="submit" class="ds-btn primary">Continuar para revisão →</button>
          </div>
        </form>
        ${live ? `<section class="ds-panel ds-live-preview">
          <h2>Prévia ao vivo</h2>
          <p class="lead">${isAgenda ? 'Folhas geradas a partir do intervalo (mostra até 2 aqui).' : (isDoc ? 'Documento A4 com a marca — atualiza ao digitar.' : 'Como fica a arte com os dados digitados.')}</p>
          <div class="ds-preview-pad ${isWideArt ? 'is-wide' : ''}" id="ds-live-pad">${liveHtml}</div>
        </section>` : ''}
      </div>`;
  }

  function previewScreen() {
    const tpl = templateById(state.templateId);
    if (!tpl) return homeScreen();
    const isAgenda = tpl.layout === 'ar-agenda';
    const size = sizeForTemplate(tpl);
    const [w, h] = paperSize(tpl, state.print, state.fields);
    const agendaSpec = isAgenda ? buildAgendaPageSpecs(state.fields, tpl) : null;
    const q = queueTotals();
    const store = loadStore();
    const preset = activePreset();
    const packNote = (!isAgenda && size.pack === PACK_A4_LAND_2)
      ? ' · empacota até 2 por A4 deitada'
      : '';
    const isDoc = tpl.kind === 'doc' || tpl.layout === 'ar-doc';
    const isWideArt = !isAgenda && tpl.kind === 'ficha' && w >= 200;
    const lead = isAgenda
      ? `${esc(tpl.name)} · ${Math.round(w)} × ${Math.round(h)} mm · ${sheetLabel(agendaSpec?.pages.length || 0)} · ${Number(state.print.copies) || 1} jogo(s)`
      : `${esc(tpl.name)} · ${Math.round(w)} × ${Math.round(h)} mm · ${Number(state.print.copies) || 1} cópia(s)${packNote}`;
    const previewBody = isAgenda
      ? agendaPreviewStackHtml(tpl, state.fields, { limit: 6 })
      : sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields));
    const paperHint = isAgenda
      ? (state.fields.agendaPaper || 'A4')
      : (isDoc ? 'A4' : (size.pack === PACK_A4_LAND_2 ? 'A4 paisagem (empacotada)' : `${Math.round(w)}×${Math.round(h)} mm`));
    return `
      ${stepsHtml('preview')}
      <div class="ds-screen-head">
        <div class="ds-kicker">Passo 3 de 3 · conferência</div>
        <h1>Revisar, enfileirar ou imprimir</h1>
        <p>Confira a prévia com a predefinição <strong>${esc(preset.name)}</strong>. Papel: ${esc(paperHint)}.</p>
      </div>
      <div class="ds-workspace ${isWideArt ? 'is-wide-art' : ''}">
        <section class="ds-panel">
          <h2>Prévia</h2>
          <p class="lead">${lead}</p>
          ${isAgenda ? agendaDaysSummaryHtml(state.fields, tpl) : ''}
          <div class="ds-preview-pad ${isWideArt ? 'is-wide' : ''}">${previewBody}</div>
          <p class="ds-preview-caption">Prévia na tela no tamanho da predefinição ativa. A impressão usa milímetros reais.</p>
        </section>
        <section class="ds-panel">
          <h2>Fila ou impressão</h2>
          <div class="ds-help"><strong>Fila:</strong> monte um lote (vários dentistas/pacientes). Fichas ORTO empacotam 2 por A4 deitada. Agora: ${q.jobs} item(ns) · ${q.sheets} folha(s).</div>
          <div class="ds-form-grid">
            <div class="ds-field full"><label for="ds-preview-preset">Predefinição</label>
              <select id="ds-preview-preset">
                ${store.presets.map((pr) => `<option value="${esc(pr.id)}" ${pr.id === store.activePresetId ? 'selected' : ''}>${esc(pr.name)}</option>`).join('')}
              </select></div>
            <div class="ds-field"><label for="ds-copies">${isAgenda ? 'Jogos (todas as folhas)' : 'Cópias'}</label>
              <input id="ds-copies" type="number" min="1" max="20" value="${esc(state.print.copies || 1)}"></div>
            <div class="ds-field"><label for="ds-margin">Margem (mm)</label>
              <input id="ds-margin" type="number" min="0" max="30" step="0.5" value="${esc(size.marginMm ?? state.print.marginMm ?? 5)}"></div>
          </div>
          <div class="ds-actions">
            <button type="button" class="ds-btn primary" data-ds="queue-add">Enviar para a fila</button>
            <button type="button" class="ds-btn" data-ds="print">Imprimir agora</button>
            <button type="button" class="ds-btn soft" data-ds="goto" data-screen="queue">Ver fila (${q.jobs})</button>
            <button type="button" class="ds-btn" data-ds="goto" data-screen="fill">← Corrigir dados</button>
            <button type="button" class="ds-btn" data-ds="goto" data-screen="home">Início</button>
          </div>
        </section>
      </div>`;
  }

  function queueScreen() {
    const items = loadQueue();
    const totals = queueTotals(items);
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Lote de impressão</div>
        <h1>Fila de impressão</h1>
        <p>Revise o que vai sair na impressora. Remova o que não precisar e imprima o lote de uma vez.</p>
      </div>
      <div class="ds-help"><strong>Resumo:</strong> ${totals.jobs} item(ns) · ${totals.sheets} folha(s) no total (fichas ORTO: até 2 por A4 deitada).</div>
      ${items.length ? `<div class="ds-queue-list">
        ${items.map((job, idx) => `<article class="ds-queue-item" data-qid="${esc(job.id)}">
          <div class="ds-queue-item-main">
            <strong>${idx + 1}. ${esc(jobSummaryLabel(job))}</strong>
            <small>${esc(kindLabel(job.kind))} · ${(Number(job.copies) || 1)} cópia(s) · ${esc((() => {
              const tpl = resolveJobTemplate(job);
              const size = sizeForTemplate(tpl);
              if (size.pack === PACK_A4_LAND_2) return `${size.widthMm}×${size.heightMm} mm · até 2/A4 deitada`;
              const p = job.fields?.agendaPaper || job.tpl?.paper || state.print.paper || 'A4';
              if (p === 'custom' || tpl?.kind === 'ficha' || tpl?.kind === 'label') {
                return `${size.widthMm}×${size.heightMm} mm`;
              }
              return `papel ${p}`;
            })())}</small>
          </div>
          <div class="ds-actions">
            <button type="button" class="ds-btn soft" data-ds="queue-print-one" data-id="${esc(job.id)}">Imprimir só este</button>
            <button type="button" class="ds-btn danger" data-ds="queue-remove" data-id="${esc(job.id)}">Remover</button>
          </div>
        </article>`).join('')}
      </div>` : `<div class="ds-empty"><strong>Fila vazia</strong>Na revisão de qualquer arte, toque em “Enviar para a fila”.</div>`}
      <div class="ds-actions">
        ${items.length ? `<button type="button" class="ds-btn primary" data-ds="queue-print-all">Imprimir lote agora (${sheetLabel(totals.sheets)})</button>
        <button type="button" class="ds-btn danger" data-ds="queue-clear">Limpar fila</button>` : ''}
        <button type="button" class="ds-btn" data-ds="goto" data-screen="home">← Início</button>
      </div>`;
  }

  function settingsSizeRowsHtml(preset) {
    const targets = BUILTIN.filter((t) => t.kind === 'ficha' || t.kind === 'label');
    return targets.map((t) => {
      const s = preset.sizes?.[t.id] || DEFAULT_SIZE_MAP[t.id] || {
        widthMm: t.widthMm || 70,
        heightMm: t.heightMm || 30,
        marginMm: 5,
        pack: t.pack || 'none'
      };
      return `<div class="ds-size-row" data-size-id="${esc(t.id)}">
        <div class="ds-size-row-title"><strong>${esc(t.name)}</strong><small>${esc(t.id)}</small></div>
        <div class="ds-form-grid">
          <div class="ds-field"><label>Largura (mm)</label>
            <input name="size_${esc(t.id)}_w" type="number" min="15" max="320" step="0.1" value="${esc(s.widthMm)}"></div>
          <div class="ds-field"><label>Altura (mm)</label>
            <input name="size_${esc(t.id)}_h" type="number" min="10" max="450" step="0.1" value="${esc(s.heightMm)}"></div>
          <div class="ds-field"><label>Margem (mm)</label>
            <input name="size_${esc(t.id)}_m" type="number" min="0" max="30" step="0.5" value="${esc(s.marginMm)}"></div>
          <div class="ds-field"><label>Empacotamento</label>
            <select name="size_${esc(t.id)}_pack">
              <option value="none" ${s.pack !== PACK_A4_LAND_2 ? 'selected' : ''}>1 por folha (tamanho da arte)</option>
              <option value="${PACK_A4_LAND_2}" ${s.pack === PACK_A4_LAND_2 ? 'selected' : ''}>Até 2 por A4 deitada</option>
            </select></div>
        </div>
      </div>`;
    }).join('');
  }

  function settingsScreen() {
    const store = loadStore();
    const p = state.print;
    const preset = activePreset();
    const org = esc(store.orgName || preset.orgName || '');
    return `
      <div class="ds-screen-head">
        <div class="ds-kicker">Configurações</div>
        <h1>Predefinições, tamanhos e impressão</h1>
        <p>Salve a marca Allan Roter (ou outra clínica) com larguras, alturas e margens. A prévia e a impressão usam a predefinição ativa.</p>
      </div>
      <form class="ds-panel" id="ds-settings-form">
        <h2>Predefinição ativa</h2>
        <div class="ds-form-grid">
          <div class="ds-field"><label for="ds-preset-pick">Escolher predefinição</label>
            <select id="ds-preset-pick" name="activePresetId">
              ${store.presets.map((pr) => `<option value="${esc(pr.id)}" ${pr.id === store.activePresetId ? 'selected' : ''}>${esc(pr.name)}</option>`).join('')}
            </select></div>
          <div class="ds-field"><label for="ds-preset-name">Nome da predefinição</label>
            <input id="ds-preset-name" name="presetName" maxlength="60" value="${esc(preset.name)}" placeholder="Ex.: Allan Roter"></div>
        </div>

        <h2 style="margin-top:22px">Marca / clínica</h2>
        <div class="ds-form-grid">
          <div class="ds-field full"><label for="ds-org-name">Nome exibido (clínica / dentista)</label>
            <input id="ds-org-name" name="orgName" maxlength="80" value="${org}" placeholder="Ex.: Dr. Allan Roter"></div>
          <div class="ds-field full"><label for="ds-brand-doctor">Texto da marca (logo / artes)</label>
            <input id="ds-brand-doctor" name="brandDoctor" maxlength="80" value="${esc(preset.brandDoctor)}" placeholder="Dr. Allan Roter"></div>
          <div class="ds-field full"><label for="ds-brand-tagline">Tagline</label>
            <input id="ds-brand-tagline" name="brandTagline" maxlength="120" value="${esc(preset.brandTagline)}" placeholder="ODONTOLOGIA ESTÉTICA E FUNCIONAL"></div>
        </div>

        <h2 style="margin-top:22px">Tamanhos das fichas e etiquetas</h2>
        <p class="lead">Ficha ORTO padrão: <strong>260 × 90 mm</strong> (26 × 9 cm). Com empacotamento “2 por A4 deitada”, o lote coloca uma sob a outra; sozinha, ocupa a folha sozinha.</p>
        <div class="ds-size-list">${settingsSizeRowsHtml(preset)}</div>

        <h2 style="margin-top:22px">Papel padrão (capas)</h2>
        <p class="lead">Capas seguem o papel abaixo. Fichas/etiquetas usam os tamanhos da tabela.</p>
        <div class="ds-paper-cards" role="radiogroup" aria-label="Papel">
          ${PAPER_OPTIONS.map((opt) => `<button type="button" class="ds-paper-card ${p.paper === opt.id ? 'is-selected' : ''}" data-ds="set-paper" data-paper="${esc(opt.id)}" aria-pressed="${p.paper === opt.id}">
            <strong>${esc(opt.label)}</strong><span>${esc(opt.hint)}</span>
          </button>`).join('')}
        </div>
        <div class="ds-form-grid" style="margin-top:16px">
          <div class="ds-field"><label for="ds-custom-w">Largura fallback (mm)</label>
            <input id="ds-custom-w" name="customW" type="number" min="15" max="320" step="0.1" value="${esc(p.customW)}"></div>
          <div class="ds-field"><label for="ds-custom-h">Altura fallback (mm)</label>
            <input id="ds-custom-h" name="customH" type="number" min="10" max="450" step="0.1" value="${esc(p.customH)}"></div>
          <div class="ds-field"><label for="ds-set-copies">Cópias padrão</label>
            <input id="ds-set-copies" name="copies" type="number" min="1" max="20" value="${esc(p.copies)}"></div>
          <div class="ds-field"><label for="ds-set-margin">Margem geral (mm)</label>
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
        <div class="ds-help" style="margin-top:16px"><strong>Na hora de imprimir:</strong> no diálogo do navegador, desligue “Cabeçalhos e rodapés”, use escala 100% e papel A4 paisagem para fichas ORTO empacotadas.</div>
        <div class="ds-actions">
          <button type="submit" class="ds-btn primary" name="intent" value="save">Salvar predefinição</button>
          <button type="submit" class="ds-btn soft" name="intent" value="save-as" id="ds-save-as-btn">Salvar como nova</button>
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
      queue: queueScreen,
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
    for (const f of visibleFields(tpl, values)) {
      if (f.required && !String(values[f.key] || '').trim()) {
        return `Preencha o campo: ${f.label.replace(' *', '')}`;
      }
    }
    if (tpl.layout === 'ar-agenda') {
      const spec = buildAgendaPageSpecs(values, tpl);
      if (spec.error) return spec.error;
      if (!spec.pages.length) return 'Informe o intervalo de datas da agenda.';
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

  function readPrintControls() {
    const copies = Math.max(1, Math.min(20, Number(document.getElementById('ds-copies')?.value || state.print.copies || 1)));
    const margin = Math.max(0, Math.min(30, Number(document.getElementById('ds-margin')?.value || state.print.marginMm || 0)));
    state.print.copies = copies;
    state.print.marginMm = margin;
    saveStore({ print: state.print });
    return { copies, margin };
  }

  function buildJobPrintHtml(job, margin) {
    const bundle = buildPrintBundle([job], margin);
    return { html: bundle.html, error: bundle.error, w: bundle.w, h: bundle.h, sheetCount: bundle.sheetCount };
  }

  function openPrintHtml(pageHtml, pageSizeMm, toastMsg) {
    const root = document.getElementById('doc-studio-print-root') || (() => {
      const el = document.createElement('div');
      el.id = 'doc-studio-print-root';
      document.body.appendChild(el);
      return el;
    })();
    root.hidden = false;
    root.innerHTML = pageHtml;
    root.style.display = 'block';
    const w = pageSizeMm?.[0] || 210;
    const h = pageSizeMm?.[1] || 297;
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
    toast(toastMsg || 'Abrindo a impressão… confira o papel no diálogo.');
  }

  function doPrint() {
    const tpl = templateById(state.templateId);
    if (!tpl) return;
    const { copies, margin } = readPrintControls();
    if (tpl.layout === 'ar-agenda' && state.fields.agendaPaper) {
      state.print.paper = state.fields.agendaPaper;
      saveStore({ print: state.print });
    }
    const job = {
      templateId: tpl.id,
      tpl: tplSnapshot(tpl),
      fields: { ...state.fields },
      copies
    };
    const built = buildPrintBundle([job], margin);
    if (built.error || !built.html) {
      toast(built.error || 'Nada para imprimir.');
      return;
    }
    const packNote = canPackFicha(tpl)
      ? (copies > 1 ? ` · ${built.sheetCount} folha(s) A4 deitada (2 por folha)` : ' · 1 folha A4 deitada')
      : '';
    openPrintHtml(built.html, [built.w, built.h], `Abrindo a impressão${packNote}…`);
  }

  function enqueueCurrent() {
    const tpl = templateById(state.templateId);
    if (!tpl) return;
    const { copies, margin } = readPrintControls();
    void margin;
    if (tpl.layout === 'ar-agenda' && state.fields.agendaPaper) {
      state.print.paper = state.fields.agendaPaper;
      saveStore({ print: state.print });
    }
    const counted = countSheetsForCurrent(tpl, state.fields, copies);
    if (counted.error || !counted.sheetCount) {
      toast(counted.error || 'Nada para enfileirar.');
      return;
    }
    const job = {
      id: 'q-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      addedAt: new Date().toISOString(),
      templateId: tpl.id,
      templateName: tpl.name,
      kind: tpl.kind,
      tpl: tplSnapshot(tpl),
      fields: { ...state.fields },
      copies,
      sheetCount: Math.round(counted.sheetCount / copies) || counted.sheetCount
    };
    const next = [...loadQueue(), job];
    saveQueue(next);
    const tot = queueTotals(next);
    toast(`Na fila: ${tot.jobs} item(ns) · ${tot.sheets} folha(s).`);
    state.screen = 'queue';
    render();
  }

  function doPrintQueue(jobs, clearAfter) {
    const list = jobs || loadQueue();
    if (!list.length) {
      toast('A fila está vazia.');
      return;
    }
    const margin = Math.max(0, Math.min(30, Number(state.print.marginMm || 0)));
    const built = buildPrintBundle(list, margin);
    if (built.error || !built.html) {
      toast(built.error || 'Item da fila inválido.');
      return;
    }
    openPrintHtml(built.html, [built.w, built.h], `Imprimindo lote: ${list.length} item(ns) · ${built.sheetCount} folha(s)…`);
    if (clearAfter) {
      saveQueue([]);
      setTimeout(() => { if (state.screen === 'queue') render(); }, 800);
    }
  }

  function syncFillFromForm(form) {
    if (!form) return;
    const tpl = templateById(state.templateId);
    const values = {};
    new FormData(form).forEach((v, k) => {
      if (k === 'serviceDay') return;
      values[k] = String(v);
    });
    if (tpl?.layout === 'ar-agenda') {
      const picked = Array.from(form.querySelectorAll('input[name="serviceDay"]:checked')).map((el) => el.value);
      const schedule = tpl.schedule || 'clinico';
      values.serviceDays = parseServiceDays(picked.join(','), schedule).join(',');
      form.querySelectorAll('.ds-weekday-chip').forEach((chip) => {
        const input = chip.querySelector('input[name="serviceDay"]');
        chip.classList.toggle('is-on', !!(input && input.checked));
      });
    }
    (tpl?.fields || []).forEach((f) => {
      if (values[f.key] === undefined) return;
      if (f.format === 'phone' || f.key === 'phone') values[f.key] = formatPhoneBr(values[f.key]);
      else if (f.format === 'cpf' || f.key === 'cpf') values[f.key] = formatCpf(values[f.key]);
    });
    const prevPeriod = state.fields.period;
    state.fields = values;
    if (tpl?.layout === 'ar-agenda' && values.agendaPaper) {
      state.print.paper = values.agendaPaper;
    }
    // Período muda quais horários de início aparecem (CLÍNICO/CIRURGIA)
    if (
      tpl?.layout === 'ar-agenda'
      && tpl.schedule !== 'orto'
      && values.period
      && values.period !== prevPeriod
    ) {
      render();
      return;
    }
    const daysEl = document.getElementById('ds-agenda-days');
    if (daysEl && tpl?.layout === 'ar-agenda') daysEl.innerHTML = agendaDaysSummaryHtml(values, tpl);
    const pad = document.getElementById('ds-live-pad');
    if (pad && tpl) {
      pad.innerHTML = tpl.layout === 'ar-agenda'
        ? agendaPreviewStackHtml(tpl, values, { id: 'ds-live-sheet', limit: 2 })
        : sheetWrapHtml(tpl, renderArtHtml(tpl, state.fields), 'ds-live-sheet');
    }
  }

  function onInput(e) {
    const el = e.target;
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) return;
    // Só no change (não no click/input): re-render no clique fechava o dropdown
    if (e.type === 'change' && (el.id === 'ds-preview-preset' || el.id === 'ds-preset-pick')) {
      const prev = state.activePresetId;
      if (el.value && el.value !== prev && setActivePreset(el.value)) {
        toast(`Predefinição “${activePreset().name}” ativa — tamanhos atualizados.`);
        render();
      }
      return;
    }
    if (!el.closest('#ds-fill-form')) return;
    const fmt = el.dataset.format || el.name;
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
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
      if (tpl.coverTitleDefault) state.fields.coverTitle = tpl.coverTitleDefault;
      if (tpl.layout === 'ar-cover' && !state.fields.year) state.fields.year = '2027';
      if (tpl.layout === 'ar-agenda') {
        const today = todayIso();
        if (!state.fields.dateFrom) state.fields.dateFrom = today;
        if (!state.fields.dateTo) state.fields.dateTo = today;
        if (!state.fields.period) state.fields.period = 'ambos';
        if (!state.fields.agendaPaper) state.fields.agendaPaper = 'A4';
        if (!state.fields.serviceDays) state.fields.serviceDays = defaultServiceDays(tpl.schedule || 'clinico');
        if (tpl.schedule !== 'orto') {
          if (!state.fields.patientsPerSlot) state.fields.patientsPerSlot = '1';
          if (!state.fields.startTimeManha) state.fields.startTimeManha = '08:00';
          if (!state.fields.startTimeTarde) state.fields.startTimeTarde = '13:30';
        }
        state.print.paper = state.fields.agendaPaper;
      }
      if (tpl.kind === 'doc') {
        state.print.paper = 'A4';
        if (!state.fields.dentist) state.fields.dentist = brandNow().doctor || 'Dr. Allan Roter';
      }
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
    if (action === 'queue-add') {
      enqueueCurrent();
      return;
    }
    if (action === 'queue-remove') {
      const id = btn.dataset.id;
      saveQueue(loadQueue().filter((j) => j.id !== id));
      toast('Item removido da fila.');
      render();
      return;
    }
    if (action === 'queue-clear') {
      if (!loadQueue().length) return;
      if (!confirm('Limpar toda a fila de impressão?')) return;
      saveQueue([]);
      toast('Fila limpa.');
      render();
      return;
    }
    if (action === 'queue-print-all') {
      doPrintQueue(loadQueue(), true);
      return;
    }
    if (action === 'queue-print-one') {
      const job = loadQueue().find((j) => j.id === btn.dataset.id);
      if (!job) return;
      doPrintQueue([job], false);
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
      const submitter = e.submitter;
      if (submitter && submitter.name) data[submitter.name] = submitter.value;
      const store = loadStore();
      const intent = data.intent === 'save-as' ? 'save-as' : 'save';
      const sizes = {};
      BUILTIN.filter((t) => t.kind === 'ficha' || t.kind === 'label').forEach((t) => {
        sizes[t.id] = {
          widthMm: Number(data[`size_${t.id}_w`]) || t.widthMm || 70,
          heightMm: Number(data[`size_${t.id}_h`]) || t.heightMm || 30,
          marginMm: Math.max(0, Math.min(30, Number(data[`size_${t.id}_m`]) || 5)),
          pack: data[`size_${t.id}_pack`] === PACK_A4_LAND_2 ? PACK_A4_LAND_2 : 'none'
        };
      });
      const printNext = {
        ...state.print,
        customW: Number(data.customW) || 70,
        customH: Number(data.customH) || 30,
        copies: Math.max(1, Math.min(20, Number(data.copies) || 1)),
        marginMm: Math.max(0, Math.min(30, Number(data.marginMm) || 0)),
        printerHint: data.printerHint === 'thermal' ? 'thermal' : 'laser',
        showClinic: data.showClinic !== '0',
        paper: state.print.paper || 'A4'
      };
      let presets = store.presets.slice();
      let activeId = store.activePresetId;
      if (intent === 'save-as') {
        const neu = normalizePreset({
          id: 'preset-' + Date.now().toString(36),
          name: String(data.presetName || 'Nova predefinição').trim() || 'Nova predefinição',
          orgName: data.orgName || '',
          brandDoctor: data.brandDoctor || BRAND.doctor,
          brandTagline: data.brandTagline || BRAND.tagline,
          sizes,
          print: printNext
        });
        presets.push(neu);
        activeId = neu.id;
      } else {
        const idx = presets.findIndex((p) => p.id === (data.activePresetId || store.activePresetId));
        const target = idx >= 0 ? presets[idx] : presets[0];
        const updated = normalizePreset({
          ...target,
          name: String(data.presetName || target.name).trim() || target.name,
          orgName: data.orgName || '',
          brandDoctor: data.brandDoctor || BRAND.doctor,
          brandTagline: data.brandTagline || BRAND.tagline,
          sizes: { ...target.sizes, ...sizes },
          print: printNext
        });
        if (idx >= 0) presets[idx] = updated;
        else presets = [updated];
        activeId = updated.id;
      }
      saveStore({
        presets,
        activePresetId: activeId,
        orgName: data.orgName || '',
        print: printNext
      });
      toast(intent === 'save-as' ? 'Nova predefinição salva e ativada.' : 'Predefinição salva. Prévia e impressão já usam esses tamanhos.');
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
    state.activePresetId = store.activePresetId;
    state.screen = 'home';
    const root = document.getElementById('doc-studio-root');
    if (!root) return;
    root.addEventListener('click', onClick);
    root.addEventListener('submit', onSubmit);
    root.addEventListener('input', onInput);
    root.addEventListener('change', onInput);
    render();
  }

  global.EtiquetaStudio = { render, state, allTemplates };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
