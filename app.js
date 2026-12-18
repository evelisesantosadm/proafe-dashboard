/* Cuidar de mim: lógica do aplicativo.
   Tudo é salvo no localStorage deste navegador, na chave "cuidar.v1". */
{
const KEY = 'cuidar.v1';

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const chave = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const data = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const somaDias = (k, n) => { const d = data(k); d.setDate(d.getDate() + n); return chave(d); };
const hoje = () => chave(new Date());
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const num = (n, c = 0) => Number(n).toLocaleString('pt-BR', {minimumFractionDigits: c, maximumFractionDigits: c});
const F = {
  longo: new Intl.DateTimeFormat('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'}),
  diaMes: new Intl.DateTimeFormat('pt-BR', {day: 'numeric', month: 'long'}),
  sem: new Intl.DateTimeFormat('pt-BR', {weekday: 'short'}),
  mesC: new Intl.DateTimeFormat('pt-BR', {month: 'short'}),
  completa: new Intl.DateTimeFormat('pt-BR', {day: '2-digit', month: '2-digit', year: 'numeric'}),
};
const fLongo = k => cap(F.longo.format(data(k)));
const fSem = k => F.sem.format(data(k)).replace('.', '');
const fData = k => k ? F.completa.format(data(k)) : 'Sem data';
const fH = h => {
  if (h == null) return '';
  let H = Math.floor(h), M = Math.round((h - H) * 60);
  if (M === 60) { H++; M = 0; }
  return M ? `${H}h${pad(M)}` : `${H}h`;
};
const ml = v => `${num(v)} ml`;

/* ---------- Listas fixas ---------- */
const HUMOR = ['', 'Muito mal', 'Mal', 'Neutro', 'Bem', 'Muito bem'];
const HUMOR_COR = ['', '#d0664c', '#e69a68', '#d3b462', '#7db58f', '#3f9468'];
const QUALIDADE = ['', 'Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima'];
const REFEICOES = ['Café da manhã', 'Lanche da manhã', 'Almoço', 'Lanche da tarde', 'Jantar', 'Ceia'];
const AVALIA = ['Leve', 'Equilibrada', 'Pesada'];
const AVALIA_COR = {Leve: 'var(--agua)', Equilibrada: 'var(--sage)', Pesada: 'var(--coral)'};
const SINTOMAS = ['Dor de cabeça', 'Cólica', 'Enjoo', 'Cansaço', 'Ansiedade', 'Dor nas costas', 'Azia', 'Insônia', 'Inchaço', 'Tontura', 'Alergia', 'Gripe ou resfriado'];
const INTENS = ['Leve', 'Moderada', 'Forte'];
const ESPEC = ['Clínico geral', 'Ginecologista', 'Dermatologista', 'Cardiologista', 'Oftalmologista', 'Endocrinologista', 'Dentista', 'Psicólogo(a)', 'Psiquiatra', 'Nutricionista', 'Ortopedista', 'Fisioterapia'];
const EXAMES = ['Hemograma', 'Glicemia', 'Colesterol', 'Tireoide (TSH)', 'Vitamina D', 'Ferritina', 'Urina', 'Papanicolau', 'Mamografia', 'Ultrassom', 'Eletrocardiograma', 'Raio X'];
const SIT = {consultas: ['Agendada', 'Realizada', 'Pendente'], exames: ['Agendado', 'Realizado', 'Pendente']};

/* ---------- Dados ---------- */
let memOk = true;
function norm(o) {
  o = o && typeof o === 'object' ? o : {};
  return {
    config: Object.assign({metaAgua: 2000, metaSono: 8, metaPeso: '', tema: '', ano: new Date().getFullYear(), ultimoBackup: ''}, o.config || {}),
    dias: o.dias && typeof o.dias === 'object' && !Array.isArray(o.dias) ? o.dias : {},
    consultas: Array.isArray(o.consultas) ? o.consultas : [],
    exames: Array.isArray(o.exames) ? o.exames : [],
    pesos: Array.isArray(o.pesos) ? o.pesos : [],
    exemplo: !!o.exemplo,
  };
}
function carregar() {
  try { const t = localStorage.getItem(KEY); return norm(t ? JSON.parse(t) : {}); }
  catch (e) { memOk = false; return norm({}); }
}
let S = carregar();
function salvar() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); memOk = true; }
  catch (e) { memOk = false; }
  avisos();
}
const dia = (k, criar) => S.dias[k] || (criar ? (S.dias[k] = {}) : null);
const temDados = () => Object.keys(S.dias).length || S.consultas.length || S.exames.length || S.pesos.length;

let desfazer = null;
function guardar() { desfazer = JSON.stringify(S); }

function sonoH(s) {
  if (!s || !s.deitar || !s.acordar) return null;
  const m = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
  let d = m(s.acordar) - m(s.deitar);
  if (d <= 0) d += 1440;
  return d / 60;
}
function semanaDe(k) {
  const dw = (data(k).getDay() + 6) % 7;
  const ini = somaDias(k, -dw);
  return Array.from({length: 7}, (_, i) => somaDias(ini, i));
}
const ordData = (a, b) => ((a.data || '9999') + (a.hora || '')).localeCompare((b.data || '9999') + (b.hora || ''));

