// Reels da Antena Rock (1080x1920, 30 fps, sem som: a música entra no app do Instagram).
// Cada reel é uma página com animações CSS. O script pausa as animações, avança quadro a quadro
// e manda cada captura para o ffmpeg. As gravações de tela do site vêm de capturas feitas antes.
// Uso: NODE_PATH=$(npm root -g) node marca/redes-sociais/reels.mjs <saida> [pasta-das-capturas]
//   SO=prefixo   gera só os reels cujo nome começa assim
//   PREVIA=1     em vez do vídeo, salva alguns quadros soltos para conferir
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readdirSync, renameSync, rmSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { C, FONTES, marca, nome, nomeLinha, faixas, ondas, fundo, rotulo, ponto, icone, vinil, equalizador, contorno, pilula } from './gerar.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const SAIDA = resolve(process.argv[2] || 'reels');
const CAPS = resolve(process.argv[3] || join(SAIDA, 'capturas'));
const FFMPEG = existsSync('/usr/local/bin/ffmpeg') ? '/usr/local/bin/ffmpeg' : 'ffmpeg';
const FPS = 30;
const TMP = join(SAIDA, '.html');

// ---------- Peças de animação ----------
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const CSS = `
@keyframes up{from{opacity:0;transform:translateY(70px)}to{opacity:1;transform:none}}
@keyframes down{from{opacity:0;transform:translateY(-50px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
@keyframes zoom{from{opacity:0;transform:scale(1.35)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes sai{from{opacity:1}to{opacity:0}}
@keyframes esq{from{opacity:0;transform:translateX(-140px)}to{opacity:1;transform:none}}
@keyframes dir{from{opacity:0;transform:translateX(140px)}to{opacity:1;transform:none}}
@keyframes gira{to{transform:rotate(360deg)}}
@keyframes barra{from{transform:scaleY(.15)}to{transform:scaleY(1)}}
@keyframes pulso{from{transform:scale(1)}to{transform:scale(1.07)}}
@keyframes risca{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes passa{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes conta{0%{opacity:0;transform:scale(1.8)}25%{opacity:1;transform:scale(1)}85%{opacity:1}100%{opacity:0;transform:scale(.8)}}
.cena{position:absolute;inset:0}
.ab{position:absolute}`;
/** animação de entrada: tipo, início (s), duração (s) */
const ent = (tipo, t, d = 0.6) => `${tipo} ${d}s ${EASE} ${t}s both`;
const anim = (...partes) => `animation:${partes.join(',')};`;
/** Cena que aparece em t0 e some em t1 (sem t1, fica até o fim) */
const cena = (t0, t1, html, extra = '') => `<div class="cena" style="${anim(`fade .3s ease ${t0}s both`, ...(t1 ? [`sai .3s ease ${t1 - 0.3}s forwards`] : []))}${extra}">${html}</div>`;
const topo = `<div class="ab" style="left:0;right:0;top:150px;display:flex;justify-content:center;align-items:center;gap:20px">${marca(64)}${nomeLinha(40)}</div>`;
const titulo = (txt, px, t, top, extra = '') => `<div class="ab" style="left:90px;right:90px;top:${top}px;text-align:center;font:700 ${px}px/1.02 SG;letter-spacing:${-px * 0.025}px;${anim(ent('up', t, 0.7))}${extra}">${txt}</div>`;
const texto = (txt, px, t, top, cor = '#d9d2e3', extra = '') => `<div class="ab" style="left:110px;right:110px;top:${top}px;text-align:center;font:500 ${px}px/1.35 SG;color:${cor};${anim(ent('up', t, 0.7))}${extra}">${txt}</div>`;
const etiqueta = (txt, t, top, cor = C.sinal) => `<div class="ab" style="left:0;right:0;top:${top}px;display:flex;justify-content:center;gap:16px;align-items:center;${anim(ent('down', t, 0.5))}">${ponto(16)}${rotulo(txt, 32, cor)}</div>`;
/** Equalizador que pulsa */
const eqVivo = (w, h, n, t0 = 0, op = 1) => `<div class="ab" style="display:flex;align-items:flex-end;gap:${(w / n) * 0.3}px;width:${w}px;height:${h}px;opacity:${op}">
${Array.from({ length: n }, (_, i) => `<div style="flex:1;height:100%;border-radius:999px;transform-origin:bottom;background:linear-gradient(0deg,${C.sinal},${C.neon});${anim(`barra ${(0.32 + ((i * 37) % 11) / 22).toFixed(2)}s ease-in-out ${(t0 - ((i * 53) % 17) / 20).toFixed(2)}s infinite alternate both`)}"></div>`).join('')}</div>`;
const discoGirando = (size, cor, txt, px, t, extra = '') => `<div class="ab" style="width:${size}px;height:${size}px;${extra};${anim(ent('pop', t, 0.8))}"><div style="width:100%;height:100%;${anim('gira 3.2s linear 0s infinite')}">${vinil(size, cor)}</div>
<div style="position:absolute;inset:0;display:grid;place-items:center;font:800 ${px}px Orbitron;color:${C.palco}">${txt}</div></div>`;

