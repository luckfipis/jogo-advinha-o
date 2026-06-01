// ============================================================
// Jogo de Adivinhação de Números
// ============================================================

// ------ VARIÁVEIS DO JOGO ------

var numeroSecreto;          // número gerado aleatoriamente
var tentativasRestantes;    // contador de tentativas
var MAXIMO_TENTATIVAS = 10; // número máximo de tentativas
var jogoAtivo;              // controla se o jogo está em andamento


// ------ INICIALIZAÇÃO ------

/**
 * Gera um número inteiro aleatório entre min e max (inclusivo).
 * Usa Math.random() multiplicado pelo intervalo.
 */
function gerarNumeroAleatorio(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Inicializa (ou reinicia) todas as variáveis e a interface do jogo.
 */
function iniciarJogo() {
  // Gera o número secreto entre 1 e 100
  numeroSecreto      = gerarNumeroAleatorio(1, 100);
  tentativasRestantes = MAXIMO_TENTATIVAS;
  jogoAtivo          = true;

  // Atualiza a interface
  atualizarCoracoes();
  atualizarTentativasTexto();

  document.getElementById("palpite").value    = "";
  document.getElementById("palpite").disabled = false;
  document.getElementById("btn-chutar").disabled = false;

  definirMensagem("Digite um número e clique em Chutar!", "");

  // Oculta histórico e termômetro
  document.getElementById("historico-wrap").classList.remove("visivel");
  document.getElementById("historico").innerHTML = "";
  document.getElementById("termometro-wrap").classList.remove("visivel");
  document.getElementById("termometro-marcador").style.display = "none";

  // Fecha overlay
  var overlay = document.getElementById("overlay");
  overlay.classList.remove("visivel");
  overlay.setAttribute("aria-hidden", "true");

  // Foca no input
  document.getElementById("palpite").focus();
}

// Inicia o jogo assim que a página carrega
iniciarJogo();


// ------ LÓGICA PRINCIPAL ------

/**
 * Chamada ao clicar em "Chutar".
 * Valida o palpite, compara com o número secreto e atualiza o jogo.
 */
function chutar() {
  if (!jogoAtivo) return;

  var inputEl = document.getElementById("palpite");
  var palpite = parseInt(inputEl.value);

  // 1. Validação: deve ser número inteiro entre 1 e 100
  if (isNaN(palpite) || palpite < 1 || palpite > 100) {
    definirMensagem("⚠ Digite um número válido entre 1 e 100.", "aviso");
    inputEl.classList.add("shake");
    inputEl.addEventListener("animationend", function() {
      inputEl.classList.remove("shake");
    }, { once: true });
    inputEl.value = "";
    inputEl.focus();
    return;
  }

  // 2. Decrementa a tentativa
  tentativasRestantes--;

  // 3. Adiciona o palpite ao histórico
  adicionarHistorico(palpite);

  // 4. Atualiza termômetro
  atualizarTermometro(palpite);

  // 5. Compara o palpite com o número secreto
  if (palpite === numeroSecreto) {
    // ✅ Acertou!
    var tentativasUsadas = MAXIMO_TENTATIVAS - tentativasRestantes;
    definirMensagem("🎉 Você acertou em " + tentativasUsadas + " tentativa(s)!", "acerto");
    encerrarJogo(true);

  } else if (tentativasRestantes === 0) {
    // ❌ Sem tentativas restantes
    definirMensagem("Você perdeu! O número secreto era " + numeroSecreto + ".", "erro");
    encerrarJogo(false);

  } else if (palpite < numeroSecreto) {
    // O número secreto é maior que o palpite
    definirMensagem("📈 O número secreto é MAIOR que " + palpite + ".", "maior");
    adicionarChip(palpite, "maior");

  } else {
    // O número secreto é menor que o palpite
    definirMensagem("📉 O número secreto é MENOR que " + palpite + ".", "menor");
    adicionarChip(palpite, "menor");
  }

  // 6. Atualiza contadores visuais
  atualizarCoracoes();
  atualizarTentativasTexto();

  // 7. Limpa o input e foca novamente
  inputEl.value = "";
  inputEl.focus();
}

/**
 * Encerra o jogo: desabilita inputs e mostra o overlay.
 * @param {boolean} venceu
 */
function encerrarJogo(venceu) {
  jogoAtivo = false;
  document.getElementById("palpite").disabled    = true;
  document.getElementById("btn-chutar").disabled = true;

  // Configura o overlay de acordo com o resultado
  if (venceu) {
    document.getElementById("overlay-icon").textContent     = "🏆";
    document.getElementById("overlay-titulo").textContent   = "Parabéns!";
    document.getElementById("overlay-titulo").style.color   = "#34D399";
    document.getElementById("overlay-subtitulo").innerHTML  =
      "Você descobriu o número <strong>" + numeroSecreto + "</strong> em " +
      (MAXIMO_TENTATIVAS - tentativasRestantes) + " tentativa(s).";
  } else {
    document.getElementById("overlay-icon").textContent     = "💀";
    document.getElementById("overlay-titulo").textContent   = "Você perdeu!";
    document.getElementById("overlay-titulo").style.color   = "#F87171";
    document.getElementById("overlay-subtitulo").innerHTML  =
      "O número secreto era <strong>" + numeroSecreto + "</strong>.<br/>Tente novamente!";
  }

  var overlay = document.getElementById("overlay");
  overlay.classList.add("visivel");
  overlay.setAttribute("aria-hidden", "false");
}

/**
 * Reinicia o jogo (chamada pelo botão "Jogar novamente").
 */
function novoJogo() {
  iniciarJogo();
}


// ------ INTERFACE / UTILITÁRIOS ------

/**
 * Define a mensagem exibida ao jogador.
 * @param {string} texto
 * @param {string} classe - 'maior' | 'menor' | 'acerto' | 'erro' | 'aviso' | ''
 */
function definirMensagem(texto, classe) {
  var el = document.getElementById("mensagem");
  el.textContent = texto;
  el.className   = "mensagem " + classe;
}

/**
 * Atualiza os ícones de coração conforme as tentativas restantes.
 */
function atualizarCoracoes() {
  var el = document.getElementById("coracoes");
  var html = "";

  for (var i = 0; i < MAXIMO_TENTATIVAS; i++) {
    if (i < tentativasRestantes) {
      html += "❤️";
    } else {
      html += "🖤";
    }
  }

  el.innerHTML = html;
}

/**
 * Atualiza o texto com o número de tentativas restantes.
 */
function atualizarTentativasTexto() {
  var el = document.getElementById("tentativas-texto");

  if (tentativasRestantes === 0) {
    el.textContent = "Sem tentativas restantes";
  } else if (tentativasRestantes === 1) {
    el.textContent = "1 tentativa restante";
  } else {
    el.textContent = tentativasRestantes + " tentativas restantes";
  }
}

/**
 * Exibe o histórico de palpites e mostra o termômetro.
 * A lógica do chip é separada para não duplicar ao acertar.
 * @param {number} palpite
 */
function adicionarHistorico(palpite) {
  document.getElementById("historico-wrap").classList.add("visivel");
  document.getElementById("termometro-wrap").classList.add("visivel");
}

/**
 * Adiciona um chip de palpite ao histórico.
 * @param {number} palpite
 * @param {string} tipo - 'maior' | 'menor'
 */
function adicionarChip(palpite, tipo) {
  var historico = document.getElementById("historico");
  var chip = document.createElement("span");
  chip.className   = "chip " + tipo;
  chip.textContent = palpite + (tipo === "maior" ? " ↑" : " ↓");
  historico.appendChild(chip);
}

/**
 * Atualiza a posição do marcador no termômetro visual.
 * O termômetro representa a escala de 1 a 100.
 * @param {number} palpite
 */
function atualizarTermometro(palpite) {
  var pct = ((palpite - 1) / 99) * 100;

  var faixa    = document.getElementById("termometro-faixa");
  var marcador = document.getElementById("termometro-marcador");

  faixa.style.width      = pct + "%";
  marcador.style.display = "block";
  marcador.style.left    = pct + "%";

  // Cor do marcador: frio (roxo) → quente (verde)
  if (palpite < numeroSecreto) {
    marcador.style.borderColor = "#FBBF24";
    marcador.style.boxShadow   = "0 0 0 3px rgba(251,191,36,0.25)";
  } else if (palpite > numeroSecreto) {
    marcador.style.borderColor = "#7C6FFF";
    marcador.style.boxShadow   = "0 0 0 3px rgba(124,111,255,0.25)";
  } else {
    marcador.style.borderColor = "#34D399";
    marcador.style.boxShadow   = "0 0 0 3px rgba(52,211,153,0.25)";
  }
}


// ------ ATALHO DE TECLADO ------

// Permite pressionar Enter para chutar
document.getElementById("palpite").addEventListener("keydown", function(e) {
  if (e.key === "Enter") {
    chutar();
  }
});