/* ---------- Desenhos ---------- */
function face(n, s = 40) {
  const base = n < 3 ? 19 : 17, ctl = n < 3 ? 19 - (3 - n) * 3.2 : 17 + (n - 3) * 3.2;
  return `<svg class="face" width="${s}" height="${s}" viewBox="0 0 28 28" role="img" aria-label="${HUMOR[n]}"><circle cx="14" cy="14" r="13" fill="${HUMOR_COR[n]}"/><circle cx="10" cy="11.5" r="1.6" fill="#1c2a22"/><circle cx="18" cy="11.5" r="1.6" fill="#1c2a22"/><path d="M8.5 ${base} Q14 ${ctl} 19.5 ${base}" stroke="#1c2a22" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
}
function anel(p, s = 96) {
  const r = 40, C = 2 * Math.PI * r, q = Math.min(100, p);
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--agua-bg)" stroke-width="12"/>${q > 0 ? `<circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--agua)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * q / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ''}<text x="50" y="57" text-anchor="middle" class="anel-t">${Math.round(p)}%</text></svg>`;
}
function linkHtml(u) {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return `<div class="link-box"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Abrir arquivos</a></div>`;
  return `<div class="link-box"><span class="mut">Pasta no computador:</span> <code>${esc(u)}</code> <button type="button" class="lnk" data-act="copiar-texto" data-v="${esc(u)}">Copiar caminho</button></div>`;
}

/* ---------- Estado da tela ---------- */
const U = {view: 'inicio', aba: 'consultas', dia: hoje(), sem: hoje()};
const VIEWS = ['inicio', 'registrar', 'semana', 'consultas', 'exames', 'corpo', 'ajustes'];
const main = $('#main');

/* ---------- Início ---------- */
function vInicio() {
  const k = hoje(), d = dia(k) || {}, c = S.config;
  const h = sonoH(d.sono), agua = d.agua || 0, pa = agua / c.metaAgua * 100;
  const refs = d.refeicoes || [], sints = d.sintomas || [];
  const ano = String(c.ano);
  const consAno = S.consultas.filter(x => !x.data || x.data.startsWith(ano));
  const feitas = consAno.filter(x => x.situacao === 'Realizada').length;
  const agend = consAno.filter(x => x.situacao === 'Agendada').length;
  const pct = consAno.length ? Math.round(feitas / consAno.length * 100) : 0;
  const prox = S.consultas.filter(x => x.situacao === 'Agendada' && x.data && x.data >= k).sort(ordData)[0];
  const pesos = [...S.pesos].sort((a, b) => a.data.localeCompare(b.data));
  const peso = pesos.at(-1);
  const exPend = S.exames.filter(x => x.situacao !== 'Realizado').length;
  const exAt = S.exames.filter(x => x.atencao);
  const nv = d.humor?.nivel;

  const sem = semanaDe(k);
  const semHtml = sem.map(sk => {
    const sd = dia(sk) || {}, a = sd.agua || 0, hn = sd.humor?.nivel, sh = sonoH(sd.sono);
    return `<a class="sm-dia ${sk === k ? 'hoje' : ''}" href="#registrar" data-act="abrir-dia" data-k="${sk}" aria-label="${esc(fLongo(sk))}">
      <b>${fSem(sk)}</b>
      <span class="sm-barra" title="Água: ${ml(a)}"><i style="height:${Math.min(100, a / c.metaAgua * 100)}%"></i></span>
      ${hn ? face(hn, 26) : '<span class="sm-ponto" aria-hidden="true"></span>'}
      <span class="mut">${sh ? fH(sh) : ''}</span>
    </a>`;
  }).join('');

  return `
  <section class="dia-hero" aria-labelledby="t-dia">
    <div class="cab">
      <div><p class="mut peq">${esc(fLongo(k))}</p><h1 id="t-dia">Como está o seu dia</h1></div>
      <a class="btn" href="#registrar" data-act="abrir-dia" data-k="${k}">Registrar o dia</a>
    </div>
    <div class="hero-grid">
      <div class="tile agua">
        <h3>Água</h3>
        ${anel(pa)}
        <div class="bloco">
          <p><span class="grande">${num(agua)}</span> <span class="mut">de ${ml(c.metaAgua)}</span></p>
          <div class="acoes">
            <button type="button" class="btn mini sec" data-act="agua" data-k="${k}" data-v="200">+200 ml</button>
            <button type="button" class="btn mini sec" data-act="agua" data-k="${k}" data-v="300">+300 ml</button>
          </div>
        </div>
      </div>
      <div class="tile">
        <h3>Sono</h3>
        ${h ? `<p class="grande">${fH(h)}</p><p class="mut peq">${d.sono.qualidade ? 'Qualidade ' + QUALIDADE[d.sono.qualidade].toLowerCase() : 'Meta de ' + fH(c.metaSono)}</p>` : `<p class="mut">Ainda sem registro.</p><a href="#registrar" data-act="abrir-dia" data-k="${k}">Registrar sono</a>`}
      </div>
      <div class="tile">
        <h3>Humor</h3>
        ${nv ? `<div class="acoes">${face(nv, 44)}<b>${HUMOR[nv]}</b></div>` : `<p class="mut peq">Como você está?</p>`}
        <div class="faces">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${nv === n ? 'on' : ''}" data-act="humor" data-k="${k}" data-v="${n}" aria-label="${HUMOR[n]}" aria-pressed="${nv === n}">${face(n, 30)}</button>`).join('')}</div>
      </div>
      <div class="tile">
        <h3>Alimentação</h3>
        ${refs.length ? `<p class="grande">${refs.length}</p><p class="mut peq">${refs.length === 1 ? 'refeição registrada' : 'refeições registradas'}: ${esc(refs.map(r => r.tipo).join(', '))}</p>` : `<p class="mut">Nenhuma refeição registrada.</p>`}
      </div>
      <div class="tile">
        <h3>Sintomas</h3>
        ${sints.length ? `<div class="chips">${sints.map(s => `<span class="tag ${s.intensidade === 'Forte' ? 'coral' : ''}">${esc(s.nome)} · ${esc(s.intensidade.toLowerCase())}</span>`).join('')}</div>` : `<p class="mut">Nenhum sintoma hoje.</p>`}
      </div>
    </div>
  </section>

  <section class="card" aria-labelledby="t-sem">
    <div class="card-cab"><h2 id="t-sem">Minha semana</h2><a href="#semana" data-act="sem-hoje">Ver detalhes</a></div>
    <div class="semana-mini">${semHtml}</div>
    <div class="legenda-sm"><span><i></i>Água em relação à meta</span><span>Rosto: humor do dia</span><span>Número: horas de sono</span></div>
  </section>

  <section class="tema" aria-label="Meu ano">
    <div>
      <p class="mut">${esc(ano)}</p>
      <h2>${c.tema ? esc(c.tema) : `${esc(ano)} vai ser o meu ano de cuidar de mim.`}</h2>
      ${c.tema ? '' : '<p class="peq" style="margin-top:6px"><a href="#ajustes">Escrever o meu tema do ano</a></p>'}
    </div>
    <div class="pct"><b>${pct}%</b><span>das consultas do ano feitas</span></div>
  </section>

  <div class="stats">
    ${prox ? `<a class="stat destaque" href="#consultas"><small>Próxima consulta</small><b>${esc(prox.especialidade)}</b><span>${fData(prox.data)}${prox.hora ? ' às ' + esc(prox.hora) : ''}</span></a>`
      : `<a class="stat destaque" href="#consultas"><small>Próxima consulta</small><b>Nenhuma</b><span>Agende e registre aqui</span></a>`}
    <a class="stat" href="#consultas"><small>Consultas em ${esc(ano)}</small><b>${feitas}/${consAno.length}</b><span>${agend} ${agend === 1 ? 'agendada' : 'agendadas'}</span></a>
    <a class="stat" href="#corpo"><small>Peso atual</small><b>${peso ? num(peso.kg, 1) + ' kg' : 'Sem registro'}</b><span>${c.metaPeso ? 'meta ' + num(c.metaPeso, 1) + ' kg' : 'sem meta definida'}</span></a>
    <a class="stat" href="#exames"><small>Exames para fazer</small><b>${exPend}</b><span>${exAt.length} ${exAt.length === 1 ? 'resultado pede' : 'resultados pedem'} atenção</span></a>
  </div>

  ${exAt.length ? `<section class="card"><div class="card-cab"><h2>Resultados que pedem atenção</h2><a href="#exames">Ver exames</a></div>
    <ul class="lista">${exAt.map(x => `<li><span><span class="t">${esc(x.tipo)}</span> <span class="mut peq">${fData(x.data)}</span></span><span class="tag coral">Atenção</span>${x.obs ? `<p class="mut peq">${esc(x.obs)}</p>` : ''}</li>`).join('')}</ul></section>` : ''}
  <p class="rodape">Este app ajuda a organizar suas informações e não substitui a orientação de um profissional de saúde.</p>`;
}

/* ---------- Registrar ---------- */
function refeicaoPadrao() {
  const h = new Date().getHours();
  return h < 10 ? REFEICOES[0] : h < 12 ? REFEICOES[1] : h < 15 ? REFEICOES[2] : h < 18 ? REFEICOES[3] : h < 22 ? REFEICOES[4] : REFEICOES[5];
}
function vRegistrar() {
  const k = U.dia, d = dia(k) || {}, c = S.config;
  const s = d.sono || {}, h = sonoH(s), agua = d.agua || 0, hm = d.humor || {};
  const refs = d.refeicoes || [], sints = d.sintomas || [];
  const nomes = new Set(sints.map(x => x.nome));
  const ehHoje = k === hoje();
  return `
  <div class="cab">
    <div><h1>Registro do dia</h1><p class="mut">${esc(fLongo(k))}${ehHoje ? ' (hoje)' : ''}</p></div>
    <div class="dia-nav">
      <button type="button" class="ic" data-act="dia" data-v="-1" aria-label="Dia anterior">‹</button>
      <input type="date" id="r-data" value="${k}" max="${hoje()}" aria-label="Escolher data">
      <button type="button" class="ic" data-act="dia" data-v="1" aria-label="Próximo dia" ${ehHoje ? 'disabled' : ''}>›</button>
      ${ehHoje ? '' : '<button type="button" class="btn sec mini" data-act="dia-hoje">Hoje</button>'}
    </div>
  </div>
  <div class="reg-grid">
    <section class="card">
      <h2>Sono</h2>
      <p class="sub">A noite que terminou na manhã deste dia.</p>
      <div class="bloco">
        <div class="linha2">
          <label>Dormi às<input type="time" id="r-deitar" value="${esc(s.deitar || '')}"></label>
          <label>Acordei às<input type="time" id="r-acordar" value="${esc(s.acordar || '')}"></label>
        </div>
        ${h ? `<p><span class="grande">${fH(h)}</span> <span class="mut">de sono${h >= c.metaSono ? ', meta atingida' : ', meta de ' + fH(c.metaSono)}</span></p>` : ''}
        <p class="peq mut"><b>Qualidade do sono</b></p>
        <div class="seg">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${s.qualidade === n ? 'on' : ''}" aria-pressed="${s.qualidade === n}" data-act="qual" data-v="${n}">${QUALIDADE[n]}</button>`).join('')}</div>
      </div>
    </section>

    <section class="card">
      <h2>Água</h2>
      <p class="sub">Meta diária de ${ml(c.metaAgua)}.</p>
      <div class="bloco">
        <div class="agua-linha">${anel(agua / c.metaAgua * 100, 100)}<p><span class="grande">${num(agua)}</span> <span class="mut">ml</span></p></div>
        <div class="acoes">
          ${[150, 200, 300, 500].map(v => `<button type="button" class="btn sec mini" data-act="agua" data-v="${v}">+${v} ml</button>`).join('')}
          <button type="button" class="btn sec mini" data-act="agua" data-v="-200" ${agua ? '' : 'disabled'}>−200 ml</button>
        </div>
        <label>Total do dia (ml)<input type="number" id="r-agua" inputmode="numeric" min="0" step="50" value="${agua || ''}" placeholder="0"></label>
      </div>
    </section>

    <section class="card">
      <h2>Humor</h2>
      <div class="bloco">
        <div class="humor-escolha">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${hm.nivel === n ? 'on' : ''}" aria-pressed="${hm.nivel === n}" data-act="humor" data-v="${n}">${face(n, 36)}<span>${HUMOR[n]}</span></button>`).join('')}</div>
        <label>Observação (opcional)<textarea id="r-humor-nota" placeholder="O que influenciou o seu humor hoje?">${esc(hm.nota || '')}</textarea></label>
      </div>
    </section>

    <section class="card">
      <h2>Alimentação</h2>
      <div class="bloco">
        ${refs.length ? `<ul class="lista">${refs.map(r => `<li><span><span class="t">${esc(r.tipo)}</span> <span class="tag ${r.avaliacao === 'Pesada' ? 'coral' : r.avaliacao === 'Leve' ? 'neutra' : ''}">${esc(r.avaliacao)}</span></span><button type="button" class="lnk perigo" data-act="ref-del" data-id="${esc(r.id)}">Excluir</button><p>${esc(r.texto)}</p></li>`).join('')}</ul>` : '<p class="mut">Nenhuma refeição registrada neste dia.</p>'}
        <form id="f-ref" class="bloco" autocomplete="off">
          <label>Refeição<select id="r-ref-tipo">${REFEICOES.map(t => `<option ${t === refeicaoPadrao() ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
          <label>O que comi<input id="r-ref-texto" placeholder="Ex.: arroz, feijão, frango e salada"></label>
          <div class="seg" role="radiogroup" aria-label="Como foi a refeição">${AVALIA.map((a, i) => `<label><input type="radio" name="av" id="r-av-${i}" value="${a}" ${i === 1 ? 'checked' : ''}>${a}</label>`).join('')}</div>
          <div><button class="btn">Adicionar refeição</button></div>
        </form>
      </div>
    </section>

    <section class="card">
      <h2>Sintomas</h2>
      <div class="bloco">
        ${sints.length ? `<ul class="lista">${sints.map(x => `<li class="sint-item"><span class="t">${esc(x.nome)}</span><button type="button" class="lnk perigo" data-act="sint-del" data-id="${esc(x.id)}">Remover</button>
          <div class="seg" aria-label="Intensidade">${INTENS.map(i => `<button type="button" class="${x.intensidade === i ? 'on' : ''}" aria-pressed="${x.intensidade === i}" data-act="sint-int" data-id="${esc(x.id)}" data-v="${i}">${i}</button>`).join('')}</div></li>`).join('')}</ul>` : '<p class="mut">Nenhum sintoma registrado. Toque em um item abaixo para adicionar.</p>'}
        <div class="chips">${SINTOMAS.filter(n => !nomes.has(n)).map(n => `<button type="button" class="chip add" data-act="sint-add" data-v="${esc(n)}">${esc(n)}</button>`).join('')}</div>
        <form id="f-sint" class="acoes" autocomplete="off">
          <input id="r-sint-novo" placeholder="Outro sintoma" aria-label="Outro sintoma" style="flex:1 1 180px">
          <button class="btn sec">Adicionar</button>
        </form>
      </div>
    </section>

    <section class="card">
      <h2>Anotações do dia</h2>
      <label>Algo que queira lembrar (remédios, ciclo, atividade física, consultas)<textarea id="r-obs" placeholder="Escreva livremente">${esc(d.obs || '')}</textarea></label>
    </section>
  </div>`;
}

/* ---------- Semana ---------- */
function grafico(dias, vals, max, meta, fmt, cls) {
  const metaL = meta ? `<div class="meta-l" style="bottom:${Math.min(100, meta / max * 100)}%"><span>Meta ${fmt(meta)}</span></div>` : '';
  return `<div class="grafico"><div class="plot">${metaL}${dias.map((k, i) => {
    const v = vals[i] || 0;
    return `<div class="barra-w"><span>${v ? fmt(v) : ''}</span><div class="barra ${cls} ${meta && v >= meta ? 'ok' : ''}" style="height:${Math.min(100, v / max * 100)}%"></div></div>`;
  }).join('')}</div><div class="eixo">${dias.map(k => `<span>${fSem(k)}</span>`).join('')}</div></div>`;
}
function vSemana() {
  const c = S.config, dias = semanaDe(U.sem), ds = dias.map(k => dia(k) || {});
  const atual = dias.includes(hoje());
  const sono = ds.map(d => sonoH(d.sono)), agua = ds.map(d => d.agua || 0), hum = ds.map(d => d.humor?.nivel || 0);
  const media = a => { const v = a.filter(x => x); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };
  const mS = media(sono), mA = media(agua), mH = media(hum);
  const reg = ds.filter(d => Object.keys(d).length).length;
  const okA = agua.filter(v => v >= c.metaAgua).length, okS = sono.filter(v => v && v >= c.metaSono).length;
  const sint = {};
  ds.forEach(d => (d.sintomas || []).forEach(s => { const o = sint[s.nome] ||= {n: 0, forte: 0}; o.n++; if (s.intensidade === 'Forte') o.forte++; }));
  const sintL = Object.entries(sint).sort((a, b) => b[1].n - a[1].n);
  const av = {Leve: 0, Equilibrada: 0, Pesada: 0}; let totR = 0;
  ds.forEach(d => (d.refeicoes || []).forEach(r => { av[r.avaliacao] = (av[r.avaliacao] || 0) + 1; totR++; }));
  const notas = dias.map((k, i) => ({k, t: [ds[i].humor?.nota, ds[i].obs].filter(Boolean).join(' · ')})).filter(x => x.t);
  const ini = data(dias[0]), fim = data(dias[6]);
  const faixa = ini.getMonth() === fim.getMonth() ? `${ini.getDate()} a ${F.diaMes.format(fim)}` : `${F.diaMes.format(ini)} a ${F.diaMes.format(fim)}`;
  const maxS = Math.max(10, c.metaSono + 2, ...sono.filter(Boolean)), maxA = Math.max(c.metaAgua * 1.25, ...agua);

  return `
  <div class="cab">
    <div><h1>Minha semana</h1><p class="mut">${esc(faixa)}${atual ? ' (esta semana)' : ''}</p></div>
    <div class="dia-nav">
      <button type="button" class="ic" data-act="sem" data-v="-1" aria-label="Semana anterior">‹</button>
      <button type="button" class="ic" data-act="sem" data-v="1" aria-label="Próxima semana" ${atual ? 'disabled' : ''}>›</button>
      ${atual ? '' : '<button type="button" class="btn sec mini" data-act="sem-hoje">Esta semana</button>'}
    </div>
  </div>
  <div class="resumo">
    <div class="stat"><small>Sono médio</small><b>${mS ? fH(mS) : 'Sem registro'}</b><span>meta de ${fH(c.metaSono)}</span></div>
    <div class="stat"><small>Água por dia</small><b>${mA ? ml(Math.round(mA / 10) * 10) : 'Sem registro'}</b><span>meta de ${ml(c.metaAgua)}</span></div>
    <div class="stat"><small>Humor médio</small>${mH ? `<div class="acoes">${face(Math.round(mH), 34)}<b>${HUMOR[Math.round(mH)]}</b></div>` : '<b>Sem registro</b>'}</div>
    <div class="stat"><small>Dias registrados</small><b>${reg} de 7</b><span>${reg === 7 ? 'semana completa' : 'continue registrando'}</span></div>
  </div>
  <section class="card"><h2>Metas da semana</h2><div class="metas">
    <div class="meta-row"><div><span>Água na meta</span><span>${okA} de 7 dias</span></div><div class="trilho"><i style="width:${okA / 7 * 100}%"></i></div></div>
    <div class="meta-row"><div><span>Sono de ${fH(c.metaSono)} ou mais</span><span>${okS} de 7 dias</span></div><div class="trilho"><i style="width:${okS / 7 * 100}%"></i></div></div>
  </div></section>
  <div class="duas">
    <section class="card"><h2>Sono</h2>${grafico(dias, sono, maxS, c.metaSono, fH, 'sono')}</section>
    <section class="card"><h2>Água</h2>${grafico(dias, agua, maxA, c.metaAgua, v => v >= 1000 ? num(v / 1000, 1) + ' L' : v + '', '')}</section>
  </div>
  <section class="card"><h2>Humor</h2>
    <div class="humor-linha">${dias.map((k, i) => hum[i] ? face(hum[i], 34) : '<span class="sm-ponto" aria-label="Sem registro"></span>').join('')}</div>
    <div class="eixo" style="margin-top:6px">${dias.map(k => `<span>${fSem(k)}</span>`).join('')}</div>
  </section>
  <div class="duas">
    <section class="card"><h2>Sintomas mais frequentes</h2>
      ${sintL.length ? `<div class="bloco">${sintL.map(([n, o]) => `<div class="hbar"><span>${esc(n)}</span><div class="trilho"><i style="width:${o.n / 7 * 100}%"></i></div><span class="peq">${o.n} ${o.n === 1 ? 'dia' : 'dias'}${o.forte ? ` · ${o.forte} forte` : ''}</span></div>`).join('')}</div>` : '<p class="vazio">Nenhum sintoma nesta semana.</p>'}
    </section>
    <section class="card"><h2>Alimentação</h2>
      ${totR ? `<p style="margin-bottom:10px"><span class="grande">${totR}</span> <span class="mut">refeições registradas</span></p>
      <div class="empilhada">${AVALIA.map(a => av[a] ? `<i style="width:${av[a] / totR * 100}%;background:${AVALIA_COR[a]}" title="${a}: ${av[a]}"></i>` : '').join('')}</div>
      <div class="leg">${AVALIA.map(a => `<span><b style="background:${AVALIA_COR[a]}"></b>${a}: ${av[a]}</span>`).join('')}</div>` : '<p class="vazio">Nenhuma refeição nesta semana.</p>'}
    </section>
  </div>
  ${notas.length ? `<section class="card"><h2>Anotações da semana</h2><ul class="notas">${notas.map(x => `<li><small>${esc(fLongo(x.k))}</small><span>${esc(x.t)}</span></li>`).join('')}</ul></section>` : ''}`;
}

/* ---------- Consultas e exames ---------- */
function itemHtml(col, x) {
  const ehC = col === 'consultas', titulo = ehC ? x.especialidade : x.tipo;
  const sit = x.situacao, feito = sit === SIT[col][1];
  const dt = x.data ? data(x.data) : null;
  const txt = [titulo, x.profissional, x.obs, sit].join(' ').toLowerCase();
  return `<article class="item ${x.atencao ? 'atencao' : ''}" data-txt="${esc(txt)}">
    ${dt ? `<div class="data-bloco"><b>${dt.getDate()}</b><span>${F.mesC.format(dt).replace('.', '')} ${String(dt.getFullYear()).slice(2)}</span></div>` : '<div class="data-bloco sem">Sem data</div>'}
    <div class="item-c">
      <h3>${esc(titulo)}</h3>
      <div class="tags"><span class="tag ${feito ? '' : sit === 'Pendente' ? 'coral' : 'neutra'}">${esc(sit)}</span>${x.atencao ? '<span class="tag coral">Resultado pede atenção</span>' : ''}${x.data ? `<span class="mut peq">${fData(x.data)}${x.hora ? ' às ' + esc(x.hora) : ''}</span>` : ''}</div>
      ${x.profissional ? `<p class="peq">${esc(x.profissional)}</p>` : ''}
      ${x.obs ? `<p class="peq mut">${esc(x.obs)}</p>` : ''}
      ${linkHtml(x.link)}
      <div class="acoes">
        ${feito ? '' : `<button type="button" class="lnk" data-act="feito" data-col="${col}" data-id="${esc(x.id)}">Marcar como ${ehC ? 'realizada' : 'realizado'}</button>`}
        <button type="button" class="lnk" data-act="editar" data-col="${col}" data-id="${esc(x.id)}">Editar</button>
        <button type="button" class="lnk perigo" data-act="excluir" data-col="${col}" data-id="${esc(x.id)}">Excluir</button>
      </div>
    </div>
  </article>`;
}
function vCuidados() {
  const col = U.aba, ehC = col === 'consultas', [sA, sR, sP] = SIT[col];
  const L = S[col];
  const grupos = [
    [ehC ? 'Agendadas' : 'Agendados', L.filter(x => x.situacao === sA).sort(ordData)],
    ['Pendentes', L.filter(x => x.situacao === sP).sort(ordData)],
    [ehC ? 'Realizadas' : 'Realizados', L.filter(x => x.situacao === sR).sort((a, b) => ordData(b, a))],
  ];
  return `
  <div class="cab"><h1>Consultas e exames</h1>
    <button type="button" class="btn" data-act="novo" data-col="${col}">${ehC ? 'Nova consulta' : 'Novo exame'}</button></div>
  <div class="ferramentas">
    <nav class="abas" aria-label="Tipo"><a href="#consultas" class="${ehC ? 'on' : ''}">Consultas (${S.consultas.length})</a><a href="#exames" class="${ehC ? '' : 'on'}">Exames (${S.exames.length})</a></nav>
    ${L.length ? `<input type="search" id="busca" placeholder="Buscar ${ehC ? 'consulta' : 'exame'}" aria-label="Buscar">` : ''}
  </div>
  ${L.length ? grupos.filter(g => g[1].length).map(([t, it]) => `<section class="grupo"><h2>${t}</h2>${it.map(x => itemHtml(col, x)).join('')}</section>`).join('')
    : `<div class="card vazio"><p>Nenhum${ehC ? 'a consulta registrada' : ' exame registrado'} ainda.</p><p class="peq">Guarde data, profissional, situação e o link da pasta com pedidos, receitas e resultados.</p></div>`}
  <p class="dica"><b>Sobre os links:</b> links do Google Drive (ou de outro serviço na internet) abrem direto daqui. Caminhos de pastas do computador ficam guardados, mas o navegador não permite abri-los por um clique: use “Copiar caminho” e cole no explorador de arquivos.</p>`;
}
function abrirForm(col, id) {
  const ehC = col === 'consultas', x = (id && S[col].find(i => i.id === id)) || {};
  const dlg = $('#dlg');
  dlg.innerHTML = `<form id="f-item" data-col="${col}" data-id="${esc(id || '')}" autocomplete="off">
    <h2>${id ? 'Editar' : ehC ? 'Nova consulta' : 'Novo exame'}</h2>
    <label>${ehC ? 'Especialidade' : 'Exame'}<input id="i-titulo" list="i-lista" required value="${esc(ehC ? x.especialidade : x.tipo)}" placeholder="${ehC ? 'Ex.: Clínico geral' : 'Ex.: Hemograma'}"></label>
    <datalist id="i-lista">${(ehC ? ESPEC : EXAMES).map(e => `<option value="${esc(e)}">`).join('')}</datalist>
    <div class="linha2"><label>Data<input type="date" id="i-data" value="${esc(x.data || '')}"></label><label>Horário<input type="time" id="i-hora" value="${esc(x.hora || '')}"></label></div>
    <label>${ehC ? 'Profissional ou clínica' : 'Laboratório ou clínica'}<input id="i-prof" value="${esc(x.profissional || '')}"></label>
    <label>Situação<select id="i-sit">${SIT[col].map(s => `<option ${s === (x.situacao || SIT[col][0]) ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
    ${ehC ? '' : `<label class="chk"><input type="checkbox" id="i-atencao" ${x.atencao ? 'checked' : ''}>Resultado pede atenção</label>`}
    <label>Link da pasta ou do Drive<input id="i-link" inputmode="url" value="${esc(x.link || '')}" placeholder="https://drive.google.com/..."></label>
    <label>Observações<textarea id="i-obs" placeholder="${ehC ? 'Orientações, remédios, próximos passos' : 'Valores alterados, o que levar para o médico'}">${esc(x.obs || '')}</textarea></label>
    <div class="acoes"><button class="btn">Salvar</button><button type="button" class="btn sec" data-act="fechar">Cancelar</button></div>
  </form>`;
  dlg.showModal();
}
function confirmar(msg, ok) {
  return new Promise(res => {
    const dlg = $('#dlg');
    dlg.innerHTML = `<div class="dlg-c"><p>${esc(msg)}</p><div class="acoes"><button type="button" class="btn perigo" id="c-s">${esc(ok)}</button><button type="button" class="btn sec" id="c-n">Cancelar</button></div></div>`;
    let feito = false;
    const fim = v => { if (feito) return; feito = true; if (dlg.open) dlg.close(); res(v); };
    $('#c-s').onclick = () => fim(true);
    $('#c-n').onclick = () => fim(false);
    dlg.onclose = () => fim(false);
    dlg.showModal();
  });
}

/* ---------- Corpo ---------- */
function vCorpo() {
  const c = S.config, P = [...S.pesos].sort((a, b) => a.data.localeCompare(b.data));
  const at = P.at(-1), ant = P.at(-2), pri = P[0];
  const dif = (a, b) => { const v = a - b; return `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(Math.abs(v), 1)} kg`; };
  return `
  <div class="cab"><h1>Corpo</h1></div>
  <div class="peso-top">
    <section class="card">
      <h2>Peso</h2>
      ${at ? `<p class="grande" style="font-size:44px">${num(at.kg, 1)} kg</p>
        <p class="mut">Registrado em ${fData(at.data)}</p>
        <ul class="lista" style="margin-top:12px">
          ${ant ? `<li><span>Desde o registro anterior</span><b>${dif(at.kg, ant.kg)}</b></li>` : ''}
          ${P.length > 2 ? `<li><span>Desde ${fData(pri.data)}</span><b>${dif(at.kg, pri.kg)}</b></li>` : ''}
          ${c.metaPeso ? `<li><span>Meta de ${num(c.metaPeso, 1)} kg</span><b>${Math.abs(at.kg - c.metaPeso) < 0.05 ? 'atingida' : 'faltam ' + num(Math.abs(at.kg - c.metaPeso), 1) + ' kg'}</b></li>` : ''}
        </ul>` : '<p class="mut">Nenhum peso registrado ainda.</p>'}
      <form id="f-peso" class="bloco" style="margin-top:16px" autocomplete="off">
        <div class="linha2"><label>Data<input type="date" id="p-data" value="${hoje()}" max="${hoje()}" required></label>
        <label>Peso (kg)<input type="number" id="p-kg" inputmode="decimal" step="0.1" min="20" max="400" required placeholder="Ex.: 68,5"></label></div>
        <div><button class="btn">Registrar peso</button></div>
        ${c.metaPeso ? '' : '<p class="peq"><a href="#ajustes">Definir uma meta de peso</a></p>'}
      </form>
    </section>
    <section class="card"><h2>Evolução</h2>
      ${P.length ? '<svg id="g-peso" role="img" aria-label="Gráfico da evolução do peso"></svg>' : '<p class="vazio">O gráfico aparece a partir do primeiro registro.</p>'}
    </section>
  </div>
  ${P.length ? `<section class="card"><h2>Histórico</h2><ul class="lista">${[...P].reverse().map(p => `<li><span><b>${num(p.kg, 1)} kg</b> <span class="mut peq">${fData(p.data)}</span></span><button type="button" class="lnk perigo" data-act="peso-del" data-id="${esc(p.id)}">Excluir</button></li>`).join('')}</ul></section>` : ''}`;
}
let roPeso = null;
function desenhaPeso() {
  const svg = $('#g-peso'); if (!svg) return;
  const P = [...S.pesos].sort((a, b) => a.data.localeCompare(b.data));
  const W = svg.clientWidth || 300, H = 220, l = 44, r = 16, t = 20, b = 28;
  const meta = +S.config.metaPeso || null;
  const ks = P.map(p => p.kg).concat(meta ? [meta] : []);
  let mn = Math.min(...ks), mx = Math.max(...ks);
  if (mx - mn < 2) { const m = (mx + mn) / 2; mn = m - 1; mx = m + 1; }
  mn -= 0.3; mx += 0.3;
  const t0 = data(P[0].data).getTime(), t1 = data(P.at(-1).data).getTime();
  const X = p => P.length < 2 ? (l + W - r) / 2 : l + (data(p.data).getTime() - t0) / (t1 - t0 || 1) * (W - l - r);
  const Y = v => t + (mx - v) / (mx - mn) * (H - t - b);
  const ticks = [mn + 0.3, (mn + mx) / 2, mx - 0.3];
  let g = ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${l - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v, 1)}</text>`).join('');
  if (meta) g += `<line x1="${l}" x2="${W - r}" y1="${Y(meta)}" y2="${Y(meta)}" stroke="var(--coral)" stroke-width="2" stroke-dasharray="6 5"/><text x="${W - r}" y="${Y(meta) - 6}" text-anchor="end" style="fill:var(--coral);font-weight:700">Meta ${num(meta, 1)}</text>`;
  if (P.length > 1) g += `<polyline points="${P.map(p => `${X(p).toFixed(1)},${Y(p.kg).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--sage)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += P.map(p => `<circle cx="${X(p)}" cy="${Y(p.kg)}" r="4.5" fill="var(--card)" stroke="var(--sage)" stroke-width="2.5"><title>${fData(p.data)}: ${num(p.kg, 1)} kg</title></circle>`).join('');
  const ult = P.at(-1);
  g += `<text class="lbl" x="${Math.min(X(ult), W - r)}" y="${Y(ult.kg) - 10}" text-anchor="${P.length > 1 ? 'end' : 'middle'}">${num(ult.kg, 1)} kg</text>`;
  g += `<text x="${l}" y="${H - 6}">${fData(P[0].data)}</text>`;
  if (P.length > 1) g += `<text x="${W - r}" y="${H - 6}" text-anchor="end">${fData(ult.data)}</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = g;
}

/* ---------- Ajustes ---------- */
function vAjustes() {
  const c = S.config;
  const ub = c.ultimoBackup ? `Último backup em ${fData(c.ultimoBackup)}.` : 'Você ainda não fez nenhum backup.';
  return `
  <div class="cab"><h1>Ajustes</h1></div>
  <div class="ajustes">
    <section class="card"><h2>Minhas metas</h2><div class="campos">
      <label>Água por dia (ml)<input type="number" id="a-agua" inputmode="numeric" min="250" step="50" value="${c.metaAgua}"></label>
      <label>Horas de sono por noite<input type="number" id="a-sono" inputmode="decimal" min="4" max="12" step="0.5" value="${c.metaSono}"></label>
      <label>Meta de peso (kg, opcional)<input type="number" id="a-peso" inputmode="decimal" step="0.1" value="${esc(c.metaPeso)}"></label>
    </div></section>
    <section class="card"><h2>Meu ano</h2><div class="campos">
      <label>Ano acompanhado<input type="number" id="a-ano" inputmode="numeric" min="2000" max="2100" value="${esc(c.ano)}"></label>
      <label>Tema do ano<input id="a-tema" value="${esc(c.tema)}" placeholder="Ex.: ${esc(c.ano)} vai ser o meu ano de cuidar do meu corpo."></label>
      <p class="peq mut">O percentual da tela inicial conta as consultas deste ano marcadas como realizadas.</p>
    </div></section>
    <section class="card"><h2>Backup dos dados</h2><div class="campos">
      <p>Seus registros ficam guardados apenas neste navegador. Se você limpar os dados do navegador ou trocar de aparelho, eles se perdem. Faça um backup com frequência.</p>
      <p class="peq mut">${ub}</p>
      <div class="acoes">
        <button type="button" class="btn" data-act="exportar">Baixar backup</button>
        <button type="button" class="btn sec" data-act="copiar">Copiar backup</button>
      </div>
      <p class="peq mut">Para levar os dados a outro aparelho, abra o app lá e importe o arquivo ou o texto copiado.</p>
      <div class="acoes">
        <label class="btn sec" for="imp-arq" style="color:var(--sage)">Importar arquivo</label>
        <input type="file" id="imp-arq" accept=".json,application/json,text/plain" hidden>
        <button type="button" class="btn sec" data-act="colar">Colar backup</button>
      </div>
    </div></section>
    <section class="card"><h2>Dados</h2><div class="campos">
      ${S.exemplo ? '<p>Você está vendo dados de exemplo.</p><div><button type="button" class="btn perigo" data-act="apagar-tudo">Apagar exemplos e começar</button></div>'
        : `${temDados() ? '' : '<p class="peq mut">Quer ver como o app fica preenchido? Carregue exemplos e apague quando quiser.</p><div><button type="button" class="btn sec" data-act="exemplo">Carregar dados de exemplo</button></div>'}
        <p class="peq mut">Apagar tudo remove todos os registros deste navegador.</p><div><button type="button" class="btn perigo" data-act="apagar-tudo">Apagar todos os dados</button></div>`}
    </div></section>
  </div>
  <p class="rodape">Este app ajuda a organizar suas informações e não substitui a orientação de um profissional de saúde.</p>`;
}

/* ---------- Backup ---------- */
let dl = null;
try { window.claude?.use?.('downloads')?.then(x => { dl = x; }, () => {}); } catch (e) {}
const marcaBackup = () => { S.config.ultimoBackup = hoje(); salvar(); };
const textoBackup = () => JSON.stringify({app: 'cuidar-de-mim', versao: 1, ...S}, null, 2);
async function exportar() {
  const txt = textoBackup(), nome = `cuidar-de-mim-backup-${hoje()}.json`;
  if (dl) {
    try { await dl.save({filename: nome, data: txt}); marcaBackup(); render(); toast('Backup salvo.'); }
    catch (e) { toast('O arquivo não foi salvo. Use “Copiar backup”.'); }
    return;
  }
  try {
    const u = URL.createObjectURL(new Blob([txt], {type: 'application/json'}));
    const a = document.createElement('a'); a.href = u; a.download = nome;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 3000);
    marcaBackup(); render();
    toast('Backup baixado. Se nada aconteceu, use “Copiar backup”.');
  } catch (e) { toast('Não foi possível baixar. Use “Copiar backup”.'); }
}
function copiarBackup() {
  const txt = textoBackup();
  const mostrar = () => {
    const dlg = $('#dlg');
    dlg.innerHTML = `<div class="dlg-c"><h2>Copie o seu backup</h2><p class="peq">Selecione todo o texto abaixo, copie e guarde em uma nota ou e-mail para você.</p><textarea readonly style="min-height:220px">${esc(txt)}</textarea><div><button type="button" class="btn" data-act="fechar">Fechar</button></div></div>`;
    dlg.showModal(); const ta = $('textarea', dlg); ta.focus(); ta.select();
    marcaBackup();
  };
  try {
    navigator.clipboard.writeText(txt).then(() => { marcaBackup(); render(); toast('Backup copiado. Cole em uma nota ou e-mail para guardar.'); }, mostrar);
  } catch (e) { mostrar(); }
}
async function importarTexto(txt) {
  let o;
  try { o = JSON.parse(txt); } catch (e) { toast('Esse conteúdo não é um backup válido.'); return false; }
  if (!o || typeof o !== 'object' || !(o.dias || o.consultas || o.exames || o.pesos)) { toast('Esse conteúdo não é um backup do Cuidar de mim.'); return false; }
  if (temDados() && !(await confirmar('Importar este backup vai substituir os dados atuais deste navegador. Deseja continuar?', 'Importar'))) return false;
  guardar();
  delete o.app; delete o.versao;
  S = norm(o); salvar(); render(); toast('Backup importado.', true);
  return true;
}

/* ---------- Exemplo ---------- */
function exemplo() {
  const t = hoje(), o = norm({exemplo: true});
  for (let i = 13; i >= 0; i--) {
    const k = somaDias(t, -i);
    o.dias[k] = {
      sono: {deitar: ['22:45', '23:30', '00:10', '23:00', '22:30'][i % 5], acordar: ['06:40', '07:00', '07:15', '06:30', '07:20'][i % 5], qualidade: [4, 3, 2, 4, 5][i % 5]},
      agua: i === 0 ? 1000 : [1800, 1400, 2200, 2000, 1100, 2500, 1600][i % 7],
      humor: {nivel: [4, 3, 2, 4, 5, 3, 4][i % 7], nota: i === 2 ? 'Dia corrido no trabalho.' : ''},
      refeicoes: [
        {id: uid(), tipo: 'Café da manhã', texto: 'Pão integral, ovo mexido e café', avaliacao: 'Equilibrada'},
        {id: uid(), tipo: 'Almoço', texto: 'Arroz, feijão, frango grelhado e salada', avaliacao: 'Equilibrada'},
        ...(i === 0 ? [] : [i % 3 === 0 ? {id: uid(), tipo: 'Jantar', texto: 'Pizza', avaliacao: 'Pesada'} : {id: uid(), tipo: 'Jantar', texto: 'Sopa de legumes', avaliacao: 'Leve'}]),
      ],
      sintomas: i % 4 === 1 ? [{id: uid(), nome: 'Dor de cabeça', intensidade: i === 1 ? 'Forte' : 'Moderada'}] : i % 5 === 2 ? [{id: uid(), nome: 'Cansaço', intensidade: 'Leve'}] : [],
      ...(i === 4 ? {obs: 'Caminhada de 30 minutos.'} : {}),
    };
  }
  o.consultas = [
    {id: uid(), especialidade: 'Clínico geral', data: somaDias(t, 24), hora: '09:30', profissional: 'Clínica do bairro', situacao: 'Agendada', obs: 'Levar os exames de sangue.', link: 'https://drive.google.com/'},
    {id: uid(), especialidade: 'Ginecologista', data: somaDias(t, -40), hora: '14:00', profissional: '', situacao: 'Realizada', obs: 'Pediu ultrassom.', link: ''},
    {id: uid(), especialidade: 'Dermatologista', data: '', hora: '', profissional: '', situacao: 'Pendente', obs: 'Marcar consulta de rotina.', link: ''},
    {id: uid(), especialidade: 'Oftalmologista', data: somaDias(t, 60), hora: '10:00', profissional: '', situacao: 'Agendada', obs: '', link: 'C:\\Users\\Saude\\Oftalmo'},
  ];
  o.exames = [
    {id: uid(), tipo: 'Hemograma', data: somaDias(t, -20), hora: '', profissional: 'Laboratório', situacao: 'Realizado', atencao: true, obs: 'Ferritina baixa. Mostrar ao clínico.', link: 'https://drive.google.com/'},
    {id: uid(), tipo: 'Vitamina D', data: '', hora: '', profissional: '', situacao: 'Pendente', atencao: false, obs: '', link: ''},
    {id: uid(), tipo: 'Ultrassom', data: somaDias(t, 10), hora: '08:00', profissional: '', situacao: 'Agendado', atencao: false, obs: 'Jejum não necessário.', link: ''},
  ];
  o.pesos = [71.4, 71.0, 70.6, 70.9, 70.2, 69.8].map((kg, i) => ({id: uid(), data: somaDias(t, -(5 - i) * 12), kg}));
  o.config.metaPeso = 67;
  o.config.tema = `${o.config.ano} vai ser o meu ano de cuidar do meu corpo.`;
  return o;
}

/* ---------- Avisos e toast ---------- */
function avisos() {
  const a = $('#aviso'); let h = '';
  if (!memOk) h += '<div class="faixa erro">Este navegador não está permitindo salvar. Seus registros podem se perder ao fechar a página. Faça um backup em Ajustes.</div>';
  if (S.exemplo) h += '<div class="faixa"><span>Você está vendo dados de exemplo.</span><button type="button" class="btn mini perigo" data-act="apagar-tudo">Apagar exemplos e começar</button></div>';
  else if (temDados() && U.view === 'inicio') {
    const ub = S.config.ultimoBackup, dias = ub ? Math.floor((data(hoje()) - data(ub)) / 864e5) : null;
    if (dias === null || dias > 30) h += `<div class="faixa"><span>${dias === null ? 'Você ainda não fez backup dos seus dados.' : `Seu último backup foi há ${dias} dias.`}</span><a class="btn mini sec" href="#ajustes">Fazer backup</a></div>`;
  }
  a.innerHTML = h;
}
let tT = null;
function toast(m, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(m)}</span>${undo ? '<button type="button" data-act="desfazer">Desfazer</button>' : ''}`;
  t.hidden = false;
  clearTimeout(tT);
  tT = setTimeout(() => { t.hidden = true; }, undo ? 7000 : 3500);
}

