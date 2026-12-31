const configuracao = {
  foto: "",
  portfolio: ""
};

if (configuracao.foto) {
  const foto = document.getElementById("avatar");
  foto.onload = () => {
    foto.hidden = false;
    document.getElementById("initials").hidden = true;
  };
  foto.onerror = () => {
    foto.hidden = true;
    document.getElementById("initials").hidden = false;
  };
  foto.src = configuracao.foto;
}

if (configuracao.portfolio) {
  const link = document.getElementById("portfolio");
  link.href = configuracao.portfolio;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.removeAttribute("aria-disabled");
  link.classList.remove("unavailable");
  document.getElementById("portfolio-description").textContent = "Conheça meus projetos";
}

const botoesTema = document.querySelectorAll("[data-theme]");
function aplicarTema(tema) {
  document.documentElement.classList.toggle("light", tema === "light");
  botoesTema.forEach((botao) => {
    botao.setAttribute("aria-pressed", String(botao.dataset.theme === tema));
  });
}
let temaSalvo = null;
try { temaSalvo = localStorage.getItem("dev-links-tema"); } catch (_) {  }
aplicarTema(temaSalvo === "light" ? "light" : "dark");
botoesTema.forEach((botao) => {
  botao.addEventListener("click", () => {
    aplicarTema(botao.dataset.theme);
    atualizarCoresOndas();
    try { localStorage.setItem("dev-links-tema", botao.dataset.theme); } catch (_) {  }
  });
});

const canvas = document.getElementById("network");
const ctx = canvas.getContext("2d");
const movimentoReduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
let largura = 0;
let altura = 0;
let fase = 0;
let ultimoTempo = 0;
let quadro = 0;
let cor = "";

function desenharOndas() {
  if (!ctx || !largura || !altura) return;

  ctx.clearRect(0, 0, largura, altura);

  for (let camada = 0; camada < 2; camada++) {
    for (let linha = 0; linha < 24; linha++) {
      ctx.beginPath();

      for (let passo = 0; passo <= 100; passo++) {
        const u = passo / 100;
        const x = u * largura;
        const onda = Math.sin(u * 6 + fase * (camada ? -0.6 : 0.7) + linha * 0.075);
        const curva = Math.sin(u * 3.8 - fase * 0.35 + linha * 0.045);
        const y = altura * (camada ? 0.06 : 0.68)
          + linha * altura * 0.014
          + onda * altura * 0.13
          + curva * altura * 0.085;

        if (passo === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      ctx.strokeStyle = `rgba(${cor}, ${camada ? 0.09 : 0.24})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
  }
}

function atualizarCoresOndas() {
  cor = getComputedStyle(document.documentElement).getPropertyValue("--network").trim();
  desenharOndas();
}

function redimensionarOndas() {
  if (!ctx) return;

  largura = window.innerWidth;
  altura = window.innerHeight;
  const escala = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(largura * escala);
  canvas.height = Math.round(altura * escala);
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
  atualizarCoresOndas();
}

function animarOndas(tempo) {
  if (ultimoTempo) fase += Math.min(tempo - ultimoTempo, 50) * 0.0005;
  ultimoTempo = tempo;
  desenharOndas();
  quadro = requestAnimationFrame(animarOndas);
}

function iniciarOndas() {
  cancelAnimationFrame(quadro);
  ultimoTempo = 0;
  if (movimentoReduzido.matches) desenharOndas();
  else if (ctx) quadro = requestAnimationFrame(animarOndas);
}

window.addEventListener("resize", redimensionarOndas);
movimentoReduzido.addEventListener("change", iniciarOndas);
redimensionarOndas();
iniciarOndas();
