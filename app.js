"use strict";
/* Hoje Só Três — MVP local. Dados só no aparelho (localStorage).
   Recompensa sem pontos ("pétala do agora, sem cofrinho"), conforme
   RECOMPENSA-CRIVO.md: celebração imediata e efêmera, sem saldo,
   meta, barra, streak ou qualquer contabilidade. */

const CHAVE = "hoje-so-tres-v1";

const CATEGORIAS = [
  { id: "vida", titulo: "Vida prática", emoji: "🧺",
    padrao: ["Separar só uma coisa para guardar no lugar dela",
             "Olhar a bolsa e tirar só até três coisas que não precisam ficar nela",
             "Separar a roupa de amanhã, só isso",
             "Juntar só até cinco papéis soltos num lugar só",
             "Mandar um oi para alguém querido",
             "Deixar só um item de uso diário no lugar onde você costuma procurar por ele",
             "Deixar chaves e itens de sair num lugar só",
             "Escrever um lembrete gentil para amanhã",
             "Limpar só a tela do celular",
             "Deixar só a sua garrafa cheia num lugar fácil para amanhã",
             "Olhar a previsão de amanhã e deixar o guarda-chuva perto da porta, se for chover",
             "Fechar só até cinco abas antigas do celular ou do computador",
             "Deixar só o carregador no lugar onde você costuma carregar o celular",
             "Anotar só uma ideia gostosa para um dia livre, sem marcar data"] },
  { id: "casa", titulo: "Cuidado e casa", emoji: "🏡",
    padrao: ["Trocar a água das plantas da sala",
             "Preparar um chá e respirar sem pressa",
             "Abrir as janelas e deixar o ar circular",
             "Cuidar de você: banho demorado, creme, pausa",
             "Beber um copo de água com calma",
             "Alongar o corpo por dois minutos",
             "Trocar a toalha de rosto",
             "Arrumar só a cama, do jeito que der",
             "Colocar uma música boa enquanto faz alguma coisa",
             "Juntar só a roupa suja de um cantinho no cesto",
             "Passar um pano só numa superfície pequena, do tamanho de uma folha",
             "Tomar um solzinho ou olhar a janela por um minuto",
             "Preparar um lanche gostoso para você",
             "Cuidar das unhas ou passar um creme nas mãos",
             "Descansar dez minutos sem tela, sem culpa",
             "Esvaziar só uma lixeirinha",
             "Trocar só a fronha",
             "Lavar só o rosto e passar um hidratante, devagar",
             "Trocar de roupa por uma limpa e confortável, só pelo conforto",
             "Passar um creme nos pés e descansar um minutinho"] },
  { id: "orquideas", titulo: "Orquídeas — bancada do dia", emoji: "🌸",
    padrao: ["Bancada 1: olhar as raízes e regar quem estiver quase seco",
             "Bancada 2: olhar as raízes e regar quem estiver quase seco",
             "Bancada 3: olhar as raízes e regar quem estiver quase seco",
             "Vandas: olhar as raízes e decidir se hoje é dia de rega",
             "Inspeção rápida: procurar cochonilha e folha estranha",
             "Escolher uma orquídea e olhar de perto: folha, raiz e broto",
             "Procurar hastes novas nas bancadas, sem mexer em nada",
             "Conferir se algum vaso está tombando ou mal apoiado",
             "Tirar uma folha seca que já soltou sozinha, se houver",
             "Observar quais estão em floração e aproveitar um minuto",
             "Conferir etiquetas ou nomes de três vasos",
             "Olhar embaixo das folhas de duas plantas, procurando pragas",
             "Decidir se alguma precisa de tutor ou amarração, sem pressa de fazer",
             "Fotografar uma flor bonita para guardar",
             "Sentir o substrato de alguns vasos e decidir quem pode esperar",
             "Limpar a poeira de algumas folhas com pano macio",
             "Pensar qual bancada merece atenção no fim de semana"] },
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
  tres: "Três flores hoje. E uma só já bastava. 💚",
  fechar: "Dia fechado com carinho. Fiz o que deu — e deu. 🌸",
  outraCoisa: "Outra coisa também conta. Feito, do seu jeito. 💚",
  pesado: "Então hoje é só respirar. As cartinhas esperam, sem dívida. 🌿",
  encontros: "Sete encontros com você mesma por aqui. Sem pressa, sem prazo — só presença. 🌸",
  aniversario: "Um ano de Hoje Só Três por aqui. Obrigado por estar. 🌸",
};

/* Primeiro passinho de cada categoria — ajuda para começar, sob demanda. */
const PASSINHOS = {
  vida: "Só o primeiro passinho: pegue o celular ou o objeto da tarefa e deixe na sua frente. Trinta segundos. Depois, você decide se continua.",
  casa: "Só o primeiro passinho: levante e chegue perto do cantinho. Olhar de perto já é começar. O resto é opcional.",
  orquideas: "Só o primeiro passinho: chegue perto de uma planta e olhe uma folha. Observar já é o cuidado de hoje.",
};

/* Classificação dos cartões (tribunal dos cartões práticos,
   CARTOES-PRATICOS-TRIBUNAL.md): teto de 1 prático-obrigação por dia
   (já ocupado pela vida prática), casa prática só micro, no máximo
   1 esforço médio por dia. Cartão criado por ela entra como leve. */
