import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/kalnia/latin-500.css'
import '@fontsource/alegreya-sans/latin-400.css'
import '@fontsource/alegreya-sans/latin-700.css'
import '@fontsource/la-belle-aurore/latin-400.css'
import './estilo.css'
import Cena3D from './Cena3D.js'
import { CENAS, CARTA, ASSINATURA, NATAL_1, ALT, MUSICA } from './roteiro.js'

const alturaCena = c => 1.25 + (c.fotos?.length || 0) * .95 + (c.rolo ? 1.9 : 0) + (c.anel ? 1.1 : 0) + (c.arvore ? 1.3 : 0) - (c.fotos && !c.rolo ? .55 : 0)
const arquivo = i => `./fotos/${String(i).padStart(2, '0')}.webp`

function Contador() {
  const h = new Date(), d = Math.max(0, Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - NATAL_1) / 864e5))
  return <p className="contador"><b>{d}</b> dias desde aquele Natal</p>
}
function Bilhete() {
  const [v, set] = useState(false)
  return <button className={'bilhete' + (v ? ' virado' : '')} onClick={() => set(!v)} aria-label={v ? 'Verso do ingresso: válido por 2027 inteiro, se você quiser' : 'Ingresso de cinema. Toque para virar'}>
    <span className="face"><b>Sessão da gente</b><i>Sarah e Victor, lado a lado</i><small>Toque para virar</small></span>
    <span className="face verso"><b>Válido em 2027</b><i>O ano inteiro, se você quiser.</i></span>
  </button>
}

// Player oficial do YouTube. "Noite Feliz" só toca se ele não carregar.
function Musica({ aceso, aoPronto, aoTocar, ctrl }) {
  const caixa = useRef(), [ok, setOk] = useState(false), [toca, setToca] = useState(false), cb = useRef(aoTocar); cb.current = aoTocar
  useEffect(() => {
    window.onYouTubeIframeAPIReady = () => {
      if (!caixa.current) return
      new window.YT.Player(caixa.current.appendChild(document.createElement('div')), {
        videoId: MUSICA, width: '100%', height: 200, playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: e => { ctrl.current = e.target; setOk(true); aoPronto() },
          onStateChange: ({ data: d, target: p }) => { if (d === 0) p.playVideo(); if (d === 1) { setToca(true); cb.current(true) } if (d === 2) { setToca(false); cb.current(false) } },
          onError: () => { ctrl.current = null; setOk(false); cb.current('erro') },
        },
      })
    }
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true; document.body.append(s)
    return () => { s.remove(); ctrl.current?.destroy?.() }
  }, [])
  return <div className={'player' + (aceso && ok ? ' visivel' : '')}><p>{toca ? 'Essa é pra você. Role para assistir' : 'Dá o play e role a página'}</p><div ref={caixa} /></div>
}