/* ---------- Render e rotas ---------- */
const R = {inicio: vInicio, registrar: vRegistrar, semana: vSemana, consultas: vCuidados, exames: vCuidados, corpo: vCorpo, ajustes: vAjustes};
function render() {
  main.innerHTML = R[U.view]();
  document.querySelectorAll('.nav a[data-v]').forEach(a => {
    const on = a.dataset.v === U.view || (a.dataset.v === 'consultas' && U.view === 'exames');
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  $('#hoje-txt').textContent = fLongo(hoje());
  if (roPeso) { roPeso.disconnect(); roPeso = null; }
  const g = $('#g-peso');
  if (g) { roPeso = new ResizeObserver(desenhaPeso); roPeso.observe(g); }
  avisos();
}
function rota() {
  const h = location.hash.slice(1), antes = U.view;
  U.view = VIEWS.includes(h) ? h : 'inicio';
  if (U.view === 'consultas' || U.view === 'exames') U.aba = U.view;
  render();
  if (antes !== U.view) window.scrollTo(0, 0);
}
addEventListener('hashchange', rota);

/* ---------- Eventos ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v, id = b.dataset.id, col = b.dataset.col;
  const k = b.dataset.k || U.dia;
  let d;
  switch (a) {
    case 'abrir-dia': U.dia = b.dataset.k; if (location.hash === '#registrar') render(); return;
    case 'dia': U.dia = somaDias(U.dia, +v); if (U.dia > hoje()) U.dia = hoje(); render(); return;
    case 'dia-hoje': U.dia = hoje(); render(); return;
    case 'sem': U.sem = somaDias(U.sem, 7 * v); render(); return;
    case 'sem-hoje': U.sem = hoje(); if (location.hash === '#semana') render(); return;
    case 'agua': d = dia(k, true); d.agua = Math.max(0, (d.agua || 0) + +v); break;
    case 'qual': d = dia(k, true); d.sono = {...(d.sono || {})}; d.sono.qualidade = d.sono.qualidade === +v ? null : +v; break;
    case 'humor': d = dia(k, true); d.humor = {...(d.humor || {}), nivel: d.humor?.nivel === +v ? null : +v}; break;
    case 'ref-del': d = dia(k, true); guardar(); d.refeicoes = (d.refeicoes || []).filter(r => r.id !== id); salvar(); render(); toast('Refeição excluída.', true); return;
    case 'sint-add': d = dia(k, true); d.sintomas = d.sintomas || []; if (!d.sintomas.some(s => s.nome === v)) d.sintomas.push({id: uid(), nome: v, intensidade: 'Leve'}); break;
    case 'sint-int': d = dia(k, true); (d.sintomas || []).forEach(s => { if (s.id === id) s.intensidade = v; }); break;
    case 'sint-del': d = dia(k, true); d.sintomas = (d.sintomas || []).filter(s => s.id !== id); break;
    case 'novo': abrirForm(col); return;
    case 'editar': abrirForm(col, id); return;
    case 'excluir': guardar(); S[col] = S[col].filter(x => x.id !== id); salvar(); render(); toast(col === 'consultas' ? 'Consulta excluída.' : 'Exame excluído.', true); return;
    case 'feito': { const x = S[col].find(i => i.id === id); if (x) { x.situacao = SIT[col][1]; if (!x.data) x.data = hoje(); } break; }
    case 'fechar': $('#dlg').close(); return;
    case 'peso-del': guardar(); S.pesos = S.pesos.filter(p => p.id !== id); salvar(); render(); toast('Peso excluído.', true); return;
    case 'copiar-texto': try { await navigator.clipboard.writeText(v); toast('Caminho copiado.'); } catch (er) { toast('Não foi possível copiar. Selecione o caminho e copie manualmente.'); } return;
    case 'exportar': exportar(); return;
    case 'copiar': copiarBackup(); return;
    case 'colar': {
      const dlg = $('#dlg');
      dlg.innerHTML = `<form id="f-colar"><h2>Colar backup</h2><p class="peq">Cole aqui o texto do backup que você copiou.</p><textarea id="c-txt" style="min-height:200px" required></textarea><div class="acoes"><button class="btn">Importar</button><button type="button" class="btn sec" data-act="fechar">Cancelar</button></div></form>`;
      dlg.showModal(); return;
    }
    case 'exemplo': S = exemplo(); salvar(); location.hash = '#inicio'; render(); toast('Exemplos carregados.'); return;
    case 'apagar-tudo': {
      const ex = S.exemplo;
      if (!ex && !(await confirmar('Apagar todos os registros deste navegador? Recomendamos baixar um backup antes.', 'Apagar tudo'))) return;
      guardar(); S = norm({config: ex ? {} : {...S.config, ultimoBackup: ''}}); salvar(); render();
      toast(ex ? 'Exemplos apagados. Bons registros!' : 'Dados apagados.', true); return;
    }
    case 'desfazer': if (desfazer) { S = norm(JSON.parse(desfazer)); desfazer = null; salvar(); render(); toast('Ação desfeita.'); } return;
    default: return;
  }
  salvar(); render();
});

document.addEventListener('change', e => {
  const t = e.target, k = U.dia; let d;
  switch (t.id) {
    case 'r-data': if (t.value) { U.dia = t.value > hoje() ? hoje() : t.value; render(); } return;
    case 'r-deitar': case 'r-acordar': d = dia(k, true); d.sono = {...(d.sono || {}), [t.id === 'r-deitar' ? 'deitar' : 'acordar']: t.value}; break;
    case 'r-agua': d = dia(k, true); d.agua = Math.max(0, Math.round(+t.value || 0)); break;
    case 'r-humor-nota': d = dia(k, true); d.humor = {...(d.humor || {}), nota: t.value.trim()}; salvar(); return;
    case 'r-obs': d = dia(k, true); d.obs = t.value.trim(); salvar(); return;
    case 'a-agua': S.config.metaAgua = Math.max(250, Math.round(+t.value) || 2000); break;
    case 'a-sono': S.config.metaSono = Math.min(12, Math.max(4, +t.value || 8)); break;
    case 'a-peso': S.config.metaPeso = +t.value > 0 ? +t.value : ''; break;
    case 'a-ano': S.config.ano = Math.round(+t.value) || new Date().getFullYear(); break;
    case 'a-tema': S.config.tema = t.value.trim(); salvar(); return;
    case 'imp-arq': {
      const f = t.files && t.files[0]; t.value = '';
      if (f) f.text().then(importarTexto, () => toast('Não foi possível ler o arquivo.'));
      return;
    }
    default: return;
  }
  salvar(); render();
});

document.addEventListener('input', e => {
  if (e.target.id !== 'busca') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.item').forEach(it => { it.hidden = q && !it.dataset.txt.includes(q); });
  document.querySelectorAll('.grupo').forEach(g => { g.hidden = !g.querySelector('.item:not([hidden])'); });
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, dlg = $('#dlg');
  if (f.id === 'f-ref') {
    const tx = $('#r-ref-texto').value.trim();
    if (!tx) { $('#r-ref-texto').focus(); return; }
    const d = dia(U.dia, true);
    (d.refeicoes = d.refeicoes || []).push({id: uid(), tipo: $('#r-ref-tipo').value, texto: tx, avaliacao: (f.querySelector('input[name=av]:checked') || {}).value || 'Equilibrada'});
    salvar(); render(); toast('Refeição adicionada.');
  } else if (f.id === 'f-sint') {
    const n = $('#r-sint-novo').value.trim(); if (!n) return;
    const d = dia(U.dia, true); d.sintomas = d.sintomas || [];
    if (!d.sintomas.some(s => s.nome.toLowerCase() === n.toLowerCase())) d.sintomas.push({id: uid(), nome: n, intensidade: 'Leve'});
    salvar(); render();
  } else if (f.id === 'f-peso') {
    const kg = Math.round(+$('#p-kg').value * 10) / 10, dt = $('#p-data').value;
    if (!kg || !dt) return;
    S.pesos = S.pesos.filter(p => p.data !== dt);
    S.pesos.push({id: uid(), data: dt, kg});
    salvar(); render(); toast('Peso registrado.');
  } else if (f.id === 'f-item') {
    const col = f.dataset.col, id = f.dataset.id, ehC = col === 'consultas';
    const titulo = $('#i-titulo').value.trim(); if (!titulo) return;
    const x = {
      id: id || uid(), [ehC ? 'especialidade' : 'tipo']: titulo, data: $('#i-data').value, hora: $('#i-hora').value,
      profissional: $('#i-prof').value.trim(), situacao: $('#i-sit').value, link: $('#i-link').value.trim(), obs: $('#i-obs').value.trim(),
      ...(ehC ? {} : {atencao: $('#i-atencao').checked}),
    };
    const i = S[col].findIndex(y => y.id === id);
    if (i >= 0) S[col][i] = x; else S[col].push(x);
    dlg.close(); salvar(); render(); toast(id ? 'Alterações salvas.' : ehC ? 'Consulta adicionada.' : 'Exame adicionado.');
  } else if (f.id === 'f-colar') {
    const txt = $('#c-txt').value;
    dlg.close();
    await importarTexto(txt);
  }
});

/* ---------- Início do app ---------- */
function start(snap) {
  if (snap && typeof snap === 'object') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(snap.dia || '')) U.dia = snap.dia;
    if (/^\d{4}-\d{2}-\d{2}$/.test(snap.sem || '')) U.sem = snap.sem;
  }
  rota();
}
window.claude?.hot?.snapshot?.(() => ({dia: U.dia, sem: U.sem}));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