/** Cartão final igual em todos: marca, endereço e convite */
const fim = (t0, chamada = 'Ouça ao vivo') => cena(t0, null, `${ondas(540, 760, 160, 110, 9, 0.08)}
<div class="ab" style="left:0;right:0;top:470px;display:flex;justify-content:center;${anim(ent('pop', t0 + 0.1, 0.7))}">${marca(300)}</div>
<div class="ab" style="left:0;right:0;top:830px;display:flex;justify-content:center;${anim(ent('up', t0 + 0.3, 0.7))}">${nome(170, { alinhar: 'center' })}</div>
<div class="ab" style="left:0;right:0;top:1200px;display:flex;justify-content:center;${anim(ent('up', t0 + 0.55, 0.6))}">${pilula(chamada.toUpperCase())}</div>
<div class="ab" style="left:0;right:0;top:1360px;text-align:center;font:600 58px SG;letter-spacing:1px;${anim(ent('up', t0 + 0.75, 0.6))}">antenarock.com.br</div>
${faixas(1.4, 'bottom:110px')}`, `background:${C.palco};${fundoCss()}`);
const fundoCss = () => fundo(1.1).replace('background:', 'background:');

/** Celular com a gravação de tela dentro (as imagens trocam quadro a quadro) */
const celular = (top, larg, t) => {
  const alt = Math.round(larg * (1688 / 780));
  return `<div class="ab" style="left:${(1080 - larg - 28) / 2}px;top:${top}px;padding:14px;border-radius:78px;background:#1b1a22;box-shadow:0 0 0 2px #34323e,0 40px 140px rgba(225,29,46,.35),0 0 220px rgba(124,58,237,.25);${anim(ent('up', t, 0.9))}">
<div style="width:${larg}px;height:${alt}px;border-radius:64px;overflow:hidden;background:#000"><img id="tela" style="width:100%;height:100%;display:block"></div></div>`;
};
/** Legenda em faixa por cima do vídeo */
const legenda = (t0, t1, n, txt) => `<div class="ab" style="left:70px;right:70px;top:250px;display:flex;gap:26px;align-items:center;${anim(ent('esq', t0, 0.5), `sai .3s ease ${t1 - 0.3}s forwards`)}">
${n ? `<div style="flex:none;width:104px;height:104px;border-radius:50%;background:${C.sinal};display:grid;place-items:center;font:800 54px Orbitron;box-shadow:0 0 50px rgba(225,29,46,.6)">${n}</div>` : ''}
<div style="font:700 64px/1.08 SG;letter-spacing:-1px">${txt}</div></div>`;

// ---------- Os reels ----------
const R = [];
/** nome, duração (s), html, capa (s), telas: {dir, t0} */
const reel = (arq, dur, html, capa, tela) => R.push({ arq, dur, html, capa, tela });

// Quinta 3: Ozzy faria 78 anos
reel('qui-03-reel-ozzy-78', 11, `
${cena(0, 3.4, `${topo}
${etiqueta('3 de dezembro', 0.2, 520)}
<div class="ab" style="left:0;right:0;top:640px;display:flex;justify-content:center;${anim(ent('zoom', 0.4, 0.9))}">${contorno('78', 560, C.valvula, 'Orbitron', 800)}</div>
${titulo('Ozzy Osbourne faria 78 anos hoje', 92, 1.2, 1220)}`)}
${cena(3.4, 8.2, `${topo}
${discoGirando(820, '#7C3AED', '1948 · 2025', 34, 3.5, 'left:130px;top:330px')}
${titulo('Aston, Birmingham, 1948.', 74, 4.2, 1250)}
${texto('O último show foi em Villa Park, no dia 5 de julho de 2025.', 50, 5.4, 1380)}`)}
${cena(8.2, 11, `<div class="ab" style="left:0;right:0;top:640px;display:flex;justify-content:center;${anim(ent('pop', 8.3, 0.7))}">${marca(220)}</div>
${titulo('Black Sabbath toda terça, 23h', 96, 8.6, 940)}
<div class="ab" style="left:0;right:0;top:1250px;text-align:center;font:600 56px SG;${anim(ent('up', 9.2, 0.6))}">antenarock.com.br</div>
${faixas(1.4, 'bottom:110px')}`)}`, 1.9);

