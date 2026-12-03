// Preferências locais de acessibilidade; não envia dados para a API.
(() => {
  const CHAVE_PREFERENCIAS = 'bemviver-acessibilidade'
  const ESCALAS = [90, 100, 110, 120]
  const PADRAO = { escala: 100, contraste: false, links: false, movimento: false }

  function carregarPreferencias() {
    try {
      const salvas = JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS) || '{}')
      return {
        escala: ESCALAS.includes(salvas.escala) ? salvas.escala : PADRAO.escala,
        contraste: salvas.contraste === true,
        links: salvas.links === true,
        movimento: salvas.movimento === true,
      }
    } catch (erro) {
      console.error('Não foi possível carregar as preferências de acessibilidade.', erro)
      return { ...PADRAO }
    }
  }

  const preferencias = carregarPreferencias()
  const widget = document.createElement('aside')
  widget.className = 'acessibilidade-widget'
  widget.setAttribute('aria-label', 'Acessibilidade')
  widget.innerHTML = `
    <button class="acessibilidade-abrir" id="acessibilidade-abrir" type="button" aria-label="Abrir opções de acessibilidade" aria-expanded="false" aria-controls="acessibilidade-painel">
      <span class="acessibilidade-icone" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" focusable="false">
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" stroke-width="1.5"/>
          <circle cx="12" cy="6.8" r="1.5" fill="currentColor"/>
          <path d="M12 9.2v4m-4.1-3.1 4.1 1 4.1-1m-4.1 3.2-2.7 4.1m2.7-4.1 2.7 4.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
      <span class="acessibilidade-rotulo">Acessibilidade</span>
    </button>
    <section class="acessibilidade-painel" id="acessibilidade-painel" aria-labelledby="acessibilidade-titulo" hidden>
      <header class="acessibilidade-cabecalho">
        <div>
          <h2 id="acessibilidade-titulo">Acessibilidade</h2>
          <p>Deixe a página mais confortável para você.</p>
        </div>
        <button class="acessibilidade-fechar" id="acessibilidade-fechar" type="button" aria-label="Fechar opções de acessibilidade">&times;</button>
      </header>
      <div class="acessibilidade-conteudo">
        <div class="acessibilidade-grupo">
          <p class="acessibilidade-grupo-titulo">Tamanho da página</p>
          <div class="acessibilidade-zoom">
            <output id="acessibilidade-escala" aria-live="polite">100%</output>
            <div class="acessibilidade-botoes-zoom">
              <button type="button" id="acessibilidade-diminuir" aria-label="Diminuir tamanho da página">A−</button>
              <button type="button" id="acessibilidade-aumentar" aria-label="Aumentar tamanho da página">A+</button>
            </div>
          </div>
        </div>
        <div class="acessibilidade-grupo">
          <p class="acessibilidade-grupo-titulo">Recursos visuais</p>
          <div class="acessibilidade-alternancia">
            <button type="button" data-preferencia="contraste" aria-pressed="false">
              <span>Alto contraste</span><span class="acessibilidade-estado">Desativado</span>
            </button>
            <button type="button" data-preferencia="links" aria-pressed="false">
              <span>Destacar links</span><span class="acessibilidade-estado">Desativado</span>
            </button>
            <button type="button" data-preferencia="movimento" aria-pressed="false">
              <span>Reduzir animações</span><span class="acessibilidade-estado">Desativado</span>
            </button>
          </div>
        </div>
        <button class="acessibilidade-restaurar" id="acessibilidade-restaurar" type="button">Restaurar padrão</button>
        <p class="acessibilidade-status" id="acessibilidade-status" role="status" aria-live="polite"></p>
      </div>
    </section>
  `
  document.body.append(widget)

  const raiz = document.documentElement
  const botaoAbrir = widget.querySelector('#acessibilidade-abrir')
  const painel = widget.querySelector('#acessibilidade-painel')
  const botaoFechar = widget.querySelector('#acessibilidade-fechar')
  const escala = widget.querySelector('#acessibilidade-escala')
  const status = widget.querySelector('#acessibilidade-status')

  function salvarPreferencias() {
    try {
      localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias))
      return true
    } catch (erro) {
      console.error('Não foi possível salvar as preferências de acessibilidade.', erro)
      status.textContent = 'O ajuste foi aplicado, mas não pôde ser salvo neste navegador.'
      return false
    }
  }

  function atualizarAlternancias() {
    for (const botao of widget.querySelectorAll('[data-preferencia]')) {
      const ativa = preferencias[botao.dataset.preferencia]
      botao.setAttribute('aria-pressed', String(ativa))
      botao.querySelector('.acessibilidade-estado').textContent = ativa ? 'Ativado' : 'Desativado'
    }
  }

  function aplicarPreferencias(mensagem) {
    raiz.style.zoom = preferencias.escala === PADRAO.escala ? '' : `${preferencias.escala}%`
    raiz.classList.toggle('acessibilidade-contraste', preferencias.contraste)
    raiz.classList.toggle('acessibilidade-links', preferencias.links)
    raiz.classList.toggle('acessibilidade-movimento-reduzido', preferencias.movimento)
    escala.textContent = `${preferencias.escala}%`
    widget.querySelector('#acessibilidade-diminuir').disabled = preferencias.escala <= ESCALAS[0]
    widget.querySelector('#acessibilidade-aumentar').disabled = preferencias.escala >= ESCALAS[ESCALAS.length - 1]
    atualizarAlternancias()
    if (mensagem) status.textContent = mensagem
  }

  function fechar(devolverFoco = false) {
    painel.hidden = true
    botaoAbrir.setAttribute('aria-expanded', 'false')
    if (devolverFoco) botaoAbrir.focus()
  }

  botaoAbrir.addEventListener('click', () => {
    if (!painel.hidden) {
      fechar()
      return
    }

    const botaoAssistente = document.querySelector('#assistente-abrir')
    if (botaoAssistente?.getAttribute('aria-expanded') === 'true') botaoAssistente.click()
    painel.hidden = false
    botaoAbrir.setAttribute('aria-expanded', 'true')
    widget.querySelector('#acessibilidade-fechar').focus()
  })

  botaoFechar.addEventListener('click', () => fechar(true))
  painel.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') fechar(true)
  })

  document.querySelector('#assistente-abrir')?.addEventListener('click', () => {
    if (!painel.hidden) fechar()
  })
  for (const gatilho of document.querySelectorAll('[data-abrir-assistente]')) {
    gatilho.addEventListener('click', () => {
      if (!painel.hidden) fechar()
    })
  }

  widget.querySelector('#acessibilidade-diminuir').addEventListener('click', () => {
    preferencias.escala = Math.max(ESCALAS[0], preferencias.escala - 10)
    aplicarPreferencias(`Visualização em ${preferencias.escala}%.`)
    salvarPreferencias()
  })
  widget.querySelector('#acessibilidade-aumentar').addEventListener('click', () => {
    preferencias.escala = Math.min(ESCALAS[ESCALAS.length - 1], preferencias.escala + 10)
    aplicarPreferencias(`Visualização em ${preferencias.escala}%.`)
    salvarPreferencias()
  })

  for (const botao of widget.querySelectorAll('[data-preferencia]')) {
    botao.addEventListener('click', () => {
      const nome = botao.dataset.preferencia
      preferencias[nome] = !preferencias[nome]
      aplicarPreferencias(`${botao.querySelector('span').textContent}: ${preferencias[nome] ? 'ativado' : 'desativado'}.`)
      salvarPreferencias()
    })
  }

  widget.querySelector('#acessibilidade-restaurar').addEventListener('click', () => {
    Object.assign(preferencias, PADRAO)
    aplicarPreferencias('Preferências restauradas.')
    salvarPreferencias()
  })

  aplicarPreferencias()
})()