const PRATICO_OBRIGACAO = new Set([
  "Separar só uma coisa para guardar no lugar dela",
  "Olhar a bolsa e tirar só até três coisas que não precisam ficar nela",
  "Separar a roupa de amanhã, só isso",
  "Juntar só até cinco papéis soltos num lugar só",
  "Deixar só um item de uso diário no lugar onde você costuma procurar por ele",
  "Deixar chaves e itens de sair num lugar só",
  "Limpar só a tela do celular",
  "Deixar só a sua garrafa cheia num lugar fácil para amanhã",
  "Olhar a previsão de amanhã e deixar o guarda-chuva perto da porta, se for chover",
  "Fechar só até cinco abas antigas do celular ou do computador",
  "Deixar só o carregador no lugar onde você costuma carregar o celular",
]);
const CASA_PRATICA = new Set([
  "Trocar a água das plantas da sala",
  "Trocar a toalha de rosto",
  "Arrumar só a cama, do jeito que der",
  "Juntar só a roupa suja de um cantinho no cesto",
  "Passar um pano só numa superfície pequena, do tamanho de uma folha",
  "Esvaziar só uma lixeirinha",
  "Trocar só a fronha",
]);
const ESFORCO_MEDIO = new Set([
  "Cuidar de você: banho demorado, creme, pausa",
  "Descansar dez minutos sem tela, sem culpa",
  "Bancada 1: olhar as raízes e regar quem estiver quase seco",
  "Bancada 2: olhar as raízes e regar quem estiver quase seco",
  "Bancada 3: olhar as raízes e regar quem estiver quase seco",
  "Vandas: olhar as raízes e decidir se hoje é dia de rega",
  "Inspeção rápida: procurar cochonilha e folha estranha",
  "Limpar a poeira de algumas folhas com pano macio",
]);
const PASSINHOS_PROPRIOS = {
  "Olhar a previsão de amanhã e deixar o guarda-chuva perto da porta, se for chover":
    "Só o primeiro passinho: abra a previsão do tempo de amanhã. Olhar já é metade — e se não for chover, cumpriu.",
};

/* Lote 1 do tribunal: saem, reescrevem-se e entram (migração única). */
const LOTE1_REMOVER = {
  vida: ["Responder uma mensagem que ficou esperando",
         "Anotar o que precisa comprar no mercado",
         "Fazer a listinha da farmácia, sem pressa",
         "Resolver uma pendência pequenininha",
         "Conferir a agenda de amanhã por dois minutos",
         "Pagar ou agendar uma continha pequena",
         "Guardar documentos soltos numa pastinha",
         "Organizar fotos recentes do celular por cinco minutos",
         "Separar um item para consertar ou descartar"],
  casa: ["Dez minutinhos de arrumação num cantinho só",
         "Limpar a pia do banheiro rapidinho"],
  orquideas: [],
};
const LOTE1_REESCREVER = {
  "Separar uma coisinha para doar ou guardar":
    "Separar só uma coisa para guardar no lugar dela",
  "Organizar a bolsa ou a carteira":
    "Olhar a bolsa e tirar só até três coisas que não precisam ficar nela",
  "Juntar os papéis soltos da mesa num lugar só":
    "Juntar só até cinco papéis soltos num lugar só",
  "Conferir se alguma coisa de uso diário está acabando":
    "Deixar só um item de uso diário no lugar onde você costuma procurar por ele",
  "Juntar a roupa suja num cesto só":
    "Juntar só a roupa suja de um cantinho no cesto",
  "Passar um pano numa superfície que incomoda":
    "Passar um pano só numa superfície pequena, do tamanho de uma folha",
};

/* Cantinho bom — prazeres sempre abertos, nunca desbloqueáveis. */
const CANTINHO = [
  "Um chá ou café gostoso, sem olhar o relógio.",
  "Uma música que você ama, do começo ao fim.",
  "Olhar as orquídeas sem tarefa nenhuma, só pela beleza.",
  "Um banho demorado, do seu jeito.",
  "Cinco minutos de sol ou de janela aberta.",
  "Um docinho ou lanche que você adora, sem justificativa.",
  "Deitar um pouquinho e fechar os olhos, sem culpa.",
  "Mandar uma mensagem carinhosa para alguém querido.",
  "Passar um creme cheiroso nas mãos, devagar.",
  "Ouvir o barulho da casa por um minuto, sem fazer nada.",
  "Um copo de água gelada, bebido com calma.",
  "Folhear fotos antigas que trazem lembrança boa.",
  "Sentar no lugar mais gostoso da casa por cinco minutos.",
  "Um episódio ou pedacinho de uma série que você adora.",
  "Respirar fundo três vezes, soltando o ar bem devagar.",
  "Um abraço demorado em quem estiver por perto — ou nos bichos.",
  "Escrever uma coisinha boa do dia, só para você.",
  "Olhar o céu por um minuto, reparando nas nuvens.",
  "Um lanche montado com capricho, só porque sim.",
  "Alongar pescoço e ombros, soltando a tensão.",
  "Cantar junto uma música que você sabe de cor.",
  "Um banho de pés ou só molhar o rosto com água fresca.",
  "Rever uma flor bonita de perto, sem pressa nenhuma.",
  "Um tempo de rede, sofá ou cama, sem tela e sem culpa.",
  "Preparar uma bebida gostosa e beber sentada, sem fazer outra coisa.",
  "Lembrar de uma viagem ou momento bom e ficar nele um pouquinho.",
  "Um cheirinho bom: perfume, vela ou a roupa limpa.",
  "Dizer em voz alta uma coisa que você fez bem hoje.",
];