// Sexta 4: como pedir música (gravação do site)
reel('sex-04-reel-como-pedir-musica', 11.6, `
${cena(0, 1.8, `${topo}${etiqueta('Passo a passo', 0.1, 640)}${titulo('Como pedir música na Antena Rock', 120, 0.3, 740)}${eqVivo(700, 220, 18, 0, 0.9).replace('class="ab" style="', 'class="ab" style="left:190px;top:1240px;')}`)}
${cena(1.8, 9.2, `${celular(470, 560, 1.8)}
${legenda(1.9, 3.0, 1, 'Entra em antenarock.com.br')}
${legenda(3.0, 4.4, 2, 'Desce até Peça sua música')}
${legenda(4.4, 5.9, 3, 'Digita a banda ou a música')}
${legenda(5.9, 9.2, 4, 'Escolhe e envia. Ela entra na fila.')}`)}
${fim(9.2, 'Fazer pedido')}`, 0.9, { dir: 'pedido', t0: 2.2 });

// Sábado 5: a grade de sábado, animada
const SAB = [['07h', 'Antena Rock Mix', '#dc2626'], ['10h', 'Rock Anos 70', '#ca8a04'], ['13h', 'Rock Nacional', '#16a34a'], ['14h', 'Pesado', '#64748b'], ['17h', 'Arena Rock', '#db2777'], ['20h', 'Clássicos Internacionais', '#ea580c'], ['23h', 'Especial The Smiths', '#4338ca']];
const linhaGrade = ([h, p, cor], i, t, top, alto = 112) => `<div class="ab" style="left:90px;right:90px;top:${top + i * alto}px;height:${alto - 18}px;display:flex;align-items:center;gap:34px;padding:0 34px;border-radius:26px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);${anim(ent('dir', t + i * 0.22, 0.55))}">
<div style="width:12px;align-self:stretch;margin:20px 0;border-radius:6px;background:${cor}"></div>
<div style="font:800 46px Orbitron;width:150px">${h}</div><div style="font:600 48px SG">${p}</div></div>`;
reel('sab-05-reel-sabado', 10.5, `
${cena(0, 2.2, `${topo}<div class="ab" style="left:0;right:0;top:680px;display:flex;justify-content:center;${anim(ent('zoom', 0.1, 0.9))}">${contorno('SÁBADO', 170, C.valvula, 'Orbitron', 800)}</div>
${titulo('O dia inteiro de rock', 84, 0.8, 1000)}`)}
${cena(2.2, 8.0, `${topo}${etiqueta('Hoje, sábado', 2.3, 330)}${SAB.map((l, i) => linhaGrade(l, i, 2.5, 430, 128)).join('')}`)}
${fim(8.0)}`, 4.6);

