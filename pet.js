(() => {
  const pet = document.getElementById('critter');
  if (!pet) return;

  const corpo = pet.querySelector('.in');
  const balao = pet.querySelector('.say');
  if (!corpo || !balao) return;

  const falasNotebook = [
    'Oxe, mais uma reunião...',
    'Oxe, bug na linha sem código?',
    'Vou trancar essa faculdade!',
    'Esqueci de colocar ;',
    'A daily não era só 15 minutos?',
    'Na minha máquina funciona!'
  ];

  const falasClique = [
    'Oxe, me assustou!',
    'Tô ocupadíssimo aqui!',
    'Não salva assim não...'
  ];

  const movimentoReduzido = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let x = Math.max(0, (window.innerWidth - 44) / 2);
  let direcao = 1;
  let estado = 'inicio';
  let destino = null;
  let ultimaFala = '';
  let timerBalao;
  let timerEstado;
  let ultimoFrame = 0;

  function limiteDireito() {
    return Math.max(0, window.innerWidth - 110);
  }

  function sortearFala(frases) {
    const disponiveis = frases.filter((frase) => frase !== ultimaFala);
    const lista = disponiveis.length ? disponiveis : frases;
    ultimaFala = lista[Math.floor(Math.random() * lista.length)];
    return ultimaFala;
  }

  function posicionarBalao() {
    const largura = balao.offsetWidth;
    const esquerda = Math.max(
      12,
      Math.min(window.innerWidth - largura - 12, x + 22 - largura / 2)
    );
    balao.style.left = `${esquerda - x}px`;
  }

  function falar(texto, duracao = 5500) {
    balao.textContent = texto;
    balao.classList.add('on');
    posicionarBalao();
    clearTimeout(timerBalao);
    timerBalao = setTimeout(() => {
      balao.classList.remove('on');
      balao.textContent = '';
    }, duracao);
  }

  function atualizarPosicao() {
    pet.style.transform = `translateX(${x}px)`;
    corpo.style.transform = `scaleX(${direcao})`;
    if (balao.classList.contains('on')) posicionarBalao();
  }

  function mudarEstado(novoEstado) {
    estado = novoEstado;
    pet.classList.toggle('working', estado === 'trabalhando');
    pet.classList.toggle('scared', estado === 'assustado');
  }

  function irParaMesa() {
    if (estado !== 'andando' || movimentoReduzido) return;
    destino = Math.random() < 0.5 ? 0 : limiteDireito();
    direcao = destino >= x ? 1 : -1;
  }

  function trabalhar() {
    destino = null;
    direcao = x > window.innerWidth / 2 ? -1 : 1;
    mudarEstado('trabalhando');
    falar(sortearFala(falasNotebook));
    clearTimeout(timerEstado);
    timerEstado = setTimeout(() => {
      mudarEstado('andando');
      direcao *= -1;
    }, 7500);
  }

  function animar(tempo) {
    const intervalo = ultimoFrame
      ? Math.min((tempo - ultimoFrame) / 1000, 0.05)
      : 0;
    ultimoFrame = tempo;

    if (estado === 'andando' && destino !== null) {
      const distancia = destino - x;
      const passo = 125 * intervalo;
      if (Math.abs(distancia) <= passo) {
        x = destino;
        trabalhar();
      } else {
        direcao = distancia > 0 ? 1 : -1;
        x += direcao * passo;
      }
    } else if (estado === 'andando' || estado === 'assustado') {
      const velocidade = estado === 'assustado' ? 200 : 78;
      x += direcao * velocidade * intervalo;
      if (x >= limiteDireito()) {
        x = limiteDireito();
        direcao = -1;
      } else if (x <= 0) {
        x = 0;
        direcao = 1;
      }
    }

    atualizarPosicao();
    requestAnimationFrame(animar);
  }

  corpo.addEventListener('click', () => {
    if (estado === 'inicio') return;
    clearTimeout(timerEstado);
    destino = null;
    mudarEstado('assustado');
    falar(sortearFala(falasClique), 2200);
    timerEstado = setTimeout(() => mudarEstado('andando'), 950);
  });

  corpo.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault();
      corpo.click();
    }
  });

  function centralizar() {
    if (estado === 'inicio') {
      x = Math.max(0, (window.innerWidth - 44) / 2);
    } else {
      x = Math.min(x, limiteDireito());
      if (destino !== null) destino = Math.min(destino, limiteDireito());
    }
    atualizarPosicao();
  }

  atualizarPosicao();
  window.addEventListener('resize', centralizar);

  setTimeout(() => {
    falar('Bem-vindo à página do perfil do meu criador!', 6500);

    setTimeout(() => {
      mudarEstado('andando');

      if (!movimentoReduzido) {
        requestAnimationFrame(animar);
        setInterval(() => {
          if (estado === 'andando' && destino === null) {
            if (Math.random() < 0.65) irParaMesa();
            else direcao *= -1;
          }
        }, 3200);
      }
    }, 6500);
  }, 3000);
})();