/* Flor do dia da tela inicial — presença acolhedora, sem acumulado. */
const FLORES_DO_DIA = ["🌸", "🌷", "🌼", "🌺", "🪷", "🌻", "💐"];
const FRASES_DO_DIA = [
  "Que bom que você veio.",
  "Hoje pode ser leve.",
  "Um dia de cada vez, do seu jeito.",
  "Sem pressa por aqui.",
  "Você não precisa dar conta de tudo.",
  "Pequeno também é bonito.",
  "Respira. Está tudo bem começar devagar.",
];

function configPadrao() {
  return {
    celebracaoAtiva: true,
    estilo: "flores",        // "flores" | "discreto" | "texto"
    movimento: true,
    mostrarHistorico: true,
    ancora: "",              // âncora de rotina opcional, sem lembrete
    guardarParaAmanha: true, // guardar uma carta para reencontrar amanhã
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
           config: configPadrao(), ultimoDiaVisto: null,
           seedVersao: 3, caixinha: [], vetos: [], cooldown: {}, ultimaVez: {},
           encontros: { dias: [], celebrado: false },
           instaladoEm: hojeStr(), ultimoAniversario: null,
           pesadoEm: null, outraCoisaEm: null, diaFechadoEm: null,
           guardada: null, guardouEm: null };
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
    /* Expansão dos cartões (2026-12-18): acrescenta os novos uma vez,
       sem ressuscitar os que ela remover depois. */
    if (!Array.isArray(e.vetos)) e.vetos = [];
    if (!e.cooldown || typeof e.cooldown !== "object") e.cooldown = {};
    if (!e.ultimaVez || typeof e.ultimaVez !== "object") e.ultimaVez = {};
    if (!e.seedVersao || e.seedVersao < 3) {
      /* Lote 1 do tribunal (2026-12-18), uma vez só: removidos somem
         sem ressuscitar, reescritos trocam de texto no lugar, novos
         entram uma vez. Cartões criados por ela e vetos ficam. */
      for (const c of CATEGORIAS) {
        e.listas[c.id] = e.listas[c.id]
          .filter(item => !LOTE1_REMOVER[c.id].includes(item))
          .map(item => LOTE1_REESCREVER[item] || item);
        for (const item of c.padrao)
          if (!e.listas[c.id].includes(item) && !e.vetos.includes(item))
            e.listas[c.id].push(item);
        if (e.listas[c.id].length === 0) e.listas[c.id] = [...c.padrao];
      }
      e.seedVersao = 3;
    }
    /* Veto dela é permanente até ela desfazer: nunca volta ao baralho. */
    for (const c of CATEGORIAS)
      e.listas[c.id] = e.listas[c.id].filter(item => !e.vetos.includes(item));
    if (!Array.isArray(e.caixinha)) e.caixinha = [];
    if (!e.encontros || !Array.isArray(e.encontros.dias))
      e.encontros = { dias: Object.keys(e.dias), celebrado: false };
    if (!e.instaladoEm)
      e.instaladoEm = Object.keys(e.dias).sort()[0] || hojeStr();
    if (!("ultimoAniversario" in e)) e.ultimoAniversario = null;
    if (!("pesadoEm" in e)) e.pesadoEm = null;
    if (!("outraCoisaEm" in e)) e.outraCoisaEm = null;
    if (!("diaFechadoEm" in e)) e.diaFechadoEm = null;
    if (!("guardada" in e)) e.guardada = null;
    if (!("guardouEm" in e)) e.guardouEm = null;
    return e;
  } catch { return estadoPadrao(); }
}

let estado = carregar();
function salvar() { localStorage.setItem(CHAVE, JSON.stringify(estado)); }

/* Proteções do tribunal: cooldown de 7 dias para repetir cartão,
   14 dias para prático pulado/trocado, modo pesado sem médio nem
   casa prática e vida só lúdico/desejo. Se tudo estiver em
   cooldown, relaxa a regra em vez de travar o dia. */