// Domingo 6: leve a rádio com você (celular desenhado)
const telaBloq = async (t) => `<div class="ab" style="left:250px;top:430px;width:580px;height:1180px;border-radius:80px;padding:14px;background:#1b1a22;box-shadow:0 0 0 2px #34323e,0 40px 140px rgba(124,58,237,.35);${anim(ent('up', t, 0.9))}">
<div style="position:relative;width:100%;height:100%;border-radius:66px;overflow:hidden;background:radial-gradient(80% 50% at 30% 10%,rgba(225,29,46,.55),transparent 70%),radial-gradient(80% 60% at 80% 100%,rgba(124,58,237,.6),transparent 70%),#0b0a10">
<div style="position:absolute;left:0;right:0;top:120px;text-align:center;font:300 150px/1 SG;color:#fff">23:04</div>
<div style="position:absolute;left:0;right:0;top:100px;text-align:center;font:500 30px SG;color:#e9e4f0;margin-top:-50px">domingo, 6 de dezembro</div>
<div style="position:absolute;left:30px;right:30px;top:420px;padding:30px;border-radius:40px;background:rgba(30,28,38,.72);backdrop-filter:blur(20px);${anim(ent('up', t + 0.9, 0.6))}">
<div style="display:flex;gap:24px;align-items:center"><div style="width:110px;height:110px;border-radius:24px;background:${C.palco};display:grid;place-items:center">${marca(84)}</div>
<div><div style="font:700 34px SG;color:#fff">Antena Rock ao vivo</div><div style="font:500 28px SG;color:#bdb6c9;margin-top:6px">Especial Iron Maiden</div></div></div>
<div style="height:8px;border-radius:4px;background:rgba(255,255,255,.18);margin:34px 0 26px"><div style="height:100%;width:100%;border-radius:4px;background:linear-gradient(90deg,${C.sinal},${C.neon});transform-origin:left;${anim(`risca 6s linear ${t + 1}s both`)}"></div></div>
<div style="display:flex;justify-content:center;gap:90px;align-items:center">${await icone('skip-back', 54, '#fff', 2)}${await icone('pause', 70, '#fff', 2.4)}${await icone('skip-forward', 54, '#fff', 2)}</div></div>
</div></div>`;
reel('dom-06-reel-leve-a-radio', 11, `
${cena(0, 2.4, `${topo}${titulo('Leve a rádio com você', 124, 0.2, 640)}${texto('No celular, no carro, no trabalho.', 54, 0.9, 1000)}`)}
${cena(2.4, 5.6, `${await telaBloq(2.4)}${legenda(2.6, 5.6, 0, 'Toca com a tela bloqueada')}`)}
${cena(5.6, 8.4, `${topo}<div class="ab" style="left:0;right:0;top:520px;display:flex;justify-content:center;${anim(ent('pop', 5.7, 0.7))}"><div style="width:420px;height:420px;border-radius:50%;background:rgba(124,58,237,.16);border:2px solid rgba(124,58,237,.45);display:grid;place-items:center;${anim(`pulso 1s ease-in-out 6.4s infinite alternate both`)}">${await icone('car', 240, C.valvula, 1.4)}</div></div>
${titulo('No Bluetooth do carro também', 96, 6.1, 1060)}
${texto('Abre o site, aperta o play e pronto.', 52, 6.7, 1300)}`)}
${fim(8.4)}`, 3.6);

// Segunda 7: os especiais das 23h da semana
const ESPECIAIS = [['Seg', 'Queen', '#F59E0B'], ['Ter', 'Black Sabbath', '#7C3AED'], ['Qua', 'David Bowie', '#06B6D4'], ['Qui', 'Alice In Chains', '#64748B'], ['Sex', 'Ramones', '#16A34A'], ['Sáb', 'The Smiths', '#4338CA'], ['Dom', 'Iron Maiden', '#94A3B8']];
reel('seg-07-reel-especiais-23h', 11, `
${cena(0, 2.6, `${topo}${discoGirando(700, C.sinal, '23H', 80, 0.1, 'left:190px;top:420px')}${titulo('Toda noite, às 23h, um especial', 92, 0.9, 1220)}`)}
${cena(2.6, 8.4, `${topo}${etiqueta('Especiais da semana', 2.7, 330)}
${ESPECIAIS.map(([d, b, cor], i) => `<div class="ab" style="left:90px;right:90px;top:${430 + i * 128}px;height:110px;display:flex;align-items:center;gap:34px;padding:0 34px;border-radius:26px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);${anim(ent('dir', 2.9 + i * 0.24, 0.55))}">
<div style="width:64px;height:64px;border-radius:50%;background:${cor};box-shadow:0 0 30px ${cor}"></div><div style="font:800 40px Orbitron;width:120px;color:#bdb6c9">${d.toUpperCase()}</div><div style="font:700 52px SG">${b}</div></div>`).join('')}`)}
${fim(8.4)}`, 5.2);

// Terça 8: John Lennon
reel('ter-08-reel-john-lennon', 10.5, `
${cena(0, 3.2, `${topo}${etiqueta('Nesta data', 0.2, 600)}
<div class="ab" style="left:0;right:0;top:700px;display:flex;justify-content:center;${anim(ent('zoom', 0.4, 0.9))}">${contorno('1980', 300, C.valvula, 'Orbitron', 800)}</div>
${titulo('8 de dezembro, Nova York', 84, 1.2, 1050)}`)}
${cena(3.2, 7.6, `${topo}
<div class="ab" style="left:240px;top:420px;width:600px;height:600px;border-radius:50%;border:16px solid ${C.valvula};${anim(ent('pop', 3.3, 0.8))}"></div>
<div class="ab" style="left:240px;top:420px;width:600px;height:600px;display:grid;place-items:center;font:700 150px SG;letter-spacing:-4px;${anim(ent('fade', 3.8, 0.8))}">40</div>
${titulo('John Lennon tinha 40 anos', 88, 4.3, 1130)}
${texto('Uma homenagem da Antena Rock.', 52, 5.2, 1370)}`)}
${fim(7.6)}`, 5.4);