function App() {
  const ctrl = useRef(), video = useRef(false)
  const tela = useRef(), eng = useRef(), som = useRef(), barras = useRef(), ceu = useRef()
  const [carga, setCarga] = useState(0), [aceso, setAceso] = useState(false), [mudo, setMudo] = useState(false), [sem3d, setSem] = useState(false), [estrela, setEstrela] = useState(false)

  useEffect(() => {
    history.scrollRestoration = 'manual'; scrollTo(0, 0)
    let e; try { e = eng.current = new Cena3D(tela.current, setCarga) } catch { setSem(true); setCarga(1); return }
    if (location.hash === '#teste') window.__e = e
    let raf, ant = performance.now(), larg = innerWidth
    const mede = () => { e.tamanho(); e.vh = document.querySelector('.abertura').offsetHeight; e.tops = [...document.querySelectorAll('[data-cena]')].map(s => ({ top: s.offsetTop, h: s.offsetHeight })) }
    const passo = n => {
      const dt = (n - ant) / 1000; ant = n; e.rolagem = scrollY
      const i = CENAS.findIndex(c => c.rolo), s = e.tops[i]
      if (s) { const q = (scrollY - s.top) / e.vh, k = Math.min(1, Math.max(0, Math.min((q + .3) / .4, (s.h / e.vh - .85 - q) / .4))); barras.current.style.setProperty('--b', k) }
      const f = e.tops[e.tops.length - 1]; if (f) ceu.current.style.setProperty('--c', Math.min(1, Math.max(0, ((scrollY - f.top) / e.vh + .22) / .17)))
      if (!window.__pausa) e.quadro(dt); raf = requestAnimationFrame(passo)
    }
    mede(); document.fonts?.ready.then(mede); raf = requestAnimationFrame(passo)
    const red = () => { if (innerWidth !== larg || innerWidth > 800) { larg = innerWidth; mede() } }
    let px = null, x0 = 0, y0 = 0
    const des = ev => { px = x0 = ev.clientX; y0 = ev.clientY; e.toque(ev.clientX / innerWidth, 1 - ev.clientY / e.h) }
    const mov = ev => { if (px !== null) { e.arrasta(ev.clientX - px); px = ev.clientX } if (px !== null || ev.pointerType === 'mouse') e.toque(ev.clientX / innerWidth, 1 - ev.clientY / e.h) }
    const sol = ev => { if (px !== null && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 12) { e.reage(ev.clientX, ev.clientY); if (e.naEstrela(ev.clientX, ev.clientY)) { e.celebra(); setEstrela(true) } } px = null }
    const can = () => { px = null }
    const vis = () => { ant = performance.now(); if (document.hidden) som.current?.pause(); else if (som.current?.dataset.on) som.current.play().catch(() => {}) }
    const L = [['resize', red], ['pointerdown', des], ['pointermove', mov], ['pointerup', sol], ['pointercancel', can]]
    L.forEach(([k, f]) => addEventListener(k, f, { passive: true })); document.addEventListener('visibilitychange', vis)
    return () => { cancelAnimationFrame(raf); L.forEach(([k, f]) => removeEventListener(k, f)); document.removeEventListener('visibilitychange', vis); e.fim() }
  }, [])
  useEffect(() => { document.documentElement.classList.toggle('preso', !aceso); document.documentElement.classList.toggle('sem3d', sem3d) }, [aceso, sem3d])

  const pronto = carga > .25
  const acender = ev => {
    if (aceso || !pronto) return
    const x = ev.clientX || innerWidth / 2, y = ev.clientY || innerHeight * .45
    eng.current?.acender(x / innerWidth, 1 - y / innerHeight); setAceso(true)
    if (ctrl.current) { setMudo(true); ctrl.current.playVideo() } else reserva()
  }
  const reserva = () => { const a = som.current; a.volume = .8; a.dataset.on = '1'; a.play().catch(() => setMudo(true)) }
  const tocou = t => {
    if (t === 'erro') { video.current = false; if (aceso) reserva(); return }
    video.current = t; setMudo(!t); if (t) { som.current.dataset.on = ''; som.current.pause() }
  }
  const alterna = () => {
    const c = ctrl.current, a = som.current
    if (c) { if (video.current) c.pauseVideo(); else c.playVideo(); return }
    if (a.paused) { a.dataset.on = '1'; a.play().catch(() => {}); setMudo(false) } else { a.dataset.on = ''; a.pause(); setMudo(true) }
  }

  return <>
    <canvas ref={tela} className="tela" aria-hidden="true" />
    <div ref={barras} className="barras" aria-hidden="true"><i /><i /></div>
    <audio ref={som} src="./noite-feliz.mp3" loop preload="auto" />
    {aceso && <button className="som" onClick={alterna} aria-label={mudo ? 'Ligar a música' : 'Desligar a música'}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" />{mudo && <path d="M3 3l18 18" />}</svg></button>}
    <main>
      <section className={'abertura' + (aceso ? ' acesa' : '')}>
        {!aceso && <button className="acender" onClick={acender} disabled={!pronto}>
          <span className="grande">Sarah,</span>
          <span className="linha">antes de você, meu céu era só azul.</span>
          <span className="toque">{pronto ? 'Toque no céu' : 'Misturando as tintas…'}</span></button>}
        {aceso && <div className="titulo">
          <p className="chegou">Aí você chegou.</p>
          <h1>Azul e Amarelo</h1>
          <p className="linha">Um filme de Natal sobre nós dois.</p>
          <p className="role">Role para assistir</p></div>}
        <Musica aceso={aceso} ctrl={ctrl} aoPronto={() => { if (eng.current) eng.current.player = true }} aoTocar={tocou} />
      </section>
      {CENAS.map(c => <section key={c.id} data-cena style={{ '--h': alturaCena(c) }} className={(c.trigo ? 'trigo ' : '') + (c.grande ? 'forte' : '')}>
        <div className="quadro"><div className="texto">
          <h2>{c.h}</h2><p>{c.p}</p>
          {c.contador && <Contador />}{c.nota && <p className="nota">{c.nota}</p>}{c.rolo && <Bilhete />}{c.dica && <p className="nota">{c.dica}</p>}
          {c.estrela && <button className="botao" onClick={() => { eng.current?.celebra(); setEstrela(true) }}>{estrela ? 'Acender de novo' : 'Acender a estrela'}</button>}
        </div></div>
        <div className="reserva">{(c.fotos || c.anel || c.arvore).filter(i => ALT[i]).map(i => <img key={i} src={arquivo(i)} alt={ALT[i]} loading="lazy" />)}</div>
      </section>)}
      <section data-cena className="carta"><div>{CARTA.map((l, i) => <p key={i}>{l}</p>)}<p className="assina">{ASSINATURA}</p></div></section>
      <section data-cena className="fim"><p className="ceu" ref={ceu}>Eu sou o azul.</p><div><p className="chao">Você é o amarelo.</p>
        <button className="botao escuro" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>Ver de novo</button></div></section>
    </main></>
}
createRoot(document.getElementById('root')).render(<App />)