function diasEntre(a, b) {
  return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000);
}
function permitido(catId, texto, opcoes = {}) {
  const hoje = hojeStr();
  if (opcoes.excluir && texto === opcoes.excluir) return false;
  if (opcoes.semMedio && ESFORCO_MEDIO.has(texto)) return false;
  if (opcoes.pesado) {
    if (ESFORCO_MEDIO.has(texto)) return false;
    if (catId === "casa" && CASA_PRATICA.has(texto)) return false;
    if (catId === "vida" && PRATICO_OBRIGACAO.has(texto)) return false;
  }
  if (!opcoes.relaxar) {
    const ate = estado.cooldown[texto];
    if (ate && ate > hoje) return false;
    const ultima = estado.ultimaVez[texto];
    if (ultima && diasEntre(ultima, hoje) < 7) return false;
  }
  return true;
}
function escolher(catId, opcoes = {}) {
  const lista = estado.listas[catId];
  const inicio = estado.rodizio[catId] % lista.length;
  for (const relaxar of [false, true]) {
    for (let k = 0; k < lista.length; k++) {
      const i = (inicio + k) % lista.length;
      if (permitido(catId, lista[i], { ...opcoes, relaxar })) {
        estado.rodizio[catId] = i + 1;
        return lista[i];
      }
    }
  }
  estado.rodizio[catId] = inicio + 1;
  return lista[inicio];
}
function esfriar(texto, dias) {
  estado.cooldown[texto] =
    hojeStr(new Date(Date.now() + dias * 86400000));
}
function ehPratico(catId, texto) {
  return PRATICO_OBRIGACAO.has(texto) || CASA_PRATICA.has(texto);
}

/* Garante as 3 cartas do dia, em rodízio pelas listas.
   Carta guardada ontem volta hoje ocupando a vaga da categoria
   (nunca quarta carta); se o dia de retorno já passou, expira em
   silêncio — ausência apaga o rastro. */
function cartasDeHoje() {
  const hoje = hojeStr();
  if (estado.guardada && estado.guardada.retornaEm < hoje) {
    estado.guardada = null;
    salvar();
  }
  if (!estado.dias[hoje]) {
    /* Orquídeas primeiro (internamente): se a do dia for esforço
       médio, vida e casa sorteiam só leves. Teto de 1 médio/dia e
       de 1 prático-obrigação/dia (a vida prática já o ocupa). */
    const cartas = {};
    const pesado = estado.pesadoEm === hoje;
    let medioUsado = false;
    for (const c of [...CATEGORIAS].reverse()) {
      const texto = escolher(c.id, { pesado, semMedio: medioUsado });
      if (ESFORCO_MEDIO.has(texto)) medioUsado = true;
      cartas[c.id] = { texto, status: "aberta" };
      estado.ultimaVez[texto] = hoje;
    }
    estado.dias[hoje] = cartas;
    salvar();
  }
  const cartas = estado.dias[hoje];
  if (estado.guardada && estado.guardada.retornaEm === hoje) {
    const g = estado.guardada;
    const atual = cartas[g.catId];
    if (atual && atual.status === "aberta" && !atual.guardadaOntem)
      cartas[g.catId] = { texto: g.texto, status: "aberta", guardadaOntem: true };
    estado.guardada = null;
    salvar();
  }
  return cartas;
}

/* ---------- Celebração efêmera, sem contabilidade ---------- */

let timerCelebracao = null;

function fraseDe(lista) {
  const arr = (Array.isArray(lista) ? lista : [lista]).filter(Boolean);
  if (arr.length === 0) return "";
  return arr[Math.floor(Math.random() * arr.length)];
}

function celebrar(frase, opcoes = {}) {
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
  if (opcoes.chuva && cfg.estilo === "flores" && !reduzido) chuvaDeFlores();
  caixa.className = "celebracao visivel estilo-" + cfg.estilo;
  caixa.setAttribute("aria-hidden", "false");
  clearTimeout(timerCelebracao);
  timerCelebracao = setTimeout(() => {
    caixa.className = "celebracao";
    caixa.setAttribute("aria-hidden", "true");
  }, reduzido ? 2600 : 2200);
}

/* Chuva de flores — festa efêmera, pulável com um toque. */
function chuvaDeFlores() {
  const palco = document.getElementById("chuva");
  if (!palco) return;
  const flores = ["🌸", "🌷", "🌼", "🌺", "🪷"];
  palco.innerHTML = Array.from({ length: 26 }, (_, i) => {
    const esquerda = Math.random() * 96;
    const atraso = (Math.random() * 0.9).toFixed(2);
    const duracao = (2.2 + Math.random() * 1.6).toFixed(2);
    const tamanho = (18 + Math.random() * 20).toFixed(0);
    return `<span style="left:${esquerda}%;animation-delay:${atraso}s;` +
           `animation-duration:${duracao}s;font-size:${tamanho}px">` +
           `${flores[i % flores.length]}</span>`;
  }).join("");
  palco.className = "chuva ativa";
  palco.setAttribute("aria-hidden", "true");
  clearTimeout(palco._timer);
  palco._timer = setTimeout(() => {
    palco.className = "chuva"; palco.innerHTML = "";
  }, 4600);
}

/* ---------- Ações das cartas ---------- */

function trocar(catId) {
  const cartas = cartasDeHoje();
  if (estado.listas[catId].length < 2) return;
  const antiga = cartas[catId].texto;
  if (ehPratico(catId, antiga)) esfriar(antiga, 14);
  const medioOutra = CATEGORIAS.some(c => c.id !== catId &&
    ESFORCO_MEDIO.has(cartas[c.id].texto));
  const texto = escolher(catId, { excluir: antiga,
    pesado: estado.pesadoEm === hojeStr(), semMedio: medioOutra });
  cartas[catId] = { texto, status: "aberta" };
  estado.ultimaVez[texto] = hojeStr();
  salvar(); desenhar();
  celebrar(estado.config.frases.trocar);
}