// Quarta 9: lendas do acervo, discos passando
const LENDAS = [['Heartbreak Hotel', 'Elvis Presley', '1956', '#E11D2E'], ['Gita', 'Raul Seixas', '1974', '#F59E0B'], ['Bohemian Rhapsody', 'Queen', '1975', '#7C3AED'], ['Back in Black', 'AC/DC', '1980', '#E11D2E'], ['The Trooper', 'Iron Maiden', '1983', '#334155'], ['Clocks', 'Coldplay', '2002', '#06B6D4']];
reel('qua-09-reel-lendas-do-acervo', 12, `
${cena(0, 2.2, `${topo}${etiqueta('No site', 0.1, 640)}${titulo('Lendas & Histórias', 130, 0.3, 730)}${texto('Cada lenda tem a história por trás da música.', 52, 1.0, 1030)}`)}
${LENDAS.map(([m, b, a, cor], i) => { const t0 = 2.2 + i * 1.15; return cena(t0, t0 + 1.15, `${topo}
${discoGirando(640, cor, a, 64, t0, 'left:220px;top:420px')}
<div class="ab" style="left:80px;right:80px;top:1150px;text-align:center;font:700 ${m.length > 14 ? 86 : 104}px/1 SG;letter-spacing:-2px;${anim(ent('up', t0 + 0.1, 0.5))}">${m}</div>
<div class="ab" style="left:0;right:0;top:1290px;text-align:center;font:500 52px SG;color:#d9d2e3;${anim(ent('up', t0 + 0.2, 0.5))}">${b}</div>`); }).join('')}
${fim(9.1, 'Ler as lendas')}`, 3.0);

// Quinta 10: quiz "qual é a banda?"
const pista = (n, txt, t) => `<div class="ab" style="left:90px;right:90px;top:${440 + n * 230}px;display:flex;gap:34px;align-items:center;padding:40px;border-radius:34px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);${anim(ent('dir', t, 0.55))}">
<div style="flex:none;width:96px;height:96px;border-radius:50%;background:${C.neon};display:grid;place-items:center;font:800 46px Orbitron">${n + 1}</div><div style="font:600 56px/1.15 SG">${txt}</div></div>`;
reel('qui-10-reel-quiz-qual-banda', 12, `
${cena(0, 1.8, `${topo}<div class="ab" style="left:0;right:0;top:560px;display:flex;justify-content:center;${anim(ent('pop', 0.1, 0.7))}">${contorno('?', 520, C.sinal, 'SG', 700)}</div>${titulo('Qual é a banda?', 130, 0.5, 1150)}`)}
${cena(1.8, 6.4, `${topo}${etiqueta('3 pistas', 1.9, 330)}${pista(0, 'Formada em Londres, em 1975', 2.0)}${pista(1, 'O mascote se chama Eddie', 3.2)}${pista(2, 'Os fãs gritam Up the Irons!', 4.4)}`)}
${cena(6.4, 8.0, `${['3', '2', '1'].map((n, i) => `<div class="ab" style="left:0;right:0;top:620px;text-align:center;font:800 520px/1 Orbitron;color:${C.sinal};${anim(`conta .53s ease ${6.4 + i * 0.53}s both`)}">${n}</div>`).join('')}`)}
${cena(8.0, 10.2, `${topo}<div class="ab" style="left:0;right:0;top:640px;display:flex;justify-content:center;${anim(ent('zoom', 8.0, 0.6))}">${contorno('IRON', 300, C.valvula, 'Orbitron', 800)}</div>
<div class="ab" style="left:0;right:0;top:920px;display:flex;justify-content:center;${anim(ent('zoom', 8.2, 0.6))}">${contorno('MAIDEN', 230, C.sinal, 'Orbitron', 800)}</div>
${texto('Especial todo domingo, às 23h', 58, 8.8, 1240, C.valvula)}`)}
${fim(10.2)}`, 1.0);

// Sexta 11: o que toca hoje
const SEXTA = [['07h', 'Clássicos Internacionais', '#ea580c'], ['11h', 'Especial Elvis Presley', '#be123c'], ['12h', 'Rock Nacional', '#16a34a'], ['13h', 'Rock Anos 70', '#ca8a04'], ['15h', 'Pesado', '#64748b'], ['17h', 'Alternativo', '#0891b2'], ['19h', 'Arena Rock', '#db2777'], ['23h', 'Especial Ramones', '#15803d']];
reel('sex-11-reel-o-que-toca-hoje', 11, `
${cena(0, 2.2, `${topo}<div class="ab" style="left:0;right:0;top:640px;display:flex;justify-content:center;${anim(ent('zoom', 0.1, 0.9))}">${contorno('SEXTA', 190, C.valvula, 'Orbitron', 800)}</div>${titulo('O que toca hoje', 100, 0.8, 990)}`)}
${cena(2.2, 8.4, `${topo}${etiqueta('Hoje, sexta', 2.3, 330)}${SEXTA.map((l, i) => linhaGrade(l, i, 2.5, 420, 122)).join('')}`)}
${fim(8.4)}`, 5.0);

