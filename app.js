"use strict";
/* Hoje Só Três — MVP local. Dados só no aparelho (localStorage).
   Recompensa sem pontos ("pétala do agora, sem cofrinho"), conforme
   RECOMPENSA-CRIVO.md: celebração imediata e efêmera, sem saldo,
   meta, barra, streak ou qualquer contabilidade. */

const CHAVE = "hoje-so-tres-v1";

const CATEGORIAS = [
  { id: "vida", titulo: "Vida prática", emoji: "🧺",
    padrao: ["Responder uma mensagem que ficou esperando",
             "Separar uma coisinha para doar ou guardar",
             "Anotar o que precisa comprar no mercado",
             "Resolver uma pendência pequenininha",
             "Organizar a bolsa ou a carteira"] },
  { id: "casa", titulo: "Cuidado e casa", emoji: "🏡",
    padrao: ["Trocar a água das plantas da sala",
             "Dez minutinhos de arrumação num cantinho só",
             "Preparar um chá e respirar sem pressa",
             "Abrir as janelas e deixar o ar circular",
             "Cuidar de você: banho demorado, creme, pausa"] },
  { id: "orquideas", titulo: "Orquídeas — bancada do dia", emoji: "🌸",
    padrao: ["Bancada 1: olhar as raízes e regar quem estiver quase seco",
             "Bancada 2: olhar as raízes e regar quem estiver quase seco",
             "Bancada 3: olhar as raízes e regar quem estiver quase seco",
             "Vandas: rega do dia e um olhar nas raízes",
             "Inspeção rápida: procurar cochonilha e folha estranha"] },
];

/* Frases de celebração — curtas, adultas, específicas por categoria.
   Editáveis pela Carol nas configurações. */
const FRASES_PADRAO = {
  primeira: "Uma feita: o dia já está funcionando.",
  vida: ["Resolvido — e fora da cabeça.",
         "Uma coisinha a menos pesando. Bom.",
         "Feito, do seu jeito."],
  casa: ["Um cantinho cuidado, do seu jeito.",
         "A casa agradece, sem pressa.",
         "Cuidado feito, coração leve."],
  orquideas: ["Olhar atento também é cuidado. Regar, só quem pediu.",
              "Suas orquídeas foram vistas hoje. Isso conta.",
              "Cuidado de quem conhece as plantas."],
  observou: "Olhei e não precisava — decisão de quem conhece. Cumprido.",
  hojeNao: "Registrado. Sem dívida para amanhã.",
  trocar: "Essa não encaixou hoje. Outra pode encaixar.",
  retorno: "Bom te ver por aqui.",
};

function configPadrao() {
  return {
    celebracaoAtiva: true,
    estilo: "flores",        // "flores" | "discreto" | "texto"
    movimento: true,
    mostrarHistorico: true,
    frases: JSON.parse(JSON.stringify(FRASES_PADRAO)),
  };
}

function hojeStr(d = new Date()) {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
         "-" + String(d.getDate()).padStart(2, "0");
}

function estadoPadrao() {
  const listas = {};
  for (const c of CATEGORIAS) listas[c.id] = [...c.padrao];
  return { listas, dias: {}, rodizio: { vida: 0, casa: 0, orquideas: 0 },
           config: configPadrao(), ultimoDiaVisto: null };
}

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return estadoPadrao();
    const e = JSON.parse(bruto);
    if (!e.listas || !e.dias || !e.rodizio) return estadoPadrao();
    for (const c of CATEGORIAS) {
      if (!Array.isArray(e.listas[c.id]) || e.listas[c.id].length === 0)
        e.listas[c.id] = [...c.padrao];
      if (typeof e.rodizio[c.id] !== "number") e.rodizio[c.id] = 0;
    }
    /* Migração suave: estados antigos ganham a configuração nova. */
    const cfg = configPadrao();
    e.config = Object.assign(cfg, e.config || {});
    e.config.frases = Object.assign({}, FRASES_PADRAO, e.config.frases || {});
    if (!("ultimoDiaVisto" in e)) e.ultimoDiaVisto = null;
    return e;
  } catch { return estadoPadrao(); }
}

let estado = carregar();
function salvar() { localStorage.setItem(CHAVE, JSON.stringify(estado)); }