/* Veto dela: "não quero esta carta" — permanente até ela desfazer,
   sem justificativa, só neste aparelho, nada fiscalizável. */
function vetar(catId) {
  const cartas = cartasDeHoje();
  const texto = cartas[catId].texto;
  if (!estado.vetos.includes(texto)) estado.vetos.push(texto);
  estado.listas[catId] = estado.listas[catId].filter(t => t !== texto);
  if (estado.listas[catId].length === 0) {
    const cat = CATEGORIAS.find(c => c.id === catId);
    estado.listas[catId] = cat.padrao.filter(t => !estado.vetos.includes(t));
  }
  const medioOutra = CATEGORIAS.some(c => c.id !== catId &&
    ESFORCO_MEDIO.has(cartas[c.id].texto));
  const novo = escolher(catId, { excluir: texto,
    pesado: estado.pesadoEm === hojeStr(), semMedio: medioOutra });
  cartas[catId] = { texto: novo, status: "aberta" };
  estado.ultimaVez[novo] = hojeStr();
  salvar(); desenhar();
  celebrar("Tudo bem. Essa não volta — só se você quiser um dia. 🌿");
}
function desfazerVeto(texto) {
  estado.vetos = estado.vetos.filter(t => t !== texto);
  for (const c of CATEGORIAS)
    if (c.padrao.includes(texto) && !estado.listas[c.id].includes(texto))
      estado.listas[c.id].push(texto);
  salvar(); desenhar();
}

/* Guardar para amanhã — guardar para reencontrar, não fixar para
   executar (FIXAR-ATIVIDADE-CRIVO.md). Uma só guardada e um guardar
   por dia; substituta entra hoje e não pode ser guardada no mesmo
   dia; sem histórico, sem notificação, sem cobrança. */
let desfazerGuardada = null;

function podeGuardar(catId) {
  const hoje = hojeStr();
  return estado.config.guardarParaAmanha && !estado.guardada &&
         estado.guardouEm !== hoje && estado.listas[catId].length >= 2 &&
         cartasDeHoje()[catId].status === "aberta";
}

function guardarParaAmanha(catId) {
  if (!podeGuardar(catId)) return;
  const hoje = hojeStr();
  const amanha = hojeStr(new Date(Date.now() + 86400000));
  const cartas = cartasDeHoje();
  const texto = cartas[catId].texto;
  estado.guardada = { catId, texto, retornaEm: amanha };
  estado.guardouEm = hoje;
  /* Substituta da mesma categoria entra hoje. */
  const substituta = escolher(catId, { excluir: texto,
    pesado: estado.pesadoEm === hoje });
  cartas[catId] = { texto: substituta, status: "aberta" };
  estado.ultimaVez[substituta] = hoje;
  desfazerGuardada = { catId, texto };
  salvar(); desenhar();
  celebrarComDesfazer(
    "Guardada. Amanhã ela volta como uma das três. " +
    "Se não couber, você troca ou pula — sem problema.");
}

function desfazerGuardar() {
  if (!desfazerGuardada) return;
  const { catId, texto } = desfazerGuardada;
  desfazerGuardada = null;
  estado.guardada = null;
  estado.guardouEm = null;
  cartasDeHoje()[catId] = { texto, status: "aberta" };
  salvar(); desenhar();
}

/* Celebração com botão Desfazer por alguns segundos. */
function celebrarComDesfazer(frase) {
  const cfg = estado.config;
  const caixa = document.getElementById("celebracao");
  if (!caixa) return;
  caixa.innerHTML = `<p>${esc(frase)}</p>` +
    `<button type="button" data-desfazer-guardar>Desfazer</button>`;
  caixa.className = "celebracao visivel com-acao estilo-" + cfg.estilo;
  caixa.setAttribute("aria-hidden", "false");
  clearTimeout(timerCelebracao);
  timerCelebracao = setTimeout(() => {
    caixa.className = "celebracao";
    caixa.setAttribute("aria-hidden", "true");
    desfazerGuardada = null;
  }, 6000);
}