// Sábado 12: tour pelo site (gravação)
reel('sab-12-reel-tour-pelo-site', 16, `
${cena(0, 1.6, `${topo}${etiqueta('Tour rápido', 0.1, 660)}${titulo('Conhece o site da rádio?', 120, 0.3, 760)}`)}
${cena(1.6, 13.8, `${celular(470, 560, 1.6)}
${legenda(1.7, 3.4, 0, 'Ao vivo, 24 horas por dia')}
${legenda(3.4, 5.4, 0, 'Lendas & Histórias')}
${legenda(5.4, 7.2, 0, 'Peça sua música')}
${legenda(7.2, 9.0, 0, 'A grade do dia')}
${legenda(9.0, 10.8, 0, 'Fale com a gente')}
${legenda(10.8, 13.8, 0, 'Notícias novas todo dia')}`)}
${fim(13.8, 'Visitar o site')}`, 0.8, { dir: 'tour', t0: 1.8 });

// Domingo 13: domingo pesado
reel('dom-13-reel-domingo-pesado', 10.5, `
${cena(0, 7.8, `${topo}
<div class="ab" style="left:0;right:0;top:430px;display:flex;justify-content:center;${anim(ent('zoom', 0.1, 0.9))}">${contorno('DOMINGO', 136, C.valvula, 'Orbitron', 800)}</div>
<div class="ab" style="left:0;right:0;top:590px;display:flex;justify-content:center;${anim(ent('zoom', 0.4, 0.9))}">${contorno('PESADO', 160, C.sinal, 'Orbitron', 800)}</div>
${eqVivo(900, 300, 24, 0).replace('class="ab" style="', 'class="ab" style="left:90px;top:860px;')}
<div class="ab" style="left:90px;right:90px;top:1220px;display:flex;justify-content:space-between;${anim(ent('up', 1.6, 0.6))}">
<div><div style="font:800 96px Orbitron">20H</div><div style="font:600 48px SG;color:#d9d2e3;margin-top:8px">Pesado</div></div>
<div style="text-align:right;${anim(ent('up', 2.4, 0.6))}"><div style="font:800 96px Orbitron;color:${C.sinal}">23H</div><div style="font:600 48px SG;color:#d9d2e3;margin-top:8px">Especial Iron Maiden</div></div></div>`)}
${fim(7.8)}`, 3.2);