/* Garante as 3 cartas do dia, em rodízio pelas listas. */
function cartasDeHoje() {
  const hoje = hojeStr();
  if (!estado.dias[hoje]) {
    const cartas = {};
    for (const c of CATEGORIAS) {
      const lista = estado.listas[c.id];
      const i = estado.rodizio[c.id] % lista.length;
      cartas[c.id] = { texto: lista[i], status: "aberta" };
      estado.rodizio[c.id] = i + 1;
    }
    estado.dias[hoje] = cartas;
    salvar();
  }
  return estado.dias[hoje];
}

/* ---------- Celebração efêmera, sem contabilidade ---------- */

let timerCelebracao = null;

function fraseDe(lista) {
  const arr = (Array.isArray(lista) ? lista : [lista]).filter(Boolean);
  if (arr.length === 0) return "";
  return arr[Math.floor(Math.random() * arr.length)];
}

function celebrar(frase) {
  const cfg = estado.config;
  if (!cfg.celebracaoAtiva || !frase) return;
  const caixa = document.getElementById("celebracao");
  if (!caixa) return;
  const reduzido = !cfg.movimento ||
    (window.matchMedia &&
     window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const flor = cfg.estilo === "flores"
    ? `<span class="flor${reduzido ? " sem-movimento" : ""}" aria-hidden="true">🌸</span>`
    : cfg.estilo === "discreto"
      ? `<span class="flor discreta" aria-hidden="true">🌿</span>` : "";
  caixa.innerHTML = flor + `<p>${esc(frase)}</p>`;
  caixa.className = "celebracao visivel estilo-" + cfg.estilo;
  caixa.setAttribute("aria-hidden", "false");
  clearTimeout(timerCelebracao);
  timerCelebracao = setTimeout(() => {
    caixa.className = "celebracao";
    caixa.setAttribute("aria-hidden", "true");
  }, reduzido ? 2600 : 2200);
}

/* ---------- Ações das cartas ---------- */

function trocar(catId) {
  const cartas = cartasDeHoje();
  const lista = estado.listas[catId];
  if (lista.length < 2) return;
  let i = estado.rodizio[catId] % lista.length;
  if (lista[i] === cartas[catId].texto) i = (i + 1) % lista.length;
  cartas[catId] = { texto: lista[i], status: "aberta" };
  estado.rodizio[catId] = i + 1;
  salvar(); desenhar();
  celebrar(estado.config.frases.trocar);
}

function marcar(catId, status) {
  const cartas = cartasDeHoje();
  const era = cartas[catId].status;
  const novo = era === status ? "aberta" : status;
  /* Primeira carta feita do dia? (antes desta marcação) */
  const jaHaviaFeita = CATEGORIAS.some(c => cartas[c.id].status === "feita");
  cartas[catId].status = novo;
  salvar(); desenhar();
  if (novo === "feita") {
    celebrar(jaHaviaFeita ? fraseDe(estado.config.frases[catId])
                          : estado.config.frases.primeira);
  } else if (novo === "pulada") {
    celebrar(estado.config.frases.hojeNao);
  }
}

/* Orquídeas: observar e decidir que não precisava é cumprimento pleno. */
function observou() {
  const cartas = cartasDeHoje();
  const jaHaviaFeita = CATEGORIAS.some(c => cartas[c.id].status === "feita");
  cartas.orquideas.status = "feita";
  salvar(); desenhar();
  celebrar(jaHaviaFeita ? estado.config.frases.observou
                        : estado.config.frases.primeira);
}

/* "Fiz, só esqueci de marcar" — caminho discreto no histórico,
   sem selo de atraso. */
function marcarPassado(dia, catId) {
  if (estado.dias[dia] && estado.dias[dia][catId]) {
    estado.dias[dia][catId].status = "feita";
    salvar(); desenhar();
  }
}

function adicionar(catId, texto) {
  texto = texto.trim();
  if (!texto) return;
  estado.listas[catId].push(texto);
  salvar(); desenhar();
}

function remover(catId, indice) {
  if (estado.listas[catId].length <= 1) return;
  estado.listas[catId].splice(indice, 1);
  salvar(); desenhar();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, ch =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

/* ---------- Retorno após ausência ---------- */
/* Se o último dia visto não foi hoje nem ontem, cumprimenta sem
   contar dias fora nem cartas atrasadas. O dia recomeça limpo. */
function saudacaoRetorno() {
  const hoje = hojeStr();
  const ontem = hojeStr(new Date(Date.now() - 86400000));
  const ultimo = estado.ultimoDiaVisto;
  estado.ultimoDiaVisto = hoje;
  salvar();
  if (ultimo && ultimo !== hoje && ultimo !== ontem)
    return estado.config.frases.retorno;
  return "";
}

/* ---------- Desenho ---------- */

function desenhar() {
  const cartas = cartasDeHoje();
  const algumaFeita = CATEGORIAS.some(c => cartas[c.id].status === "feita");

  document.getElementById("data-hoje").textContent =
    new Date().toLocaleDateString("pt-BR",
      { weekday: "long", day: "numeric", month: "long" });
  /* Sem hierarquia entre 1, 2 ou 3 feitas: uma já é o dia funcionando. */
  document.getElementById("resumo").textContent = algumaFeita
    ? "Uma feita — o dia já está funcionando. 💚"
    : "Três cartinhas, sem pressa. Uma já faz o dia funcionar. 🌿";

  document.getElementById("cartas").innerHTML = CATEGORIAS.map(c => {
    const carta = cartas[c.id];
    const rotulo = carta.status === "feita" ? "Feita 💚"
                 : carta.status === "pulada" ? "Hoje não, sem culpa 🌿" : "";
    const botaoObservou = c.id === "orquideas" && carta.status !== "feita"
      ? `<button data-acao="observou" data-cat="orquideas">Olhei, não precisava ✓</button>`
      : "";
    return `<article class="carta ${carta.status}">
      <h3>${c.emoji} ${c.titulo}</h3>
      <p class="texto">${esc(carta.texto)}</p>
      ${rotulo ? `<p class="rotulo">${rotulo}</p>` : ""}
      <div class="acoes">
        <button data-acao="feita" data-cat="${c.id}">Fiz ✓</button>
        ${botaoObservou}
        <button data-acao="trocar" data-cat="${c.id}">Trocar</button>
        <button data-acao="pulada" data-cat="${c.id}">Hoje não</button>
      </div>
    </article>`;
  }).join("");

  document.getElementById("listas").innerHTML = CATEGORIAS.map(c => `
    <div class="lista">
      <h3>${c.emoji} ${c.titulo}</h3>
      <ul>${estado.listas[c.id].map((item, i) =>
        `<li><span>${esc(item)}</span>
           <button class="remover" data-remover="${c.id}" data-i="${i}"
             aria-label="Remover">×</button></li>`).join("")}
      </ul>
      <form data-adicionar="${c.id}">
        <input type="text" placeholder="Nova ideia ou bancada…" maxlength="120">
        <button type="submit">Adicionar</button>
      </form>
    </div>`).join("");

  desenharHistorico();
  desenharConfig();
}

function desenharHistorico() {
  const secao = document.getElementById("secao-historico");
  if (secao) secao.style.display = estado.config.mostrarHistorico ? "" : "none";
  if (!estado.config.mostrarHistorico) return;

  const dias = Object.keys(estado.dias).filter(d => d !== hojeStr()).sort().reverse();
  document.getElementById("historico").innerHTML = dias.length === 0
    ? `<p class="ajuda">Ainda nenhum dia passado por aqui. Amanhã começa o registro. 🌱</p>`
    : dias.slice(0, 14).map(d => {
        const cs = estado.dias[d];
        /* Done list qualitativa: só o que floresceu, sem "n de 3". */
        const feitos = CATEGORIAS.filter(c => cs[c.id] && cs[c.id].status === "feita")
                                 .map(c => esc(cs[c.id].texto));
        const naoMarcadas = CATEGORIAS.filter(c => cs[c.id] && cs[c.id].status !== "feita");
        const data = new Date(d + "T12:00:00").toLocaleDateString("pt-BR",
          { weekday: "short", day: "numeric", month: "short" });
        return `<div class="dia"><strong>${data}</strong>${
          feitos.length ? `<ul>${feitos.map(f => `<li>${f}</li>`).join("")}</ul>`
                        : ` — dia de descanso 🌿`}
          ${naoMarcadas.length ? `<details class="esqueci">
            <summary>Fiz, só esqueci de marcar</summary>
            ${naoMarcadas.map(c =>
              `<button class="discreto" data-passado="${d}" data-cat="${c.id}">${esc(cs[c.id].texto)}</button>`
            ).join("")}
          </details>` : ""}
        </div>`;
      }).join("");
}

function desenharConfig() {
  const cfg = estado.config;
  const el = document.getElementById("config");
  if (!el) return;
  const f = cfg.frases;
  const linhas = arr => esc((Array.isArray(arr) ? arr : [arr]).join("\n"));
  el.innerHTML = `
    <label class="opcao"><input type="checkbox" data-config="celebracaoAtiva"
      ${cfg.celebracaoAtiva ? "checked" : ""}> Celebrar quando eu fizer uma carta</label>
    <label class="opcao">Estilo da celebração
      <select data-config="estilo">
        <option value="flores" ${cfg.estilo === "flores" ? "selected" : ""}>Flores 🌸</option>
        <option value="discreto" ${cfg.estilo === "discreto" ? "selected" : ""}>Discreto 🌿</option>
        <option value="texto" ${cfg.estilo === "texto" ? "selected" : ""}>Só texto</option>
      </select></label>
    <label class="opcao"><input type="checkbox" data-config="movimento"
      ${cfg.movimento ? "checked" : ""}> Movimento na celebração</label>
    <label class="opcao"><input type="checkbox" data-config="mostrarHistorico"
      ${cfg.mostrarHistorico ? "checked" : ""}> Mostrar os dias que já passaram</label>
    <details class="frases">
      <summary>Frases da celebração (do seu jeito)</summary>
      <p class="ajuda">Uma frase por linha nas listas. Pode mudar quando quiser.</p>
      <label>Primeira carta do dia
        <input type="text" data-frase="primeira" value="${esc(f.primeira)}" maxlength="120"></label>
      <label>Vida prática<textarea data-frase="vida" rows="3">${linhas(f.vida)}</textarea></label>
      <label>Cuidado e casa<textarea data-frase="casa" rows="3">${linhas(f.casa)}</textarea></label>
      <label>Orquídeas<textarea data-frase="orquideas" rows="3">${linhas(f.orquideas)}</textarea></label>
      <label>Olhei e não precisava
        <input type="text" data-frase="observou" value="${esc(f.observou)}" maxlength="140"></label>
      <label>Hoje não
        <input type="text" data-frase="hojeNao" value="${esc(f.hojeNao)}" maxlength="120"></label>
      <label>Trocar
        <input type="text" data-frase="trocar" value="${esc(f.trocar)}" maxlength="120"></label>
      <label>Voltar depois de uns dias
        <input type="text" data-frase="retorno" value="${esc(f.retorno)}" maxlength="120"></label>
      <button type="button" data-salvar-frases>Guardar frases</button>
    </details>`;
}

/* ---------- Eventos ---------- */

document.addEventListener("click", ev => {
  const b = ev.target.closest("button");
  if (!b) return;
  if (b.dataset.acao === "trocar") trocar(b.dataset.cat);
  else if (b.dataset.acao === "observou") observou();
  else if (b.dataset.acao) marcar(b.dataset.cat, b.dataset.acao);
  else if (b.dataset.remover) remover(b.dataset.remover, Number(b.dataset.i));
  else if (b.dataset.passado) marcarPassado(b.dataset.passado, b.dataset.cat);
  else if (b.hasAttribute("data-salvar-frases")) salvarFrases();
});

document.addEventListener("change", ev => {
  const campo = ev.target.closest("[data-config]");
  if (!campo) return;
  const chave = campo.dataset.config;
  estado.config[chave] = campo.type === "checkbox" ? campo.checked : campo.value;
  salvar(); desenhar();
});

function salvarFrases() {
  document.querySelectorAll("[data-frase]").forEach(campo => {
    const chave = campo.dataset.frase;
    if (campo.tagName === "TEXTAREA") {
      const lista = campo.value.split("\n").map(s => s.trim()).filter(Boolean);
      if (lista.length) estado.config.frases[chave] = lista;
    } else if (campo.value.trim()) {
      estado.config.frases[chave] = campo.value.trim();
    }
  });
  salvar(); desenhar();
  celebrar("Frases guardadas, do seu jeito. 🌸");
}

document.addEventListener("submit", ev => {
  ev.preventDefault();
  const form = ev.target.closest("form[data-adicionar]");
  if (form) adicionar(form.dataset.adicionar, form.querySelector("input").value);
});

desenhar();
const saudacao = saudacaoRetorno();
if (saudacao) celebrar(saudacao);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
