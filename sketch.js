let pescador;
let peixes = [];
let pontos = 0;
let fase = 1;
let velPeixeBase = 2;
let jogoAtivo = true;
let tempoInicial;
let canvas;

function setup() {
  canvas = createCanvas(800, 400);
  // Garantir foco no canvas para capturar as setas
  canvas.elt.tabIndex = 0;
  canvas.elt.focus();
  // Reforça foco quando o usuário clicar no jogo
  canvas.mousePressed(() => canvas.elt.focus());

  pescador = new Pescador();
  criarPeixes(5, velPeixeBase);
  tempoInicial = millis();
}

function draw() {
  background(0, 150, 255); // água

  // HUD: Cronômetro (ESQ) e Pontos (DIR)
  const tempoDecorrido = int((millis() - tempoInicial) / 1000);
  noStroke();
  fill(255);
  textSize(20);
  textAlign(LEFT, TOP);
  text("Tempo: " + tempoDecorrido + "s", 10, 10);
  textAlign(RIGHT, TOP);
  text("Pontos: " + pontos, width - 10, 10);

  if (!jogoAtivo) {
    desenharMensagemFinal();
    noLoop(); // para o draw
    return;
  }

  // Mostrar fase (opcional, ajuda visual)
  textAlign(CENTER, TOP);
  textSize(14);
  text("Fase: " + fase, width / 2, 12);

  // Jogo
  pescador.mover();   // agora usa keyIsDown para setas
  pescador.mostrar();

  for (let p of peixes) {
    p.mover();
    p.mostrar();

    if (pescador.pegar(p)) {
      pontos++;
      p.resetar(fase === 1 ? velPeixeBase : velPeixeBase * 1.25);
      verificarFase();
    }
  }
}

function criarPeixes(qtd, velocidade) {
  peixes = [];
  for (let i = 0; i < qtd; i++) {
    peixes.push(new Peixe(velocidade));
  }
}

function verificarFase() {
  // Vai para fase 2 ao atingir 3 pontos
  if (pontos === 3 && fase === 1) {
    fase = 2;
    const fator = 1.25; // +25%
    // Acelera peixes existentes
    for (let p of peixes) {
      p.velX *= fator;
      p.velY *= fator;
    }
  }
  // Termina ao atingir 6 pontos (3 na fase 1 + 3 na fase 2)
  if (pontos >= 6) {
    jogoAtivo = false;
  }
}

function desenharMensagemFinal() {
  // Overlay chamativo
  fill(0, 0, 0, 120);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textSize(44);
  fill(255, 255, 0);
  text("🎣 Parabéns pescador! 🎣", width / 2, height / 2 - 10);

  textSize(18);
  fill(255);
  text("Pontuação final: " + pontos, width / 2, height / 2 + 30);
}

// ===== Classes =====
class Pescador {
  constructor() {
    this.x = width / 2;
    this.y = height / 2;
    this.tamanho = 40;
    this.vel = 5;
  }

  mover() {
    // Movimento contínuo pelas setas
    if (keyIsDown(LEFT_ARROW))  this.x -= this.vel;
    if (keyIsDown(RIGHT_ARROW)) this.x += this.vel;
    if (keyIsDown(UP_ARROW))    this.y -= this.vel;
    if (keyIsDown(DOWN_ARROW))  this.y += this.vel;

    // Limites
    this.x = constrain(this.x, 0 + this.tamanho / 2, width - this.tamanho / 2);
    this.y = constrain(this.y, 0 + this.tamanho / 2, height - this.tamanho / 2);
  }

  mostrar() {
    // Um barquinho simples
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255, 200, 0);
    ellipse(0, 0, this.tamanho * 1.2, this.tamanho * 0.8);
    // "anzol" decorativo
    stroke(40);
    strokeWeight(2);
    line(0, this.tamanho * 0.4, 0, this.tamanho * 1.1);
    pop();
  }

  pegar(peixe) {
    const d = dist(this.x, this.y, peixe.x, peixe.y);
    return d < (this.tamanho / 2 + peixe.tamanho / 2);
  }
}

class Peixe {
  constructor(velocidade) {
    this.tamanho = 28;
    this.resetar(velocidade);
  }

  resetar(velocidade) {
    this.x = random(width);
    this.y = random(height);
    // Direção aleatória com leve variação
    const v = velocidade * random(0.9, 1.2);
    const ang = random(TWO_PI);
    this.velX = cos(ang) * v;
    this.velY = sin(ang) * v;
  }

  mover() {
    this.x += this.velX;
    this.y += this.velY;

    // Quita nas bordas
    if (this.x < 0 || this.x > width)  this.velX *= -1;
    if (this.y < 0 || this.y > height) this.velY *= -1;
  }

  mostrar() {
    push();
    translate(this.x, this.y);
    noStroke();
    fill(255, 100, 100);
    // Corpo
    ellipse(0, 0, this.tamanho, this.tamanho * 0.7);
    // Cauda
    triangle(-this.tamanho * 0.6, 0,
             -this.tamanho * 0.95, -this.tamanho * 0.2,
             -this.tamanho * 0.95,  this.tamanho * 0.2);
    pop();
  }
}