function marcar(catId, status) {
  const cartas = cartasDeHoje();
  const era = cartas[catId].status;
  const novo = era === status ? "aberta" : status;
  /* Primeira carta feita do dia? (antes desta marcação) */
  const jaHaviaFeita = CATEGORIAS.some(c => cartas[c.id].status === "feita");
  cartas[catId].status = novo;
  if (novo === "pulada" && ehPratico(catId, cartas[catId].texto))
    esfriar(cartas[catId].texto, 14);
  salvar(); desenhar();
  if (novo === "feita") {
    const todasFeitas = CATEGORIAS.every(c => cartas[c.id].status === "feita");
    if (todasFeitas) celebrar(estado.config.frases.tres, { chuva: true });
    else celebrar(jaHaviaFeita ? fraseDe(estado.config.frases[catId])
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
  const todasFeitas = CATEGORIAS.every(c => cartas[c.id].status === "feita");
  if (todasFeitas) celebrar(estado.config.frases.tres, { chuva: true });
  else celebrar(jaHaviaFeita ? estado.config.frases.observou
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

/* Fechar o dia com flores — a qualquer hora, com qualquer quantidade. */
function fecharODia() {
  estado.diaFechadoEm = hojeStr();
  salvar(); desenhar();
  celebrar(estado.config.frases.fechar, { chuva: true });
}

/* Modo "hoje tá pesado" — sem vergonha e sem dívida. */
function alternarPesado() {
  const hoje = hojeStr();
  estado.pesadoEm = estado.pesadoEm === hoje ? null : hoje;
  if (estado.pesadoEm === hoje) {
    /* Dia pesado: zero médio, zero casa prática, vida só lúdico.
       Cartas abertas que violam trocam em silêncio, sem dívida. */
    const cartas = cartasDeHoje();
    for (const c of CATEGORIAS) {
      const carta = cartas[c.id];
      if (carta.status === "aberta" &&
          !permitido(c.id, carta.texto, { pesado: true, relaxar: true })) {
        const texto = escolher(c.id, { excluir: carta.texto, pesado: true });
        cartas[c.id] = { texto, status: "aberta" };
        estado.ultimaVez[texto] = hoje;
      }
    }
  }
  salvar(); desenhar();
  if (estado.pesadoEm === hoje) celebrar(estado.config.frases.pesado);
}

/* "Fiz outra coisa" — mesma celebração, sem registro detalhado. */
function fizOutraCoisa() {
  estado.outraCoisaEm = hojeStr();
  salvar(); desenhar();
  celebrar(estado.config.frases.outraCoisa);
}

/* Caixinha de memórias — só o que ela escolher guardar. */
function guardarNaCaixinha(texto) {
  texto = (texto || "").trim();
  if (!texto) return;
  const hoje = hojeStr();
  if (estado.caixinha.some(m => m.texto === texto && m.data === hoje)) return;
  estado.caixinha.unshift({ texto, data: hoje });
  salvar(); desenhar();
  celebrar("Guardado na caixinha, para reler quando quiser. 🌸");
}
function tirarDaCaixinha(indice) {
  estado.caixinha.splice(indice, 1);
  salvar(); desenhar();
}

/* Sete encontros: sete dias diferentes de presença, sem prazo e sem
   contador visível. Surpresa única, sem escada de marcos depois. */
function registrarEncontro() {
  const hoje = hojeStr();
  if (!estado.encontros.dias.includes(hoje)) {
    estado.encontros.dias.push(hoje);
    salvar();
  }
  if (!estado.encontros.celebrado && estado.encontros.dias.length >= 7) {
    estado.encontros.celebrado = true;
    salvar();
    return estado.config.frases.encontros;
  }
  return "";
}

/* Aniversário de 1 ano do app — incondicional e discreto. */
function aniversario() {
  const inicio = new Date(estado.instaladoEm + "T12:00:00");
  const anos = Math.floor((Date.now() - inicio.getTime()) / (365.25 * 86400000));
  if (anos >= 1 && estado.ultimoAniversario !== anos) {
    estado.ultimoAniversario = anos;
    salvar();
    return estado.config.frases.aniversario;
  }
  return "";
}

/* Backup: exportar/importar o estado inteiro, só no aparelho dela. */
function exportarBackup() {
  const blob = new Blob([JSON.stringify(estado, null, 2)],
                        { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "hoje-so-tres-backup.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function importarBackup(arquivo) {
  const leitor = new FileReader();
  leitor.onload = () => {
    try {
      const e = JSON.parse(leitor.result);
      if (!e.listas || !e.dias || !e.rodizio) throw new Error("formato");
      if (!window.confirm("Trocar os dados deste aparelho pelos do backup?"))
        return;
      localStorage.setItem(CHAVE, JSON.stringify(e));
      estado = carregar();
      salvar(); desenhar();
      celebrar("Backup restaurado. Bom te ver por aqui. 🌸");
    } catch {
      window.alert("Esse arquivo não parece um backup do Hoje Só Três.");
    }
  };
  leitor.readAsText(arquivo);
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

const passinhosAbertos = new Set();
const listasAbertas = new Set();
let cantinhoIndice = -1;

function desenhar() {
  const cartas = cartasDeHoje();
  const hoje = hojeStr();
  const algumaFeita = CATEGORIAS.some(c => cartas[c.id].status === "feita") ||
                      estado.outraCoisaEm === hoje;
  const pesado = estado.pesadoEm === hoje;

  document.getElementById("data-hoje").textContent =
    new Date().toLocaleDateString("pt-BR",
      { weekday: "long", day: "numeric", month: "long" });
  /* Sem hierarquia entre 1, 2 ou 3 feitas: uma já é o dia funcionando. */
  document.getElementById("resumo").textContent = pesado
    ? "Hoje tá pesado, e tudo bem. Só respirar já conta. 🌿"
    : algumaFeita
      ? "Uma feita — o dia já está funcionando. 💚"
      : "Três cartinhas, sem pressa. Uma já faz o dia funcionar. 🌿";

  /* Tela inicial acolhedora sempre: flor e frase do dia, sem acumulado.
     O detalhe efêmero some amanhã sem deixar vazio. */
  const indiceDia = Math.floor(Date.now() / 86400000);
  const detalhe = document.getElementById("detalhe-dia");
  if (detalhe) {
    const flor = FLORES_DO_DIA[indiceDia % FLORES_DO_DIA.length];
    const frase = FRASES_DO_DIA[indiceDia % FRASES_DO_DIA.length];
    const ancora = estado.config.ancora
      ? `<span class="ancora">Seu momento costuma ser ${esc(estado.config.ancora)} — quando der. 🌿</span>`
      : "";
    detalhe.innerHTML =
      `<span class="flor-do-dia" aria-hidden="true">${flor}${algumaFeita ? "💚" : ""}</span>` +
      `<span>${esc(frase)}</span>` + ancora;
  }

  const btnPesado = document.getElementById("btn-pesado");
  if (btnPesado) btnPesado.textContent = pesado
    ? "Hoje tá mais leve 🌿" : "Hoje tá pesado";
  const btnFechar = document.getElementById("btn-fechar");
  if (btnFechar) btnFechar.textContent = estado.diaFechadoEm === hoje
    ? "Dia fechado com flores 🌸" : "Fechar o dia com flores 🌸";
  document.body.classList.toggle("pesado", pesado);

  document.getElementById("cartas").innerHTML = CATEGORIAS.map(c => {
    const carta = cartas[c.id];
    const rotulo = carta.status === "feita" ? "Feita 💚"
                 : carta.status === "pulada" ? "Hoje não, sem culpa 🌿" : "";
    const botaoObservou = c.id === "orquideas" && carta.status !== "feita"
      ? `<button data-acao="observou" data-cat="orquideas">Olhei, não precisava ✓</button>`
      : "";
    const passinho = passinhosAbertos.has(c.id)
      ? `<p class="passinho">${esc(PASSINHOS_PROPRIOS[carta.texto] || PASSINHOS[c.id])}</p>` : "";
    const linhaGuardada = carta.guardadaOntem
      ? `<p class="guardada-ontem">Você guardou esta ontem.</p>` : "";
    const botaoGuardar = podeGuardar(c.id)
      ? `<button data-guardar="${c.id}">Guardar para amanhã</button>` : "";
    const botaoCaixinha = carta.status === "feita"
      ? `<button data-caixinha="${c.id}">Guardar na caixinha 🌸</button>` : "";
    return `<article class="carta ${carta.status}">
      <h3>${c.emoji} ${c.titulo}</h3>
      <p class="texto">${esc(carta.texto)}</p>
      ${linhaGuardada}
      ${rotulo ? `<p class="rotulo">${rotulo}</p>` : ""}
      ${passinho}
      <div class="acoes">
        <button data-acao="feita" data-cat="${c.id}">Fiz ✓</button>
        ${botaoObservou}
        <button data-acao="trocar" data-cat="${c.id}">Trocar</button>
        <button data-acao="pulada" data-cat="${c.id}">Hoje não</button>
        <button data-passinho="${c.id}">Me ajuda a começar</button>
        ${carta.status === "aberta" ? `<button class="discreto" data-vetar="${c.id}">Não quero esta carta</button>` : ""}
        ${botaoGuardar}
        ${botaoCaixinha}
      </div>
    </article>`;
  }).join("");

  document.getElementById("listas").innerHTML = CATEGORIAS.map(c => `
    <details class="lista" data-lista="${c.id}"${listasAbertas.has(c.id) ? " open" : ""}>
      <summary>${c.emoji} ${c.titulo} <span class="contagem">(${estado.listas[c.id].length})</span></summary>
      <ul>${estado.listas[c.id].map((item, i) =>
        `<li><span>${esc(item)}</span>
           <button class="remover" data-remover="${c.id}" data-i="${i}"
             aria-label="Remover">×</button></li>`).join("")}
      </ul>
      <form data-adicionar="${c.id}">
        <input type="text" placeholder="Nova ideia ou bancada…" maxlength="120">
        <button type="submit">Adicionar</button>
      </form>
    </details>`).join("");

  desenharHistorico();
  desenharCaixinha();
  desenharConfig();
}

function desenharCaixinha() {
  const el = document.getElementById("caixinha");
  if (!el) return;
  el.innerHTML = estado.caixinha.length === 0
    ? `<p class="ajuda">Nada guardado ainda — e tudo bem. Quando algo merecer
       ficar, você guarda aqui. Sem calendário, sem total. 🌸</p>`
    : estado.caixinha.map((m, i) => {
        const data = new Date(m.data + "T12:00:00").toLocaleDateString("pt-BR",
          { day: "numeric", month: "long" });
        return `<div class="memoria"><p>${esc(m.texto)}</p>
          <span class="quando">${data}</span>
          <button class="remover" data-tirar-memoria="${i}"
            aria-label="Tirar da caixinha">×</button></div>`;
      }).join("");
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
        if (estado.outraCoisaEm === d) feitos.push("Fez outra coisa, do jeito dela 💚");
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
    <label class="opcao"><input type="checkbox" data-config="guardarParaAmanha"
      ${cfg.guardarParaAmanha ? "checked" : ""}> Guardar uma carta para amanhã</label>
    <p class="ajuda">Guardar é só reencontrar a carta amanhã, sem obrigação
      de fazer. Desligar apaga a guardada em silêncio.</p>
    <label class="opcao">Meu momento costuma ser
      <select data-config="ancora">
        <option value="" ${cfg.ancora === "" ? "selected" : ""}>Sem âncora</option>
        ${["depois do café", "depois do banho", "depois do almoço",
           "no fim da tarde", "à noite"].map(a =>
          `<option value="${a}" ${cfg.ancora === a ? "selected" : ""}>${a}</option>`).join("")}
      </select></label>
    <p class="ajuda">A âncora é só um convite gentil na tela inicial.
      Sem lembrete cobrando, sem horário que fecha.</p>
    <div class="backup">
      <button type="button" data-exportar>Exportar cópia de segurança</button>
      <label class="importar">Importar cópia
        <input type="file" accept="application/json" data-importar hidden></label>
      <p class="ajuda">A cópia guarda cartas, listas e caixinha num arquivo
        seu, para trocar de celular sem perder nada.</p>
    </div>
    ${estado.vetos.length ? `<details class="vetos">
      <summary>Cartas que você não quer (${estado.vetos.length})</summary>
      <p class="ajuda">Elas não aparecem mais. Se mudar de ideia, é só
        trazer de volta — sem justificativa, como foi o veto.</p>
      ${estado.vetos.map(t => `<div class="memoria"><p>${esc(t)}</p>
        <button type="button" data-desfazer-veto="${esc(t)}">Trazer de volta</button></div>`).join("")}
    </details>` : ""}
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
  if (b.hasAttribute("data-desfazer-guardar")) desfazerGuardar();
  else if (b.dataset.guardar) guardarParaAmanha(b.dataset.guardar);
  else if (b.dataset.vetar) vetar(b.dataset.vetar);
  else if (b.dataset.desfazerVeto) desfazerVeto(b.dataset.desfazerVeto);
  else if (b.dataset.acao === "trocar") trocar(b.dataset.cat);
  else if (b.dataset.acao === "observou") observou();
  else if (b.dataset.acao) marcar(b.dataset.cat, b.dataset.acao);
  else if (b.dataset.remover) remover(b.dataset.remover, Number(b.dataset.i));
  else if (b.dataset.passado) marcarPassado(b.dataset.passado, b.dataset.cat);
  else if (b.hasAttribute("data-salvar-frases")) salvarFrases();
  else if (b.id === "btn-fechar") fecharODia();
  else if (b.id === "btn-pesado") alternarPesado();
  else if (b.id === "btn-outra") fizOutraCoisa();
  else if (b.id === "btn-cantinho") {
    cantinhoIndice = (cantinhoIndice + 1) % CANTINHO.length;
    const el = document.getElementById("cantinho-texto");
    if (el) el.textContent = CANTINHO[cantinhoIndice];
  }
  else if (b.dataset.passinho) {
    const id = b.dataset.passinho;
    passinhosAbertos.has(id) ? passinhosAbertos.delete(id)
                             : passinhosAbertos.add(id);
    desenhar();
  }
  else if (b.dataset.caixinha)
    guardarNaCaixinha(cartasDeHoje()[b.dataset.caixinha].texto);
  else if (b.dataset.tirarMemoria !== undefined && b.dataset.tirarMemoria !== "")
    tirarDaCaixinha(Number(b.dataset.tirarMemoria));
  else if (b.hasAttribute("data-exportar")) exportarBackup();
});

document.addEventListener("change", ev => {
  const campo = ev.target.closest("[data-config]");
  if (!campo) return;
  const chave = campo.dataset.config;
  estado.config[chave] = campo.type === "checkbox" ? campo.checked : campo.value;
  if (chave === "guardarParaAmanha" && !campo.checked) estado.guardada = null;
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
  const formMemoria = ev.target.closest("form[data-memoria]");
  if (formMemoria) {
    guardarNaCaixinha(formMemoria.querySelector("input").value);
    formMemoria.reset();
  }
});

/* Listas colapsáveis: lembrar o que está aberto entre redesenhos. */
document.addEventListener("toggle", ev => {
  const d = ev.target.closest && ev.target.closest("details[data-lista]");
  if (!d) return;
  d.open ? listasAbertas.add(d.dataset.lista)
         : listasAbertas.delete(d.dataset.lista);
}, true);

document.addEventListener("change", ev => {
  const campo = ev.target.closest("[data-importar]");
  if (campo && campo.files && campo.files[0]) importarBackup(campo.files[0]);
});

const palcoChuva = document.getElementById("chuva");
if (palcoChuva) palcoChuva.addEventListener("click", () => {
  palcoChuva.className = "chuva"; palcoChuva.innerHTML = "";
});

desenhar();
const saudacao = saudacaoRetorno();
const surpresaEncontros = registrarEncontro();
const surpresaAniversario = aniversario();
if (surpresaAniversario) celebrar(surpresaAniversario, { chuva: true });
else if (surpresaEncontros) celebrar(surpresaEncontros, { chuva: true });
else if (saudacao) celebrar(saudacao);

if ("serviceWorker" in navigator) {
  /* Atualização automática ao abrir: procura versão nova e, quando
     ela assume, recarrega uma vez — ninguém fica preso em versão
     antiga. Sem rede, o cache segura o funcionamento offline. */
  let recarregou = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (recarregou) return;
    recarregou = true;
    window.location.reload();
  });
  navigator.serviceWorker.register("sw.js")
    .then(reg => reg.update())
    .catch(() => {});
}