// ---------- 14 a 20 de dezembro: reels com música do acervo ----------
// Cada um usa um trecho da própria música (arquivo da pasta Clássicos Internacionais).
const MUSICAS = process.env.MUSICAS || join(SAIDA, 'musicas');
/** Reel de uma música: abertura com o disco, três fatos e o cartão final */
const reelMusica = (arq, { musica, banda, ano, cor, fatos, audio, inicio }) => {
  const T = 15, F0 = 3.4, F1 = 11.6, passo = (F1 - F0) / fatos.length;
  const px = musica.length > 22 ? 84 : musica.length > 14 ? 104 : 132;
  reel(arq, T, `
${cena(0, F0, `${topo}${etiqueta('Tocando agora', 0.1, 330)}
${discoGirando(720, cor, ano, 64, 0.2, 'left:180px;top:420px')}
<div class="ab" style="left:70px;right:70px;top:1200px;text-align:center;font:700 ${px}px/1 SG;letter-spacing:${-px * 0.03}px;${anim(ent('up', 0.5, 0.7))}">${musica}</div>
<div class="ab" style="left:0;right:0;top:${1200 + px * (musica.length > 22 ? 2.2 : 1.25)}px;text-align:center;font:500 56px SG;color:#d9d2e3;${anim(ent('up', 0.8, 0.7))}">${banda}</div>`)}
${cena(F0, F1, `${topo}
<div class="ab" style="left:0;right:0;top:330px;text-align:center;font:600 40px SG;color:${C.valvula};opacity:.8;${anim(ent('down', F0, 0.5))}">${musica} · ${banda}</div>
${eqVivo(900, 260, 26, 0, 0.22).replace('class="ab" style="', 'class="ab" style="left:90px;top:1180px;')}
${fatos.map((f, i) => { const t = F0 + i * passo; return `<div class="ab" style="left:0;right:0;top:0;bottom:0;${anim(`fade .3s ease ${t}s both`, ...(i < fatos.length - 1 ? [`sai .3s ease ${t + passo - 0.3}s forwards`] : []))}">
<div class="ab" style="left:0;right:0;top:520px;text-align:center;font:800 150px/1 Orbitron;color:${cor};text-shadow:0 0 60px ${cor};${anim(ent('pop', t + 0.05, 0.5))}">${f[0]}</div>
<div class="ab" style="left:100px;right:100px;top:740px;text-align:center;font:700 ${f[1].length > 60 ? 70 : 84}px/1.12 SG;letter-spacing:-1.5px;${anim(ent('up', t + 0.15, 0.55))}">${f[1]}</div></div>`; }).join('')}`)}
${cena(0, F1, `<div class="ab" style="left:80px;right:80px;top:1520px;display:flex;align-items:center;gap:28px;padding:26px 30px;border-radius:34px;background:rgba(20,18,28,.78);border:1px solid rgba(255,255,255,.1);box-shadow:0 20px 60px rgba(0,0,0,.5);${anim(ent('up', 0.3, 0.6))}">
<div style="flex:none;width:96px;height:96px;${anim('gira 3.2s linear 0s infinite')}">${vinil(96, cor)}</div>
<div style="flex:1;min-width:0"><div style="font:700 22px Orbitron;letter-spacing:4px;color:${C.sinal}">● ANTENA ROCK AO VIVO</div>
<div style="font:700 40px SG;margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${musica}</div><div style="font:500 30px SG;color:#bdb6c9">${banda}</div>
<div style="height:6px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:14px"><div style="height:100%;border-radius:3px;background:linear-gradient(90deg,${C.sinal},${C.neon});transform-origin:left;${anim(`risca ${F1}s linear 0s both`)}"></div></div></div></div>`)}
${fim(F1)}`, 2.2);
  R[R.length - 1].audio = { arquivo: join(MUSICAS, audio), inicio };
};
reelMusica('seg-14-reel-africa', { musica: 'Africa', banda: 'Toto', ano: '1982', cor: '#F59E0B', audio: 'Toto - Africa.mp3', inicio: 84,
  fatos: [['1982', 'Saiu no disco Toto IV'], ['Nº 1', 'Chegou ao topo da parada americana em fevereiro de 1983'], ['7H', 'Clássicos Internacionais, de segunda a sexta']] });
reelMusica('ter-15-reel-kashmir', { musica: 'Kashmir', banda: 'Led Zeppelin', ano: '1975', cor: '#C2410C', audio: 'Led Zeppelin - Kashmir.mp3', inicio: 2,
  fatos: [['1975', 'Está no disco duplo Physical Graffiti'], ['MARROCOS', 'Robert Plant escreveu a letra numa estrada no sul do Marrocos'], ['CAXEMIRA', 'A banda nunca tinha ido lá quando gravou']] });
reelMusica('qua-16-reel-born-to-be-wild', { musica: 'Born To Be Wild', banda: 'Steppenwolf', ano: '1968', cor: '#E11D2E', audio: 'Steppenwolf - Born To Be Wild.mp3', inicio: 68,
  fatos: [['1968', 'Lançada pelo Steppenwolf'], ['1969', 'Virou trilha do filme Easy Rider'], ['METAL', 'A letra fala em heavy metal thunder, um dos primeiros usos do termo no rock']] });
reelMusica('qui-17-reel-message-in-a-bottle', { musica: 'Message In A Bottle', banda: 'The Police', ano: '1979', cor: '#06B6D4', audio: 'The Police - Message In A Bottle.mp3', inicio: 156,
  fatos: [['1979', 'Abre o disco Reggatta de Blanc'], ['Nº 1', 'Primeiro single do The Police no topo da parada britânica'], ['STING', 'Escreveu a música sozinho']] });
reelMusica('sex-18-reel-dont-stop-believin', { musica: "Don't Stop Believin'", banda: 'Journey', ano: '1981', cor: '#7C3AED', audio: "Journey - Don't Stop Believin'.mp3", inicio: 0,
  fatos: [['1981', 'Saiu no disco Escape'], ['Nº 9', 'Melhor posição na parada americana'], ['2007', 'Tocou na última cena de Família Soprano']] });
reelMusica('sab-19-reel-layla', { musica: 'Layla', banda: 'Derek & The Dominos', ano: '1970', cor: '#DB2777', audio: 'Derek & The Dominos - Layla.mp3', inicio: 0.5,
  fatos: [['1970', 'Derek & The Dominos era a banda de Eric Clapton'], ['SLIDE', 'Duane Allman toca a guitarra slide'], ['PATTIE', 'Clapton escreveu pensando em Pattie Boyd']] });
reelMusica('dom-20-reel-dont-fear-the-reaper', { musica: "(Don't Fear) The Reaper", banda: 'Blue Öyster Cult', ano: '1976', cor: '#64748B', audio: "Blue Öyster Cult - (Don't Fear) The Reaper.mp3", inicio: 0.3,
  fatos: [['1976', 'Saiu no disco Agents of Fortune'], ['Nº 12', 'Melhor posição na parada americana'], ['2000', 'Virou o esquete More Cowbell, no Saturday Night Live']] });

// ---------- Filmagem ----------
mkdirSync(TMP, { recursive: true });
const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
for (const r of R) {
  if (process.env.SO && !new RegExp(`^(${process.env.SO})`).test(r.arq)) continue;
  const f = join(TMP, r.arq + '.html');
  writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${FONTES}${CSS}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:1080px;height:1920px;overflow:hidden}
body{position:relative;${fundo(1.1)}color:${C.valvula};font-family:SG}</style></head><body>${r.html}</body></html>`);
  await pg.goto(pathToFileURL(f).href);
  await pg.evaluate(() => document.fonts.ready);
  await pg.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const quadros = r.tela ? readdirSync(join(CAPS, r.tela.dir)).filter((x) => x.endsWith('.jpg')).sort().map((x) => pathToFileURL(join(CAPS, r.tela.dir, x)).href) : [];
  const posicionar = async (t) => {
    await pg.evaluate(async ({ ms, src }) => {
      document.getAnimations().forEach((a) => { a.currentTime = ms; });
      const img = document.getElementById('tela');
      if (img && src && img.getAttribute('src') !== src) { img.src = src; await img.decode().catch(() => {}); }
    }, { ms: t * 1000, src: quadros.length ? quadros[Math.max(0, Math.min(quadros.length - 1, Math.floor((t - r.tela.t0) * FPS)))] : null });
  };
  // capa: um quadro parado, em JPG
  await posicionar(r.capa);
  await pg.screenshot({ path: join(SAIDA, `${r.arq}-capa.jpg`), type: 'jpeg', quality: 92 });
  if (process.env.PREVIA) {
    const marcas = (process.env.PREVIA === '1' ? [r.dur * 0.15, r.dur * 0.4, r.dur * 0.62, r.dur * 0.9] : process.env.PREVIA.split(',').map(Number));
    for (const t of marcas) { await posicionar(t); await pg.screenshot({ path: join(SAIDA, `${r.arq}-t${t.toFixed(1)}.jpg`), type: 'jpeg', quality: 85 }); }
    console.log('prévia', r.arq);
    continue;
  }
  const tmp = join(SAIDA, `.${r.arq}.tmp.mp4`);
  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fimFF = new Promise((ok) => ff.on('close', ok));
  const n = Math.round(r.dur * FPS);
  for (let i = 0; i < n; i++) {
    await posicionar(i / FPS);
    const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
    if (!ff.stdin.write(buf)) await new Promise((ok) => ff.stdin.once('drain', ok));
  }
  ff.stdin.end();
  const cod = await fimFF;
  if (cod !== 0) { console.error('ffmpeg falhou', r.arq, cod); continue; }
  if (r.audio) {
    // trecho da música, com entrada e saída suaves; o vídeo não é codificado de novo
    const tmp2 = join(SAIDA, `.${r.arq}.som.mp4`);
    const c2 = await new Promise((ok) => spawn(FFMPEG, ['-y', '-loglevel', 'error', '-i', tmp, '-ss', String(r.audio.inicio), '-t', String(r.dur), '-i', r.audio.arquivo,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
      '-af', `afade=t=in:d=0.4,afade=t=out:st=${r.dur - 1.8}:d=1.8`, '-shortest', '-movflags', '+faststart', tmp2], { stdio: 'inherit' }).on('close', ok));
    if (c2 !== 0) { console.error('mistura de som falhou', r.arq); continue; }
    rmSync(tmp, { force: true });
    renameSync(tmp2, join(SAIDA, `${r.arq}.mp4`));
  } else renameSync(tmp, join(SAIDA, `${r.arq}.mp4`));
  console.log('ok', r.arq, `${r.dur}s`);
}
await nav.close();
rmSync(TMP, { recursive: true, force: true });
