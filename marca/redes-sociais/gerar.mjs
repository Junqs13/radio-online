// Kit de redes sociais da Antena Rock.
// Gera todas as peças em PNG nas medidas de cada rede, com as fontes e o símbolo do site.
// Uso: node marca/redes-sociais/gerar.mjs [pasta-de-saida]
// Precisa do frontend instalado (npm ci em frontend/) por causa das fontes e dos ícones.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const FRONT = resolve(AQUI, '../../frontend');
const req = createRequire(join(FRONT, 'package.json'));
const { chromium } = createRequire(import.meta.url)('playwright');
const SAIDA = resolve(process.argv[2] || join(AQUI, 'saida'));
const TMP = join(SAIDA, '.html');
// Importado por reels.mjs só para usar a marca: aí não gera nada
const PRINCIPAL = !!process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

// ---------- Marca ----------
const C = { palco: '#0B0A10', valvula: '#F4EDE0', sinal: '#E11D2E', neon: '#7C3AED' };
const fonte = (pkg, file) => pathToFileURL(join(FRONT, 'node_modules/@fontsource', pkg, 'files', file)).href;
const FONTES = `
@font-face{font-family:Orbitron;font-weight:800;src:url(${fonte('orbitron', 'orbitron-latin-800-normal.woff2')})}
@font-face{font-family:Orbitron;font-weight:600;src:url(${fonte('orbitron', 'orbitron-latin-600-normal.woff2')})}
@font-face{font-family:Monoton;src:url(${fonte('monoton', 'monoton-latin-400-normal.woff2')})}
@font-face{font-family:SG;font-weight:400;src:url(${fonte('space-grotesk', 'space-grotesk-latin-400-normal.woff2')})}
@font-face{font-family:SG;font-weight:500;src:url(${fonte('space-grotesk', 'space-grotesk-latin-500-normal.woff2')})}
@font-face{font-family:SG;font-weight:600;src:url(${fonte('space-grotesk', 'space-grotesk-latin-600-normal.woff2')})}
@font-face{font-family:SG;font-weight:700;src:url(${fonte('space-grotesk', 'space-grotesk-latin-700-normal.woff2')})}`;

let gid = 0;
/** Símbolo (torre). tone: color | white | black */
function marca(size, tone = 'color') {
  const id = `m${gid++}`;
  const fg = tone === 'black' ? C.palco : tone === 'white' ? '#FFFFFF' : C.valvula;
  const red = tone === 'color' ? C.sinal : fg;
  const purple = tone === 'color' ? C.neon : fg;
  const stripes = tone === 'color' ? `url(#g${id})` : fg;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.sinal}"/><stop offset="1" stop-color="${C.neon}"/></linearGradient>
<clipPath id="c${id}"><path d="M100 46 L152 184 H48 Z"/></clipPath></defs>
<path d="M84 20 A22 22 0 0 0 84 52 M116 20 A22 22 0 0 1 116 52" fill="none" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
<path d="M70 6 A40 40 0 0 0 70 66 M130 6 A40 40 0 0 1 130 66" fill="none" stroke="${purple}" stroke-width="6" stroke-linecap="round"/>
<circle cx="100" cy="36" r="9" fill="${fg}"/>
<g clip-path="url(#c${id})" fill="${stripes}"><rect x="40" y="132" width="120" height="13"/><rect x="40" y="152" width="120" height="10"/><rect x="40" y="169" width="120" height="7"/><rect x="40" y="181" width="120" height="4"/></g>
<path d="M100 46 L152 184 H48 Z" fill="none" stroke="${fg}" stroke-width="7" stroke-linejoin="round"/>
<path d="M81 96 H119 M71 122 H129 M100 46 L81 96 L119 96 L71 122" fill="none" stroke="${fg}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}

/** ANTENA (Orbitron) sobre ROCK (Monoton). h = altura de ROCK em px */
const nome = (h, { cor = C.sinal, topo = C.valvula, alinhar = 'left' } = {}) => `
<div style="display:flex;flex-direction:column;align-items:${alinhar === 'center' ? 'center' : 'flex-start'};line-height:1">
  <div style="font:800 ${h * 0.3}px Orbitron;letter-spacing:${h * 0.3 * 0.62}px;color:${topo};margin-right:-${h * 0.3 * 0.62}px;margin-bottom:${h * 0.1}px">ANTENA</div>
  <div style="font:${h * 1.22}px Monoton;color:${cor};margin-left:-${h * 0.04}px">ROCK</div>
</div>`;

/** Nome em linha, para rodapés */
const nomeLinha = (h) => `<span style="display:inline-flex;align-items:center;gap:${h * 0.35}px;line-height:1">
<span style="font:800 ${h * 0.5}px Orbitron;letter-spacing:${h * 0.16}px;color:${C.valvula}">ANTENA</span>
<span style="font:${h}px Monoton;color:${C.sinal}">ROCK</span></span>`;

/** As três faixas retrô (vermelho para roxo) */
const faixas = (esp = 1, estilo = '') => `<div style="position:absolute;left:0;right:0;${estilo}">
${[[10, 1], [6, 0.6], [3, 0.35]].map(([h, o], i) => `<div style="height:${h * esp}px;margin-top:${i ? 12 * esp : 0}px;opacity:${o};background:linear-gradient(90deg,${C.sinal},${C.neon})"></div>`).join('')}</div>`;

/** Ondas de rádio bem apagadas, saindo de um ponto */
const ondas = (x, y, r0, passo, n, op = 0.07) => `<svg style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" xmlns="http://www.w3.org/2000/svg">
${Array.from({ length: n }, (_, i) => `<circle cx="${x}" cy="${y}" r="${r0 + i * passo}" fill="none" stroke="${C.valvula}" stroke-width="2" opacity="${(op * (1 - i / n)).toFixed(3)}"/>`).join('')}</svg>`;

const fundo = (glow = 1) => `background:
radial-gradient(65% 55% at 0% 0%, rgba(225,29,46,${0.3 * glow}), transparent 70%),
radial-gradient(65% 55% at 100% 100%, rgba(124,58,237,${0.3 * glow}), transparent 70%),
${C.palco};`;

const rotulo = (txt, px, cor = C.sinal) => `<div style="display:inline-flex;align-items:center;gap:${px * 0.6}px;font:700 ${px}px SG;letter-spacing:${px * 0.3}px;text-transform:uppercase;color:${cor}">${txt}</div>`;
const ponto = (px) => `<span style="width:${px}px;height:${px}px;border-radius:50%;background:${C.sinal};box-shadow:0 0 ${px * 1.5}px ${C.sinal}"></span>`;

// Ícones do mesmo pacote do site (Lucide, licença ISC)
async function icone(nomeIcone, size, cor = C.valvula, traco = 1.6) {
  const mod = await import(pathToFileURL(req.resolve(`lucide-react/dist/esm/icons/${nomeIcone}.mjs`)).href);
  const nodes = mod.__iconData.node.map(([tag, a]) => `<${tag} ${Object.entries(a).filter(([k]) => k !== 'key').map(([k, v]) => `${k}="${v}"`).join(' ')}/>`).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="${traco}" stroke-linecap="round" stroke-linejoin="round">${nodes}</svg>`;
}

const pagina = (w, h, corpo, bg = fundo()) => `<!doctype html><html><head><meta charset="utf-8"><style>${FONTES}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:${w}px;height:${h}px;overflow:hidden}
body{position:relative;${bg}color:${C.valvula};font-family:SG}</style></head><body>${corpo}</body></html>`;

// ---------- Conteúdo real (da API da rádio) ----------
const CURIOSIDADE = {
  texto: 'Rick Allen, baterista do Def Leppard, perdeu o braço esquerdo num acidente de carro no último dia de 1984. Voltou a tocar com uma bateria eletrônica adaptada, usando os pés para o que o braço fazia.',
  tag: '#DefLeppard',
};
const GRADE_SEXTA = [
  ['07:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['09:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['11:00', 'Especial Elvis Presley', 'Rock and Roll', '#be123c'],
  ['12:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'],
  ['13:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['15:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Alternativo', 'Rock Alternativo', '#0891b2'],
  ['19:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['21:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['23:00', 'Especial Ramones', 'Especial', '#15803d'],
  ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed'],
];
const NO_AR = { titulo: 'Arena Rock', estilo: 'Hard Rock', horario: '19h às 21h', cor: '#db2777' };

// ---------- Peças ----------
const P = []; // [arquivo, largura, altura, html, fundoTransparente?]
const add = (arq, w, h, corpo, bg, transp) => P.push([arq, w, h, pagina(w, h, corpo, bg), transp]);

// 1. Perfil
add('1-perfil/perfil-escuro.png', 1080, 1080, `${ondas(540, 540, 330, 60, 6, 0.06)}
<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="margin-top:-20px">${marca(620)}</div></div>`,
  `background:radial-gradient(60% 60% at 30% 20%, rgba(225,29,46,.35), transparent 70%),radial-gradient(60% 60% at 75% 85%, rgba(124,58,237,.35), transparent 70%),${C.palco};`);
add('1-perfil/perfil-vermelho.png', 1080, 1080, `${ondas(540, 540, 330, 60, 6, 0.12)}
<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="margin-top:-20px">${marca(620, 'white')}</div></div>`,
  `background:radial-gradient(80% 80% at 30% 20%, #F0384A, #B5101F 70%);`);

// 2. Capas
const blocoMarca = (sm, sn, gap) => `<div style="display:flex;align-items:center;gap:${gap}px">${marca(sm)}<div>${nome(sn)}
<div style="font:600 ${sn * 0.2}px SG;letter-spacing:${sn * 0.2 * 0.42}px;color:#cfc8d8;margin-top:${sn * 0.22}px">O ROCK NÃO SAI DO AR</div></div></div>`;

add('2-capas/facebook-capa-1640x624.png', 1640, 624, `${ondas(560, 300, 160, 70, 8)}
<div style="position:absolute;left:0;right:0;top:0;height:520px;display:grid;place-items:center">${blocoMarca(280, 150, 64)}</div>
${faixas(1.2, 'bottom:44px')}`);

add('2-capas/youtube-banner-2560x1440.png', 2560, 1440, `${ondas(1010, 700, 220, 90, 12)}
<div style="position:absolute;left:507px;top:509px;width:1546px;height:423px;display:flex;align-items:center;justify-content:center">${blocoMarca(250, 112, 56)}</div>
${faixas(1.6, 'bottom:330px')}
<div style="position:absolute;left:0;right:0;bottom:240px;text-align:center;font:500 34px SG;letter-spacing:6px;color:#a8a1b3">ROCK NACIONAL E INTERNACIONAL 24 HORAS · ANTENAROCK.COM.BR</div>`);

add('2-capas/x-cabecalho-1500x500.png', 1500, 500, `${ondas(1140, 240, 120, 60, 8)}
<div style="position:absolute;right:110px;top:0;height:430px;display:flex;align-items:center">${blocoMarca(220, 116, 48)}</div>
${faixas(1, 'bottom:36px')}`);

// 3. Destaques do Instagram (o app corta um círculo no centro; o nome vai escrito no app)
const DESTAQUES = [
  ['ao-vivo', 'radio'], ['pedidos', 'music-2'], ['grade', 'calendar-days'],
  ['materias', 'newspaper'], ['lendas', 'guitar'], ['curiosidades', 'lightbulb'],
];
const fundoDestaque = `background:radial-gradient(40% 25% at 50% 50%, rgba(225,29,46,.28), transparent 75%),radial-gradient(60% 35% at 50% 50%, rgba(124,58,237,.18), transparent 80%),${C.palco};`;
const anel = `<div style="position:absolute;left:50%;top:50%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;padding:8px;background:linear-gradient(135deg,${C.sinal},${C.neon});-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 8px),#000 calc(100% - 7px))"></div>`;
for (const [arq, ic] of DESTAQUES) {
  add(`3-destaques-instagram/destaque-${arq}.png`, 1080, 1920, `${anel}<div style="position:absolute;inset:0;display:grid;place-items:center">${await icone(ic, 300, C.valvula, 1.5)}</div>`, fundoDestaque);
}
add('3-destaques-instagram/destaque-antena-rock.png', 1080, 1920, `${anel}<div style="position:absolute;inset:0;display:grid;place-items:center"><div style="margin-top:-10px">${marca(380)}</div></div>`, fundoDestaque);

// 4. Posts do feed (1080x1350)
const rodapePost = `<div style="position:absolute;left:84px;right:84px;bottom:92px;display:flex;align-items:center;justify-content:space-between">
<div style="display:flex;align-items:center;gap:20px">${marca(76)}${nomeLinha(44)}</div>
<div style="font:500 28px SG;color:#a8a1b3">antenarock.com.br</div></div>${faixas(0.8, 'bottom:0;height:40px')}`;
const cabecalhoCuriosidade = async () => `<div style="position:absolute;left:84px;top:96px">${rotulo(`${await icone('lightbulb', 40, C.sinal, 2)} Curiosidade do dia`, 30)}</div>`;

add('4-posts/curiosidade-do-dia.png', 1080, 1350, `${ondas(980, 160, 120, 70, 6, 0.06)}${await cabecalhoCuriosidade()}
<div style="position:absolute;left:84px;right:84px;top:210px;bottom:250px;display:flex;flex-direction:column;justify-content:center">
<div style="font:600 58px/1.32 SG;color:${C.valvula};letter-spacing:-0.5px">${CURIOSIDADE.texto}</div>
<div style="font:600 36px SG;color:${C.sinal};margin-top:44px">${CURIOSIDADE.tag}</div></div>${rodapePost}`);
add('4-posts/curiosidade-do-dia-FUNDO.png', 1080, 1350, `${ondas(980, 160, 120, 70, 6, 0.06)}${await cabecalhoCuriosidade()}${rodapePost}`);

const tituloGrade = (dia) => `<div style="position:absolute;left:84px;top:92px">${rotulo(`${await_cal} Programação`, 28)}
<div style="font:800 72px Orbitron;letter-spacing:2px;margin-top:22px;color:${C.valvula}">${dia}</div></div>`;
const await_cal = await icone('calendar-days', 36, C.sinal, 2);
const linhasGrade = GRADE_SEXTA.map(([h, t, e, cor]) => `<div style="display:flex;align-items:center;gap:30px;height:74px;border-bottom:1px solid rgba(255,255,255,.08)">
<div style="font:700 34px SG;color:${C.valvula};width:110px;font-variant-numeric:tabular-nums">${h}</div>
<div style="width:10px;height:40px;border-radius:5px;background:${cor}"></div>
<div style="flex:1;font:600 36px SG;color:${C.valvula};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>
<div style="font:500 24px SG;color:#a8a1b3;white-space:nowrap">${e}</div></div>`).join('');
add('4-posts/grade-do-dia.png', 1080, 1350, `${tituloGrade('SEXTA')}
<div style="position:absolute;left:84px;right:84px;top:300px">${linhasGrade}</div>${rodapePost}`);
add('4-posts/grade-do-dia-FUNDO.png', 1080, 1350, `${rotuloSo()}${rodapePost}`);
function rotuloSo() { return `<div style="position:absolute;left:84px;top:92px">${rotulo(`${await_cal} Programação`, 28)}</div>`; }

// 5. Stories (1080x1920). Texto fora dos 250 px de cima e de baixo, que o Instagram cobre.
const topoStory = `<div style="position:absolute;left:0;right:0;top:250px;display:flex;justify-content:center">${nomeLinha(52)}</div>`;
const pilula = (txt) => `<div style="display:inline-flex;align-items:center;gap:18px;padding:30px 54px;border-radius:999px;background:linear-gradient(180deg,#e8394a,#a3101f);box-shadow:0 0 60px rgba(225,29,46,.45), inset 0 1px 0 rgba(255,255,255,.35);font:700 38px SG;letter-spacing:4px;color:#fff">${txt}</div>`;
const espacoLink = `<div style="position:absolute;left:0;right:0;bottom:330px;text-align:center;font:500 30px SG;color:#8f889c">antenarock.com.br</div>`;

const noAr = (p) => `${ondas(540, 860, 200, 90, 10, 0.07)}${topoStory}
<div style="position:absolute;left:96px;right:96px;top:560px">
<div style="display:flex;align-items:center;gap:20px">${ponto(22)}${rotulo('No ar agora', 36)}</div>
${p ? `<div style="font:700 150px/1.02 SG;letter-spacing:-3px;margin-top:40px">${p.titulo}</div>
<div style="display:flex;align-items:center;gap:22px;margin-top:44px"><div style="width:14px;height:56px;border-radius:7px;background:${p.cor}"></div>
<div style="font:500 46px SG;color:#d9d2e3">${p.estilo} · ${p.horario}</div></div>` : ''}</div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula(`${'&#9654;'} OUÇA AO VIVO`)}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`;
add('5-stories/no-ar-agora.png', 1080, 1920, noAr(NO_AR));
add('5-stories/no-ar-agora-FUNDO.png', 1080, 1920, noAr(null));

add('5-stories/peca-sua-musica.png', 1080, 1920, `${ondas(540, 860, 200, 90, 10, 0.07)}${topoStory}
<div style="position:absolute;left:96px;right:96px;top:500px">
<div style="width:150px;height:150px;border-radius:40px;background:rgba(225,29,46,.18);border:2px solid rgba(225,29,46,.45);display:grid;place-items:center">${await icone('music-2', 84, C.sinal, 2)}</div>
<div style="font:700 140px/1.02 SG;letter-spacing:-3px;margin-top:56px">Peça sua música</div>
<div style="font:500 48px/1.35 SG;color:#d9d2e3;margin-top:44px">Escolha uma música do nosso acervo no site. Ela entra na fila e toca na rádio.</div></div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('FAZER PEDIDO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`);

add('5-stories/ouca-ao-vivo.png', 1080, 1920, `${ondas(540, 820, 260, 90, 10, 0.08)}
<div style="position:absolute;left:0;right:0;top:320px;display:flex;flex-direction:column;align-items:center">
${marca(400)}<div style="margin-top:60px">${nome(170, { alinhar: 'center' })}</div>
<div style="font:600 40px SG;letter-spacing:16px;color:#cfc8d8;margin-top:56px;margin-right:-16px">O ROCK NÃO SAI DO AR</div></div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('&#9654; OUÇA AO VIVO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`);

// 6. Logos (fundo transparente)
const transp = 'background:transparent;';
add('6-logos/simbolo-cor.png', 2000, 2000, `<div style="position:absolute;inset:0;display:grid;place-items:center">${marca(1900)}</div>`, transp, true);
add('6-logos/simbolo-branco.png', 2000, 2000, `<div style="position:absolute;inset:0;display:grid;place-items:center">${marca(1900, 'white')}</div>`, transp, true);
add('6-logos/simbolo-preto.png', 2000, 2000, `<div style="position:absolute;inset:0;display:grid;place-items:center">${marca(1900, 'black')}</div>`, transp, true);
add('6-logos/logo-horizontal.png', 2400, 900, `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${blocoMarca(560, 290, 120)}</div>`, transp, true);
add('6-logos/logo-empilhado.png', 1600, 2000, `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:90px">${marca(820)}${nome(330, { alinhar: 'center' })}</div>`, transp, true);

// 7. Guia rápido da marca
const amostra = (cor, nomeCor, uso, borda) => `<div><div style="height:180px;border-radius:24px;background:${cor};${borda ? 'border:2px solid rgba(255,255,255,.18)' : ''}"></div>
<div style="font:700 30px SG;margin-top:20px">${nomeCor}</div><div style="font:500 24px SG;color:#a8a1b3;margin-top:6px">${cor} · ${uso}</div></div>`;
add('7-guia-de-marca.png', 1920, 1080, `<div style="position:absolute;inset:80px 100px;display:grid;grid-template-columns:1fr 1.15fr;gap:90px">
<div style="display:flex;flex-direction:column;justify-content:space-between">
<div>${rotulo('Guia rápido da marca', 26)}<div style="margin-top:40px;display:flex;align-items:center;gap:44px">${marca(260)}${nome(130)}</div>
<div style="font:500 28px/1.5 SG;color:#cfc8d8;margin-top:44px;max-width:640px">Símbolo sempre sobre fundo escuro ou sobre o vermelho Sinal. Em foto, use a versão branca. Deixe em volta um respiro de pelo menos metade da largura do símbolo.</div></div>
<div style="display:flex;gap:40px;align-items:center">
<div style="width:150px;height:150px;border-radius:50%;background:${C.palco};border:2px solid rgba(255,255,255,.15);display:grid;place-items:center">${marca(110)}</div>
<div style="width:150px;height:150px;border-radius:50%;background:${C.sinal};display:grid;place-items:center">${marca(110, 'white')}</div>
<div style="width:150px;height:150px;border-radius:50%;background:${C.valvula};display:grid;place-items:center">${marca(110, 'black')}</div></div></div>
<div style="display:flex;flex-direction:column;gap:56px">
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px">
${amostra(C.palco, 'Palco', 'fundo', true)}${amostra(C.valvula, 'Válvula', 'texto e símbolo')}${amostra(C.sinal, 'Sinal', 'destaque')}${amostra(C.neon, 'Neon', 'apoio')}</div>
<div style="display:flex;flex-direction:column;gap:30px">
<div style="display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:24px"><span style="font:800 54px Orbitron;letter-spacing:12px">ANTENA</span><span style="font:500 24px SG;color:#a8a1b3">Orbitron 800 · nome e títulos curtos</span></div>
<div style="display:flex;align-items:baseline;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,.1);padding-bottom:24px"><span style="font:70px Monoton;color:${C.sinal}">ROCK</span><span style="font:500 24px SG;color:#a8a1b3">Monoton · só na palavra ROCK</span></div>
<div style="display:flex;align-items:baseline;justify-content:space-between"><span style="font:600 50px SG">Space Grotesk</span><span style="font:500 24px SG;color:#a8a1b3">textos, posts e legendas</span></div></div>
<div style="position:relative;height:60px">${faixas(1.4, 'top:0')}</div></div></div>`);

// Símbolo em SVG, para gráfica e outros programas
mkdirSync(join(SAIDA, '6-logos'), { recursive: true });
for (const t of ['color', 'white', 'black']) writeFileSync(join(SAIDA, '6-logos', `simbolo-${{ color: 'cor', white: 'branco', black: 'preto' }[t]}.svg`), marca(1000, t));

// 8. Lançamento: três posts que formam uma linha no perfil (as faixas de baixo continuam de um para o outro)
const faixasTrio = (i) => `<div style="position:absolute;left:0;right:0;bottom:0;height:40px">
${[[10, 1], [6, 0.6], [3, 0.35]].map(([h, o], k) => `<div style="height:${h * 0.8}px;margin-top:${k ? 10 : 0}px;opacity:${o};background:linear-gradient(90deg,${C.sinal},${C.neon});background-size:3240px 100%;background-position:-${i * 1080}px 0"></div>`).join('')}</div>`;
const rodapeTrio = (i) => `<div style="position:absolute;left:84px;right:84px;bottom:92px;display:flex;align-items:center;justify-content:space-between">
<div style="display:flex;align-items:center;gap:20px">${marca(76)}${nomeLinha(44)}</div>
<div style="font:500 28px SG;color:#a8a1b3">antenarock.com.br</div></div>${faixasTrio(i)}`;
const fundoTrio = (i) => `background:radial-gradient(70% 50% at ${[0, 50, 100][i]}% ${[0, 0, 100][i]}%, rgba(${i === 2 ? '124,58,237' : '225,29,46'},.30), transparent 70%),radial-gradient(60% 45% at ${[100, 50, 0][i]}% 100%, rgba(${i === 2 ? '225,29,46' : '124,58,237'},.22), transparent 70%),${C.palco};`;
const chip = (t, px = 30) => `<span style="display:inline-block;padding:${px * 0.55}px ${px * 0.9}px;border-radius:999px;border:1.5px solid rgba(255,255,255,.2);background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));font:600 ${px}px SG;color:${C.valvula};margin:0 12px 14px 0">${t}</span>`;

add('8-lancamento/1-chegou.png', 1080, 1350, `${ondas(540, 470, 190, 70, 9, 0.07)}
<div style="position:absolute;left:0;right:0;top:110px;display:flex;justify-content:center"><div style="display:flex;align-items:center;gap:18px">${ponto(20)}${rotulo('Estamos no ar', 32)}</div></div>
<div style="position:absolute;left:0;right:0;top:200px;display:flex;flex-direction:column;align-items:center">
${marca(290)}<div style="margin-top:40px">${nome(140, { alinhar: 'center' })}</div>
<div style="font:600 44px/1.35 SG;text-align:center;margin-top:50px;color:${C.valvula}">Rádio online de rock,<br>24 horas por dia.</div>
<div style="font:500 32px SG;color:#a8a1b3;margin-top:20px">De Sorocaba para o mundo.</div></div>
<div style="position:absolute;left:0;right:0;bottom:84px;text-align:center;font:600 34px SG;letter-spacing:2px;color:${C.valvula}">antenarock.com.br</div>${faixasTrio(0)}`, fundoTrio(0));

add('8-lancamento/2-o-que-toca.png', 1080, 1350, `${ondas(980, 200, 120, 70, 7, 0.06)}
<div style="position:absolute;left:84px;right:84px;top:110px;bottom:250px;display:flex;flex-direction:column">
<div>
${rotulo('O que toca', 32)}
<div style="font:700 100px/1.02 SG;letter-spacing:-2px;margin-top:40px">Do rock dos anos 50 ao de hoje.</div>
<div style="font:500 42px/1.35 SG;color:#d9d2e3;margin-top:40px">Tem Raul e Legião, tem Iron Maiden e Elvis. Nacional e internacional, sem parar.</div></div>
<div style="margin-top:auto">${['Classic Rock', 'Rock Nacional', 'Anos 70', 'Heavy Metal', 'Hard Rock', 'Alternativo', 'Rock and Roll'].map((t) => chip(t, 34)).join('')}</div></div>
${rodapeTrio(1)}`, fundoTrio(1));

add('8-lancamento/3-peca-sua-musica.png', 1080, 1350, `${ondas(100, 200, 120, 70, 7, 0.06)}
<div style="position:absolute;left:84px;right:84px;top:110px;bottom:250px;display:flex;flex-direction:column">
<div>
${rotulo('Pedidos abertos', 32)}
<div style="font:700 100px/1.02 SG;letter-spacing:-2px;margin-top:40px">A próxima quem escolhe é você.</div></div>
<div style="margin-top:auto;border-radius:40px;border:1.5px solid rgba(255,255,255,.12);background:linear-gradient(160deg,rgba(255,255,255,.06),rgba(255,255,255,.01));padding:44px">
<div style="display:flex;align-items:center;gap:20px"><div style="width:72px;height:72px;border-radius:20px;background:rgba(225,29,46,.18);border:1.5px solid rgba(225,29,46,.45);display:grid;place-items:center">${await icone('music-2', 40, C.sinal, 2)}</div>
<div style="font:700 40px SG">Peça sua música</div></div>
<div style="margin-top:30px;height:84px;border-radius:22px;border:1.5px solid rgba(255,255,255,.12);background:rgba(0,0,0,.35);display:flex;align-items:center;gap:18px;padding:0 28px;font:500 30px SG;color:#8f889c">${await icone('search', 32, '#8f889c', 2)} Música ou artista</div>
<div style="margin-top:28px">${['Algo pesado', 'Um clássico nacional', 'Me surpreenda'].map((t) => chip(t, 26)).join('')}</div>
<div style="margin-top:14px;height:88px;border-radius:24px;background:linear-gradient(180deg,#e8394a,#a3101f);box-shadow:0 0 50px rgba(225,29,46,.4);display:grid;place-items:center;font:700 30px SG;letter-spacing:4px;color:#fff">ENVIAR PEDIDO</div></div>
<div style="font:500 34px/1.35 SG;color:#d9d2e3;margin-top:36px">Escolha no site. Ela entra na fila e toca na rádio.</div></div>
${rodapeTrio(2)}`, fundoTrio(2));

// 9. Posts da semana de 6 a 9 de novembro de 2026 (grade real; fatos conferidos em fonte)
const lampada = await icone('lightbulb', 40, C.sinal, 2);
const relogio = await icone('clock', 34, C.sinal, 2);
/** Curiosidade com a chamada para o especial do dia logo acima do rodapé */
const curiosidade = (texto, tag, chamada) => `${ondas(980, 160, 120, 70, 6, 0.06)}
<div style="position:absolute;left:84px;top:96px">${rotulo(`${lampada} Curiosidade`, 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:200px;bottom:340px;display:flex;flex-direction:column;justify-content:center">
<div style="font:600 54px/1.32 SG;color:${C.valvula};letter-spacing:-0.5px">${texto}</div>
<div style="font:600 36px SG;color:${C.sinal};margin-top:40px">${tag}</div></div>
<div style="position:absolute;left:84px;right:84px;bottom:220px;display:flex;align-items:center;gap:16px;padding-top:28px;border-top:1px solid rgba(255,255,255,.12);font:600 32px SG;color:#d9d2e3">${relogio}${chamada}</div>
${rodapePost}`;
/** Agenda: título grande e linhas de horário */
const agenda = (rot, titulo, linhas, alto = 74) => `${ondas(980, 160, 120, 70, 6, 0.06)}
<div style="position:absolute;left:84px;right:84px;top:92px">${rotulo(`${await_cal} ${rot}`, 28)}
<div style="font:700 ${titulo.length > 22 ? 84 : 96}px/1.02 SG;letter-spacing:-2px;margin-top:30px;color:${C.valvula}">${titulo}</div></div>
<div style="position:absolute;left:84px;right:84px;bottom:250px">${linhas.map(([h, t, e, cor]) => `<div style="display:flex;align-items:center;gap:30px;height:${alto}px;border-bottom:1px solid rgba(255,255,255,.08)">
<div style="font:700 ${alto > 90 ? 40 : 34}px SG;color:${C.valvula};width:${alto > 90 ? 130 : 110}px;font-variant-numeric:tabular-nums">${h}</div>
<div style="width:10px;height:${alto * 0.55}px;border-radius:5px;background:${cor}"></div>
<div style="flex:1;font:600 ${alto > 90 ? 42 : 36}px SG;color:${C.valvula};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</div>
<div style="font:500 ${alto > 90 ? 28 : 24}px SG;color:#a8a1b3;white-space:nowrap">${e}</div></div>`).join('')}</div>
${rodapePost}`;

const SEMANA = '9-semana-6-a-9-nov';
add(`${SEMANA}/1-sex-a-sexta-a-noite.png`, 1080, 1350, agenda('Hoje, sexta', 'Sexta à noite tem rock até de madrugada.', [
  ['19:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['21:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['23:00', 'Especial Ramones', 'Especial', '#15803d'],
  ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed'],
], 110));
add(`${SEMANA}/2-sex-b-curiosidade-ramones.png`, 1080, 1350, curiosidade(
  'Os Ramones não eram irmãos. O sobrenome que todos adotaram veio de Paul Ramon, o nome falso que Paul McCartney usava no começo dos Beatles. A ideia foi do baixista Dee Dee.',
  '#Ramones', 'Hoje, 23h: Especial Ramones'));
add(`${SEMANA}/3-sab-a-grade-de-sabado.png`, 1080, 1350, agenda('Programação', 'Sábado', [
  ['07:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['10:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['13:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'],
  ['14:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['20:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['23:00', 'Especial The Smiths', 'Especial', '#4338ca'],
  ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed'],
], 86));
add(`${SEMANA}/4-sab-b-curiosidade-black-sabbath.png`, 1080, 1350, curiosidade(
  'Aos 17 anos, no último dia de trabalho numa fábrica, Tony Iommi perdeu as pontas de dois dedos da mão direita, a que faz os acordes. Ele fez dedais com um frasco de detergente derretido e afinou a guitarra mais grave para doer menos.',
  '#BlackSabbath', 'Hoje, 14h às 17h: Pesado'));
add(`${SEMANA}/5-dom-a-domingo-pesado.png`, 1080, 1350, agenda('Hoje, domingo', 'Domingo termina no volume máximo.', [
  ['17:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['20:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['23:00', 'Especial Iron Maiden', 'Especial', '#334155'],
], 120));
add(`${SEMANA}/6-dom-b-curiosidade-iron-maiden.png`, 1080, 1350, curiosidade(
  'O Eddie nasceu de um desenho que Derek Riggs tinha feito pensando num disco punk. O Iron Maiden adotou a figura, deu mais cabelo para ela e estreou o mascote na capa do primeiro álbum, em 1980.',
  '#IronMaiden', 'Hoje, 23h: Especial Iron Maiden'));
add(`${SEMANA}/7-seg-a-grade-da-semana.png`, 1080, 1350, agenda('Segunda a sexta', 'A semana na Antena Rock', [
  ['07:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['09:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['11:00', 'Especial Elvis Presley', 'Rock and Roll', '#be123c'],
  ['12:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'],
  ['13:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['15:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Alternativo', 'Rock Alternativo', '#0891b2'],
  ['19:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['21:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['23:00', 'Especial da noite', 'Muda a cada dia', '#7c3aed'],
], 72));
add(`${SEMANA}/8-seg-b-curiosidade-queen.png`, 1080, 1350, curiosidade(
  'Em 1975, o DJ Kenny Everett recebeu uma cópia de Bohemian Rhapsody com o pedido de não tocar. Tocou 14 vezes em dois dias. Os ouvintes ligaram pedindo a música e a gravadora lançou o single.',
  '#Queen', 'Hoje, 23h: Especial Queen'));

// 10. Semana de 10 a 15 de novembro: pouco texto, mais forma
/** Disco de vinil com sulcos, brilho e rótulo colorido (texto curto no rótulo) */
function vinil(size, cor, rotuloTxt = '', rotuloPx = 0) {
  const id = `v${gid++}`;
  const sulcos = Array.from({ length: 34 }, (_, i) => `<circle cx="500" cy="500" r="${200 + i * 8.6}" fill="none" stroke="rgba(255,255,255,${i % 5 === 0 ? 0.09 : 0.035})" stroke-width="1.4"/>`).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 1000 1000" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="d${id}" cx=".5" cy=".5" r=".5"><stop offset=".3" stop-color="#17151d"/><stop offset="1" stop-color="#060509"/></radialGradient>
<linearGradient id="b${id}" x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,255,255,.13)"/><stop offset=".75" stop-color="rgba(255,255,255,0)"/></linearGradient>
<radialGradient id="l${id}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${cor}"/><stop offset="1" stop-color="${cor}" stop-opacity=".75"/></radialGradient></defs>
<circle cx="500" cy="500" r="498" fill="url(#d${id})"/>${sulcos}
<circle cx="500" cy="500" r="498" fill="url(#b${id})"/>
<circle cx="500" cy="500" r="175" fill="url(#l${id})"/>
<circle cx="500" cy="500" r="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/>
${rotuloTxt ? `<text x="500" y="${500 + rotuloPx * 0.36}" text-anchor="middle" font-family="Orbitron" font-weight="800" font-size="${rotuloPx}" fill="${C.palco}">${rotuloTxt}</text>` : ''}
<circle cx="500" cy="500" r="14" fill="${C.palco}"/></svg>`;
}
/** Barras de equalizador (vermelho para roxo) */
const equalizador = (w, h, n = 22, seed = 3) => {
  let s = seed;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const bw = w / n;
  return `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="eq${seed}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.sinal}"/><stop offset="1" stop-color="${C.neon}"/></linearGradient></defs>
${Array.from({ length: n }, (_, i) => { const bh = h * (0.18 + 0.82 * Math.abs(Math.sin(i * 0.55 + seed)) * (0.55 + 0.45 * r())); return `<rect x="${i * bw + bw * 0.18}" y="${h - bh}" width="${bw * 0.64}" height="${bh}" rx="${bw * 0.18}" fill="url(#eq${seed})"/>`; }).join('')}</svg>`;
};
const contorno = (txt, px, cor = C.valvula, fam = 'Orbitron', peso = 800, extra = '') => `<div style="font:${peso} ${px}px/0.9 ${fam};color:transparent;-webkit-text-stroke:${Math.max(2, px / 70)}px ${cor};${extra}">${txt}</div>`;
const marcaCanto = `<div style="position:absolute;z-index:5;left:84px;bottom:92px;display:flex;align-items:center;gap:20px">${marca(76)}${nomeLinha(44)}</div>`;

/** Post: especial das 23h. Nome da banda enorme e o disco com 23H no rótulo */
const especial = (dia, banda, cor) => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo(`${dia}, 23h`, 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:170px;font:700 ${banda.length > 12 ? 118 : 150}px/0.95 SG;letter-spacing:-4px">${banda}</div>
<div style="position:absolute;right:-200px;bottom:-170px;filter:drop-shadow(0 0 80px ${cor}55)">${vinil(940, cor, '23H', 120)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;

/** Post: lenda da semana. Disco grande com o ano no rótulo */
const lenda = (musica, banda, ano, cor) => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px">${rotulo('Lenda da semana', 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:160px"><div style="font:700 ${musica.length > 16 ? 96 : 120}px/0.98 SG;letter-spacing:-3px">${musica}</div>
<div style="font:500 40px SG;color:#d9d2e3;margin-top:24px">${banda}</div></div>
<div style="position:absolute;left:50%;bottom:-220px;margin-left:-330px;filter:drop-shadow(0 0 90px ${cor}55)">${vinil(900, cor, ano, 104)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;

/** Story de enquete: duas metades e um VS no meio, onde vai o adesivo de enquete */
const enquete = (a, b) => `<div style="position:absolute;left:0;right:0;top:0;height:960px;background:linear-gradient(180deg,rgba(225,29,46,.0),rgba(225,29,46,.28))"></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:960px;background:linear-gradient(0deg,rgba(124,58,237,0),rgba(124,58,237,.3))"></div>
${topoStory}
<div style="position:absolute;left:0;right:0;top:420px;text-align:center">${rotulo('Qual é a sua?', 34)}</div>
<div style="position:absolute;left:60px;right:60px;top:520px;height:340px;display:grid;place-items:center;text-align:center;font:700 ${a.length > 10 ? 120 : 170}px/0.95 SG;letter-spacing:-4px">${a}</div>
<div style="position:absolute;left:50%;top:960px;width:170px;height:170px;margin:-85px 0 0 -85px;border-radius:50%;background:${C.palco};border:3px solid rgba(255,255,255,.25);display:grid;place-items:center;font:800 54px Orbitron">VS</div>
<div style="position:absolute;left:60px;right:60px;top:1060px;height:340px;display:grid;place-items:center;text-align:center;font:700 ${b.length > 10 ? 120 : 170}px/0.95 SG;letter-spacing:-4px">${b}</div>
${faixas(1.2, 'bottom:120px')}`;

/** Story: hoje à noite, com disco e botão */
const storyEspecial = (dia, banda, cor) => `${topoStory}
<div style="position:absolute;left:0;right:0;top:420px;display:flex;justify-content:center;align-items:center;gap:18px">${ponto(20)}${rotulo(`${dia}, 23h`, 34)}</div>
<div style="position:absolute;left:60px;right:60px;top:500px;text-align:center;font:700 ${banda.length > 12 ? 120 : 150}px/0.95 SG;letter-spacing:-4px">${banda}</div>
<div style="position:absolute;left:50%;top:${banda.length > 12 ? 800 : 720}px;margin-left:-330px;filter:drop-shadow(0 0 80px ${cor}66)">${vinil(660, cor, '23H', 110)}</div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('&#9654; OUÇA AO VIVO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`;

const S2 = '10-semana-10-a-15-nov';
// Terça 10
add(`${S2}/ter-10-post-1-especial-black-sabbath.png`, 1080, 1350, especial('Hoje', 'Black Sabbath', '#7C3AED'));
add(`${S2}/ter-10-post-2-lenda-stairway.png`, 1080, 1350, lenda('Stairway to Heaven', 'Led Zeppelin', '1971', '#F59E0B'));
add(`${S2}/ter-10-story-enquete-zeppelin-sabbath.png`, 1080, 1920, enquete('Zeppelin', 'Sabbath'));
// Quarta 11
add(`${S2}/qua-11-post-1-especial-david-bowie.png`, 1080, 1350, especial('Hoje', 'David Bowie', '#06B6D4'));
add(`${S2}/qua-11-post-2-anos-70.png`, 1080, 1350, `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('Hoje, 13h às 15h', 30)}</div>
<div style="position:absolute;left:0;right:0;top:150px;text-align:center">${contorno('70s', 460, C.valvula, 'SG', 700, 'letter-spacing:-20px')}</div>
<div style="position:absolute;left:84px;right:84px;top:600px;text-align:center;font:700 64px SG">Rock Anos 70</div>
<div style="position:absolute;left:0;right:0;bottom:200px;display:flex;justify-content:center;opacity:.9">${equalizador(1080, 360, 24, 7)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
add(`${S2}/qua-11-story-enquete-70-80.png`, 1080, 1920, enquete('Anos 70', 'Anos 80'));
// Quinta 12
add(`${S2}/qui-12-post-1-especial-alice-in-chains.png`, 1080, 1350, especial('Hoje', 'Alice In Chains', '#64748B'));
add(`${S2}/qui-12-post-2-lenda-back-in-black.png`, 1080, 1350, lenda('Back in Black', 'AC/DC', '1980', '#E11D2E'));
add(`${S2}/qui-12-story-especial-alice-in-chains.png`, 1080, 1920, storyEspecial('Hoje', 'Alice In Chains', '#64748B'));
// Sexta 13
const treze = (story) => `${story ? topoStory : marcaCanto}
<div style="position:absolute;left:0;right:0;top:${story ? 420 : 200}px;text-align:center">${rotulo('Sexta-feira', story ? 40 : 34)}</div>
<div style="position:absolute;left:0;right:0;top:${story ? 470 : 250}px;text-align:center;font:800 ${story ? 600 : 560}px/1 Orbitron;letter-spacing:-30px;margin-left:-30px;color:${C.sinal};text-shadow:0 0 80px rgba(225,29,46,.7),0 0 200px rgba(225,29,46,.45)">13</div>
<div style="position:absolute;left:0;right:0;top:${story ? 1130 : 900}px;display:flex;justify-content:center;gap:${story ? 0 : 60}px;${story ? 'flex-direction:column;align-items:center;gap:26px' : ''}">
<div style="font:700 ${story ? 62 : 58}px SG">Pesado <span style="color:${C.sinal}">15h</span></div>
<div style="font:700 ${story ? 62 : 58}px SG">Ramones <span style="color:${C.sinal}">23h</span></div></div>
${story ? `<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('&#9654; OUÇA AO VIVO')}</div>${espacoLink}${faixas(1.2, 'bottom:120px')}` : faixas(0.8, 'bottom:0;height:40px')}`;
add(`${S2}/sex-13-post-1-sexta-13.png`, 1080, 1350, treze(false), `background:radial-gradient(55% 40% at 50% 45%, rgba(225,29,46,.35), transparent 75%),${C.palco};`);
add(`${S2}/sex-13-post-2-especial-ramones.png`, 1080, 1350, especial('Hoje', 'Ramones', '#16A34A'));
add(`${S2}/sex-13-story-sexta-13.png`, 1080, 1920, treze(true), `background:radial-gradient(60% 30% at 50% 35%, rgba(225,29,46,.35), transparent 75%),${C.palco};`);
// Sábado 14
add(`${S2}/sab-14-post-1-especial-the-smiths.png`, 1080, 1350, especial('Hoje', 'The Smiths', '#4338CA'));
add(`${S2}/sab-14-post-2-lenda-teen-spirit.png`, 1080, 1350, lenda('Smells Like Teen Spirit', 'Nirvana', '1991', '#06B6D4'));
add(`${S2}/sab-14-story-enquete-nacional-gringo.png`, 1080, 1920, enquete('Nacional', 'Gringo'));
// Domingo 15 (feriado)
add(`${S2}/dom-15-post-1-feriado-rock-nacional.png`, 1080, 1350, `${marcaCanto}
<div style="position:absolute;left:84px;top:96px">${rotulo('Feriado', 30)}</div>
<div style="position:absolute;left:84px;top:150px">${contorno('15/11', 250, C.valvula, 'Orbitron', 800, 'letter-spacing:-6px')}</div>
<div style="position:absolute;left:84px;right:84px;top:440px;font:700 96px/1 SG;letter-spacing:-3px">Rock Nacional <span style="color:${C.sinal}">12h</span></div>
<div style="position:absolute;left:0;right:0;bottom:200px;display:flex;justify-content:center;opacity:.9">${equalizador(1080, 380, 24, 11)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
add(`${S2}/dom-15-post-2-especial-iron-maiden.png`, 1080, 1350, especial('Hoje', 'Iron Maiden', '#334155'));
add(`${S2}/dom-15-story-domingo-pesado.png`, 1080, 1920, `${topoStory}
<div style="position:absolute;left:0;right:0;top:420px;text-align:center">${rotulo('Hoje à noite', 36)}</div>
<div style="position:absolute;left:0;right:0;top:500px;display:flex;flex-direction:column;align-items:center;gap:10px">
<div style="font:800 180px/1 Orbitron;letter-spacing:-6px">20H</div><div style="font:700 72px SG;color:#d9d2e3">Pesado</div>
<div style="width:120px;height:4px;background:linear-gradient(90deg,${C.sinal},${C.neon});margin:40px 0"></div>
<div style="font:800 180px/1 Orbitron;letter-spacing:-6px;color:${C.sinal}">23H</div><div style="font:700 72px SG;color:#d9d2e3">Iron Maiden</div></div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('&#9654; OUÇA AO VIVO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`);

// 11. Semana de 16 a 22 de novembro (mesmo padrão da semana anterior, formatos novos)
/** Especial em qualquer horário (o da semana anterior era fixo às 23h) */
const especialH = (rot, banda, cor, hora) => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo(rot, 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:170px;font:700 ${banda.length > 12 ? 118 : 150}px/0.95 SG;letter-spacing:-4px">${banda}</div>
<div style="position:absolute;right:-200px;bottom:-170px;filter:drop-shadow(0 0 80px ${cor}55)">${vinil(940, cor, hora, 120)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;
/** Pôster de programa: palavra grande vazada, horário e equalizador */
const poster = (rot, palavra, programa, hora, seed, px = 300) => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo(rot, 30)}</div>
<div style="position:absolute;left:0;right:0;top:170px;text-align:center">${contorno(palavra, px, C.valvula, 'SG', 700, `letter-spacing:-${px / 25}px`)}</div>
<div style="position:absolute;left:84px;right:84px;top:${170 + px + 40}px;text-align:center;font:700 64px SG">${programa} <span style="color:${C.sinal}">${hora}</span></div>
<div style="position:absolute;left:0;right:0;bottom:200px;display:flex;justify-content:center;opacity:.9">${equalizador(1080, 340, 24, seed)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;
/** Story com dois horários grandes */
const duasHoras = (rot, [h1, p1], [h2, p2]) => `${topoStory}
<div style="position:absolute;left:0;right:0;top:420px;text-align:center">${rotulo(rot, 36)}</div>
<div style="position:absolute;left:0;right:0;top:500px;display:flex;flex-direction:column;align-items:center;gap:10px">
<div style="font:800 180px/1 Orbitron;letter-spacing:-6px">${h1}</div><div style="font:700 72px SG;color:#d9d2e3">${p1}</div>
<div style="width:120px;height:4px;background:linear-gradient(90deg,${C.sinal},${C.neon});margin:40px 0"></div>
<div style="font:800 180px/1 Orbitron;letter-spacing:-6px;color:${C.sinal}">${h2}</div><div style="font:700 72px SG;color:#d9d2e3">${p2}</div></div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('&#9654; OUÇA AO VIVO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`;

const S3 = '11-semana-16-a-22-nov';
// Segunda 16
add(`${S3}/seg-16-post-1-especial-queen.png`, 1080, 1350, especial('Hoje', 'Queen', '#F59E0B'));
add(`${S3}/seg-16-post-2-lenda-bohemian-rhapsody.png`, 1080, 1350, lenda('Bohemian Rhapsody', 'Queen', '1975', '#7C3AED'));
add(`${S3}/seg-16-story-enquete-queen-bowie.png`, 1080, 1920, enquete('Queen', 'Bowie'));
// Terça 17
add(`${S3}/ter-17-post-1-especial-elvis.png`, 1080, 1350, especialH('Hoje, 11h', 'Elvis Presley', '#E11D2E', '11H'));
add(`${S3}/ter-17-post-2-lenda-heartbreak-hotel.png`, 1080, 1350, lenda('Heartbreak Hotel', 'Elvis Presley', '1956', '#06B6D4'));
add(`${S3}/ter-17-story-especial-black-sabbath.png`, 1080, 1920, storyEspecial('Hoje', 'Black Sabbath', '#7C3AED'));
// Quarta 18
add(`${S3}/qua-18-post-1-madrugada.png`, 1080, 1350, agenda('Madrugada de quinta', 'Quem fica acordado ouve.', [
  ['01:00', 'Iron Maiden', 'Especial', '#334155'],
  ['03:00', 'Smashing Pumpkins', 'Especial', '#7c3aed'],
  ['05:00', 'Kiss', 'Especial', '#E11D2E'],
], 120));
add(`${S3}/qua-18-post-2-lenda-purple-haze.png`, 1080, 1350, lenda('Purple Haze', 'Jimi Hendrix', '1967', '#7C3AED'));
add(`${S3}/qua-18-story-enquete-hendrix-page.png`, 1080, 1920, enquete('Hendrix', 'Page'));
// Quinta 19
add(`${S3}/qui-19-post-1-rock-nacional.png`, 1080, 1350, poster('Hoje, meio-dia', 'BR', 'Rock Nacional', '12h', 13, 400));
add(`${S3}/qui-19-post-2-peca-sua-musica.png`, 1080, 1350, `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('Pedidos abertos', 30)}</div>
<div style="position:absolute;left:84px;top:160px">${contorno('SUA', 230, C.valvula, 'SG', 700, 'letter-spacing:-8px')}${contorno('VEZ', 230, C.sinal, 'SG', 700, 'letter-spacing:-8px')}</div>
<div style="position:absolute;left:84px;right:84px;top:620px;font:600 46px/1.3 SG;color:#d9d2e3">Escolha a música no site. Ela entra na fila e toca na rádio.</div>
<div style="position:absolute;left:84px;right:84px;top:800px">${['Algo pesado', 'Um clássico nacional', 'Hino de estádio', 'Me surpreenda'].map((t) => chip(t, 32)).join('')}</div>
<div style="position:absolute;right:-120px;top:120px;opacity:.9;transform:rotate(-12deg)">${await icone('music-2', 420, 'rgba(225,29,46,.35)', 1.2)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
add(`${S3}/qui-19-story-enquete-80-90.png`, 1080, 1920, enquete('Anos 80', 'Anos 90'));
// Sexta 20: Dia da Consciência Negra
add(`${S3}/sex-20-post-1-consciencia-negra.png`, 1080, 1350, `${marcaCanto}
<div style="position:absolute;left:84px;top:96px">${rotulo('20 de novembro', 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:160px;font:700 104px/1 SG;letter-spacing:-3px">O rock nasceu da música negra.</div>
<div style="position:absolute;left:84px;top:540px;display:flex;flex-direction:column;gap:18px">
${['Sister Rosetta Tharpe', 'Chuck Berry', 'Little Richard', 'Jimi Hendrix'].map((n, i) => `<div style="font:700 50px SG;color:${i % 2 ? '#d9d2e3' : C.valvula};display:flex;align-items:center;gap:22px"><span style="width:14px;height:14px;border-radius:50%;background:${[C.sinal, C.neon, '#F59E0B', '#06B6D4'][i]}"></span>${n}</div>`).join('')}</div>
<div style="position:absolute;right:-300px;bottom:-200px;filter:drop-shadow(0 0 80px rgba(245,158,11,.35))">${vinil(820, '#F59E0B')}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
add(`${S3}/sex-20-post-2-especial-ramones.png`, 1080, 1350, especial('Hoje', 'Ramones', '#16A34A'));
add(`${S3}/sex-20-story-sexta-a-noite.png`, 1080, 1920, duasHoras('Sexta à noite', ['19H', 'Arena Rock'], ['23H', 'Ramones']));
// Sábado 21
add(`${S3}/sab-21-post-1-grade-de-sabado.png`, 1080, 1350, agenda('Programação', 'Sábado', [
  ['07:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['10:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['13:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'],
  ['14:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['20:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['23:00', 'Especial The Smiths', 'Especial', '#4338ca'],
  ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed'],
], 86));
add(`${S3}/sab-21-post-2-lenda-sultans-of-swing.png`, 1080, 1350, lenda('Sultans of Swing', 'Dire Straits', '1978', '#22C55E'));
add(`${S3}/sab-21-story-enquete-vinil-streaming.png`, 1080, 1920, enquete('Vinil', 'Streaming'));
// Domingo 22
add(`${S3}/dom-22-post-1-lenda-pour-some-sugar.png`, 1080, 1350, lenda('Pour Some Sugar on Me', 'Def Leppard', '1987', '#EC4899'));
add(`${S3}/dom-22-post-2-pesado.png`, 1080, 1350, poster('Hoje, 20h às 23h', 'PESADO', 'Pesado', '20h', 17, 250));
add(`${S3}/dom-22-story-domingo-pesado.png`, 1080, 1920, duasHoras('Hoje à noite', ['20H', 'Pesado'], ['23H', 'Iron Maiden']));

// 12. Semana de 26 de novembro a 2 de dezembro
/** "Nesta data": data grande vazada, ano, título e uma linha de contexto, com o disco no canto */
const nestaData = (data, ano, titulo, linha, cor) => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('Nesta data', 30)}</div>
<div style="position:absolute;left:84px;top:150px">${contorno(data, 230, C.valvula, 'SG', 700, 'letter-spacing:-8px')}</div>
<div style="position:absolute;left:84px;top:375px;font:800 64px Orbitron;color:${C.sinal};letter-spacing:2px">${ano}</div>
<div style="position:absolute;left:84px;right:84px;top:480px;font:700 ${titulo.length > 24 ? 80 : 96}px/1 SG;letter-spacing:-3px">${titulo}</div>
<div style="position:absolute;left:84px;right:430px;top:${titulo.length > 24 ? 760 : 700}px;font:500 38px/1.35 SG;color:#d9d2e3">${linha}</div>
<div style="position:absolute;right:-330px;bottom:-230px;filter:drop-shadow(0 0 80px ${cor}55)">${vinil(820, cor)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;

const S4 = '12-semana-26-nov-a-2-dez';
// Quinta 26
add(`${S4}/qui-26-post-1-cream-1968.png`, 1080, 1350, nestaData('26/11', '1968', 'Cream se despede', 'Clapton, Bruce e Baker no Royal Albert Hall, depois de pouco mais de dois anos de banda.', '#F59E0B'));
add(`${S4}/qui-26-post-2-especial-alice-in-chains.png`, 1080, 1350, especial('Hoje', 'Alice In Chains', '#64748B'));
add(`${S4}/qui-26-story-enquete-clapton-hendrix.png`, 1080, 1920, enquete('Clapton', 'Hendrix'));
// Sexta 27
add(`${S4}/sex-27-post-1-hendrix-84.png`, 1080, 1350, nestaData('27/11', '1942', 'Nasce Jimi Hendrix', 'Em Seattle. Hoje ele faria 84 anos.', '#7C3AED'));
add(`${S4}/sex-27-post-2-sexta-a-noite.png`, 1080, 1350, agenda('Hoje, sexta', 'Sexta à noite tem rock até de madrugada.', [
  ['19:00', 'Arena Rock', 'Hard Rock', '#db2777'],
  ['21:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['23:00', 'Especial Ramones', 'Especial', '#15803d'],
  ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed'],
], 110));
add(`${S4}/sex-27-story-sexta-a-noite.png`, 1080, 1920, duasHoras('Sexta à noite', ['19H', 'Arena Rock'], ['23H', 'Ramones']));
// Sábado 28
add(`${S4}/sab-28-post-1-lenda-1979.png`, 1080, 1350, lenda('1979', 'The Smashing Pumpkins', '1995', '#06B6D4'));
add(`${S4}/sab-28-post-2-pesado.png`, 1080, 1350, poster('Hoje, 14h às 17h', 'PESADO', 'Pesado', '14h', 23, 250));
add(`${S4}/sab-28-story-especial-the-smiths.png`, 1080, 1920, storyEspecial('Hoje', 'The Smiths', '#4338CA'));
// Domingo 29
add(`${S4}/dom-29-post-1-george-harrison.png`, 1080, 1350, nestaData('29/11', '2001', 'George Harrison', 'O Beatle mais novo morreu aos 58 anos. Hoje faz 25 anos.', '#22C55E'));
add(`${S4}/dom-29-post-2-especial-iron-maiden.png`, 1080, 1350, especial('Hoje', 'Iron Maiden', '#334155'));
add(`${S4}/dom-29-story-enquete-beatles-stones.png`, 1080, 1920, enquete('Beatles', 'Stones'));
// Segunda 30
add(`${S4}/seg-30-post-1-the-wall-1979.png`, 1080, 1350, nestaData('30/11', '1979', 'Pink Floyd lança The Wall', 'Disco duplo. Another Brick in the Wall, Part 2 foi o único número um da banda na Inglaterra e nos Estados Unidos.', '#E11D2E'));
add(`${S4}/seg-30-post-2-lenda-there-is-a-light.png`, 1080, 1350, lenda('There Is a Light That Never Goes Out', 'The Smiths', '1986', '#4338CA'));
add(`${S4}/seg-30-story-especial-queen.png`, 1080, 1920, storyEspecial('Hoje', 'Queen', '#F59E0B'));
// Terça 1/12
add(`${S4}/ter-01-post-1-dezembro.png`, 1080, 1350, `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('Pedidos abertos', 30)}</div>
<div style="position:absolute;left:84px;top:150px">${contorno('DEZ', 330, C.valvula, 'SG', 700, 'letter-spacing:-12px')}</div>
<div style="position:absolute;left:84px;right:84px;top:520px;font:700 84px/1.02 SG;letter-spacing:-2px">A trilha do seu dezembro <span style="color:${C.sinal}">você escolhe.</span></div>
<div style="position:absolute;left:84px;right:84px;top:880px">${['Algo pesado', 'Um clássico nacional', 'Hino de estádio', 'Me surpreenda'].map((t) => chip(t, 32)).join('')}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
add(`${S4}/ter-01-post-2-lenda-clocks.png`, 1080, 1350, lenda('Clocks', 'Coldplay', '2002', '#06B6D4'));
add(`${S4}/ter-01-story-enquete-ao-vivo-estudio.png`, 1080, 1920, enquete('Ao vivo', 'Estúdio'));
// Quarta 2/12
add(`${S4}/qua-02-post-1-especial-david-bowie.png`, 1080, 1350, especial('Hoje', 'David Bowie', '#06B6D4'));
add(`${S4}/qua-02-post-2-alternativo.png`, 1080, 1350, poster('Hoje, 17h às 19h', 'ALT', 'Alternativo', '17h', 29, 400));
add(`${S4}/qua-02-story-arena-e-bowie.png`, 1080, 1920, duasHoras('Hoje à noite', ['19H', 'Arena Rock'], ['23H', 'David Bowie']));

// 13. De 3 a 13 de dezembro (os reels são vídeos, feitos em marca/redes-sociais/reels.py)
/** Story de caixinha de perguntas: pergunta grande e espaço para o adesivo */
const caixinha = (pergunta) => `${topoStory}
<div style="position:absolute;left:0;right:0;top:420px;text-align:center">${rotulo('Responde aqui', 36)}</div>
<div style="position:absolute;left:80px;right:80px;top:500px;text-align:center;font:700 ${pergunta.length > 40 ? 104 : 124}px/1.02 SG;letter-spacing:-3px">${pergunta}</div>
<div style="position:absolute;left:140px;right:140px;top:1080px;height:300px;border:3px dashed rgba(244,237,224,.28);border-radius:40px;display:grid;place-items:center;font:500 34px SG;color:#8f889c">cole a caixinha de perguntas aqui</div>
${faixas(1.2, 'bottom:120px')}`;
/** Story de pedido de música */
const storyPedido = async () => `${ondas(540, 860, 200, 90, 10, 0.07)}${topoStory}
<div style="position:absolute;left:96px;right:96px;top:500px">
<div style="width:150px;height:150px;border-radius:40px;background:rgba(225,29,46,.18);border:2px solid rgba(225,29,46,.45);display:grid;place-items:center">${await icone('music-2', 84, C.sinal, 2)}</div>
<div style="font:700 140px/1.02 SG;letter-spacing:-3px;margin-top:56px">Sua vez de escolher</div>
<div style="font:500 48px/1.35 SG;color:#d9d2e3;margin-top:44px">Peça pelo site. A música entra na fila e toca na rádio.</div></div>
<div style="position:absolute;left:0;right:0;bottom:470px;text-align:center">${pilula('FAZER PEDIDO')}</div>${espacoLink}
${faixas(1.2, 'bottom:120px')}`;
/** Post das matérias do site */
const materiasPost = async () => `${marcaCanto}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('No site', 30)}</div>
<div style="position:absolute;left:84px;top:150px">${contorno('NEWS', 300, C.valvula, 'SG', 700, 'letter-spacing:-10px')}</div>
<div style="position:absolute;left:84px;right:84px;top:500px;font:700 84px/1.02 SG;letter-spacing:-2px">Notícias de rock, música e cultura pop.</div>
<div style="position:absolute;left:84px;right:84px;top:720px;font:500 40px/1.35 SG;color:#d9d2e3">Matérias curtas, todo dia, em antenarock.com.br/materias</div>
<div style="position:absolute;right:-60px;bottom:110px;transform:rotate(-12deg)">${await icone('newspaper', 360, 'rgba(225,29,46,.28)', 1.2)}</div>
${faixas(0.8, 'bottom:0;height:40px')}`;
/** Post de pergunta para comentários */
const perguntaPost = (rot, pergunta) => `${marcaCanto}${ondas(980, 200, 120, 70, 7, 0.06)}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo(rot, 30)}</div>
<div style="position:absolute;left:84px;right:84px;top:200px;font:700 108px/1 SG;letter-spacing:-3px">${pergunta}</div>
<div style="position:absolute;right:40px;bottom:30px">${contorno('?', 640, C.sinal, 'SG', 700)}</div>
<div style="position:absolute;left:84px;top:640px;font:600 42px SG;color:#d9d2e3">Responde nos comentários 👇</div>
${faixas(0.8, 'bottom:0;height:40px')}`;

const S5 = '13-dezembro-3-a-13';
const D = (f, w, h, html) => add(`${S5}/${f}.png`, w, h, html);
// Quinta 3
D('qui-03-post-elvis-1968', 1080, 1350, nestaData('03/12', '1968', 'Elvis volta à TV', 'O especial da NBC trouxe o Rei de volta ao palco, depois de anos fazendo filmes.', '#E11D2E'));
D('qui-03-post-especial-alice-in-chains', 1080, 1350, especial('Hoje', 'Alice In Chains', '#64748B'));
D('qui-03-story-enquete-sabbath-ozzy', 1080, 1920, enquete('Sabbath', 'Ozzy solo'));
D('qui-03-story-elvis-e-aic', 1080, 1920, duasHoras('Hoje', ['11H', 'Elvis Presley'], ['23H', 'Alice In Chains']));
// Sexta 4
D('sex-04-post-lenda-gita', 1080, 1350, lenda('Gita', 'Raul Seixas', '1974', '#F59E0B'));
D('sex-04-post-sexta-a-noite', 1080, 1350, agenda('Hoje, sexta', 'Sexta à noite tem rock até de madrugada.', [
  ['19:00', 'Arena Rock', 'Hard Rock', '#db2777'], ['21:00', 'Antena Rock Mix', 'Rock', '#dc2626'],
  ['23:00', 'Especial Ramones', 'Especial', '#15803d'], ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed']], 110));
D('sex-04-story-sexta-a-noite', 1080, 1920, duasHoras('Sexta à noite', ['19H', 'Arena Rock'], ['23H', 'Ramones']));
D('sex-04-story-enquete-raul-legiao', 1080, 1920, enquete('Raul', 'Legião'));
// Sábado 5
D('sab-05-post-pesado', 1080, 1350, poster('Hoje, 14h às 17h', 'PESADO', 'Pesado', '14h', 31, 250));
D('sab-05-post-lenda-the-trooper', 1080, 1350, lenda('The Trooper', 'Iron Maiden', '1983', '#334155'));
D('sab-05-story-especial-the-smiths', 1080, 1920, storyEspecial('Hoje', 'The Smiths', '#4338CA'));
D('sab-05-story-enquete-maiden-metallica', 1080, 1920, enquete('Maiden', 'Metallica'));
// Domingo 6
D('dom-06-post-roy-orbison', 1080, 1350, nestaData('06/12', '1988', 'Roy Orbison', 'A voz de Oh, Pretty Woman morreu aos 52 anos.', '#06B6D4'));
D('dom-06-post-especial-iron-maiden', 1080, 1350, especial('Hoje', 'Iron Maiden', '#334155'));
D('dom-06-story-pesado-e-maiden', 1080, 1920, duasHoras('Hoje à noite', ['20H', 'Pesado'], ['23H', 'Iron Maiden']));
D('dom-06-story-enquete-sofa-show', 1080, 1920, enquete('Sofá', 'Show'));
// Segunda 7
D('seg-07-post-especial-queen', 1080, 1350, especial('Hoje', 'Queen', '#F59E0B'));
D('seg-07-post-madrugada', 1080, 1350, agenda('Madrugada de terça', 'Quem fica acordado ouve.', [
  ['01:00', 'Megadeth', 'Especial', '#64748b'], ['03:00', 'Red Hot Chili Peppers', 'Especial', '#E11D2E'], ['05:00', 'Ramones', 'Especial', '#15803d']], 120));
D('seg-07-story-especial-queen', 1080, 1920, storyEspecial('Hoje', 'Queen', '#F59E0B'));
D('seg-07-story-enquete-balada-pauleira', 1080, 1920, enquete('Balada', 'Pauleira'));
// Terça 8
D('ter-08-post-jim-morrison', 1080, 1350, nestaData('08/12', '1943', 'Nasce Jim Morrison', 'A voz do The Doors nasceu na Flórida. Light My Fire chegou ao primeiro lugar em 1967.', '#F59E0B'));
D('ter-08-post-especial-black-sabbath', 1080, 1350, especial('Hoje', 'Black Sabbath', '#7C3AED'));
D('ter-08-story-especial-black-sabbath', 1080, 1920, storyEspecial('Hoje', 'Black Sabbath', '#7C3AED'));
D('ter-08-story-enquete-beatles-doors', 1080, 1920, enquete('Beatles', 'Doors'));
// Quarta 9
D('qua-09-post-especial-david-bowie', 1080, 1350, especial('Hoje', 'David Bowie', '#06B6D4'));
D('qua-09-post-anos-70', 1080, 1350, poster('Hoje, 13h às 15h', '70s', 'Rock Anos 70', '13h', 37, 420));
D('qua-09-story-arena-e-bowie', 1080, 1920, duasHoras('Hoje à noite', ['19H', 'Arena Rock'], ['23H', 'David Bowie']));
D('qua-09-story-enquete-70-2000', 1080, 1920, enquete('Anos 70', 'Anos 2000'));
// Quinta 10
D('qui-10-post-rock-nacional', 1080, 1350, poster('Hoje, meio-dia', 'BR', 'Rock Nacional', '12h', 41, 400));
D('qui-10-post-materias', 1080, 1350, await materiasPost());
D('qui-10-story-especial-alice-in-chains', 1080, 1920, storyEspecial('Hoje', 'Alice In Chains', '#64748B'));
D('qui-10-story-caixinha-especial', 1080, 1920, caixinha('Qual banda merece um especial na rádio?'));
// Sexta 11
D('sex-11-post-lenda-back-in-black', 1080, 1350, lenda('Back in Black', 'AC/DC', '1980', '#E11D2E'));
D('sex-11-post-especial-ramones', 1080, 1350, especial('Hoje', 'Ramones', '#16A34A'));
D('sex-11-story-peca-sua-musica', 1080, 1920, await storyPedido());
D('sex-11-story-enquete-acdc-kiss', 1080, 1920, enquete('AC/DC', 'Kiss'));
// Sábado 12
D('sab-12-post-grade-de-sabado', 1080, 1350, agenda('Programação', 'Sábado', [
  ['07:00', 'Antena Rock Mix', 'Rock', '#dc2626'], ['10:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['13:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'], ['14:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Arena Rock', 'Hard Rock', '#db2777'], ['20:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['23:00', 'Especial The Smiths', 'Especial', '#4338ca'], ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed']], 86));
D('sab-12-post-arena-rock', 1080, 1350, poster('Hoje, 17h às 20h', 'ARENA', 'Arena Rock', '17h', 43, 280));
D('sab-12-story-especial-the-smiths', 1080, 1920, storyEspecial('Hoje', 'The Smiths', '#4338CA'));
D('sab-12-story-enquete-estadio-casa', 1080, 1920, enquete('Estádio', 'Casa pequena'));
// Domingo 13
D('dom-13-post-antena-rock-mix', 1080, 1350, poster('Hoje, 13h às 17h', 'MIX', 'Antena Rock Mix', '13h', 47, 420));
D('dom-13-post-pergunta-2026', 1080, 1350, perguntaPost('Fim de ano', 'Qual música marcou o seu 2026?'));
D('dom-13-story-pesado-e-maiden', 1080, 1920, duasHoras('Hoje à noite', ['20H', 'Pesado'], ['23H', 'Iron Maiden']));
D('dom-13-story-caixinha-fim-de-ano', 1080, 1920, caixinha('Qual música não pode faltar no fim de ano?'));

// 14. De 14 a 20 de dezembro (os reels com música estão em reels.mjs)
const S6 = '14-dezembro-14-a-20';
const E = (f, w, h, html) => add(`${S6}/${f}.png`, w, h, html);
E('seg-14-post-london-calling', 1080, 1350, nestaData('14/12', '1979', 'London Calling', 'O terceiro disco do The Clash chegou às lojas do Reino Unido.', '#E11D2E'));
E('seg-14-story-especial-queen', 1080, 1920, storyEspecial('Hoje', 'Queen', '#F59E0B'));
E('ter-15-post-especial-black-sabbath', 1080, 1350, especial('Hoje', 'Black Sabbath', '#7C3AED'));
E('ter-15-story-enquete-zeppelin-sabbath', 1080, 1920, enquete('Zeppelin', 'Sabbath'));
E('qua-16-post-especial-david-bowie', 1080, 1350, especial('Hoje', 'David Bowie', '#06B6D4'));
E('qua-16-story-arena-e-bowie', 1080, 1920, duasHoras('Hoje à noite', ['19H', 'Arena Rock'], ['23H', 'David Bowie']));
E('qui-17-post-classicos-internacionais', 1080, 1350, poster('Segunda a sexta, 7h às 9h', 'HITS', 'Clássicos Internacionais', '7h', 53, 400));
E('qui-17-story-especial-alice-in-chains', 1080, 1920, storyEspecial('Hoje', 'Alice In Chains', '#64748B'));
E('sex-18-post-keith-richards', 1080, 1350, nestaData('18/12', '1943', 'Nasce Keith Richards', 'O guitarrista dos Rolling Stones nasceu em Dartford, na Inglaterra.', '#E11D2E'));
E('sex-18-story-sexta-a-noite', 1080, 1920, duasHoras('Sexta à noite', ['19H', 'Arena Rock'], ['23H', 'Ramones']));
E('sab-19-post-grade-de-sabado', 1080, 1350, agenda('Programação', 'Sábado', [
  ['07:00', 'Antena Rock Mix', 'Rock', '#dc2626'], ['10:00', 'Rock Anos 70', 'Rock / Anos 70', '#ca8a04'],
  ['13:00', 'Rock Nacional', 'Rock Brasileiro', '#16a34a'], ['14:00', 'Pesado', 'Heavy Metal', '#64748b'],
  ['17:00', 'Arena Rock', 'Hard Rock', '#db2777'], ['20:00', 'Clássicos Internacionais', 'Classic Rock', '#ea580c'],
  ['23:00', 'Especial The Smiths', 'Especial', '#4338ca'], ['23:30', 'Madrugada Antena Rock', 'Rock', '#7c3aed']], 86));
E('sab-19-story-caixinha-classico', 1080, 1920, caixinha('Qual clássico não pode faltar na rádio?'));
E('dom-20-post-especial-iron-maiden', 1080, 1350, especial('Hoje', 'Iron Maiden', '#334155'));
E('dom-20-story-enquete-toto-journey', 1080, 1920, enquete('Toto', 'Journey'));

// 15. Grade 2027 (no ar em 1º de janeiro de 2027). Os dados vêm de grade-2027.json, o mesmo arquivo que gera o SQL.
const G27 = JSON.parse((await import('node:fs')).readFileSync(join(AQUI, 'grade-2027.json'), 'utf8'));
const CURTO = { 'Café com Rock': 'Café com Rock', 'Antena Rock Mix': 'Mix', 'Especial Elvis Presley': 'Elvis', 'Rock Nacional': 'Nacional',
  'Rock Britânico': 'Britânico', 'Rock Anos 70': 'Anos 70', 'Pesado': 'Pesado', 'Anos 90': 'Anos 90', 'Volta pra Casa': 'Volta pra Casa',
  'Arena Rock': 'Arena Rock', 'Sextou Rock': 'Sextou Rock', 'Red Hot Chili Peppers': 'RHCP', 'Iron Maiden': 'Maiden' };
const corDe = (titulo) => Object.values(G27.programas).find((x) => x.titulo === titulo)?.cor ?? '#555';
const nomeCurto = (t) => { const b = t.replace(/^Especial /, ''); return CURTO[t] ?? CURTO[b] ?? b; };
const minDe = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
/** Quadro de segunda a sexta, das 6h às 23h30: uma coluna por dia, blocos na altura da duração */
const quadroSemana = () => {
  const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'];
  const ini = 6 * 60, fim = 23 * 60 + 30, topo = 300, alto = 860, px = alto / (fim - ini);
  const x0 = 180, larg = (1080 - 70 - x0) / 5;
  const y = (m) => topo + (m - ini) * px;
  const horas = ['06:00', '09:00', '11:00', '12:00', '13:00', '15:00', '17:00', '19:00', '21:00', '23:00'];
  let h = horas.map((t) => `<div style="position:absolute;left:84px;width:80px;top:${y(minDe(t)) - 2}px;font:700 24px SG;color:#a8a1b3;font-variant-numeric:tabular-nums">${t.slice(0, 2)}h</div>`).join('');
  h += DIAS.map((d, i) => `<div style="position:absolute;left:${x0 + i * larg}px;width:${larg - 8}px;top:${topo - 50}px;text-align:center;font:800 24px Orbitron;letter-spacing:2px;color:${C.valvula}">${d.slice(0, 3).toUpperCase()}</div>`).join('');
  DIAS.forEach((d, i) => {
    for (const b of G27.grade[d]) {
      let a = minDe(b.inicio), e = minDe(b.fim); if (e <= a) e += 1440;
      if (e <= ini || a >= fim) continue;
      a = Math.max(a, ini); e = Math.min(e, fim);
      const hh = (e - a) * px, cor = corDe(b.programa), esp = b.programa.startsWith('Especial ') && b.programa !== 'Especial Elvis Presley';
      h += `<div style="position:absolute;left:${x0 + i * larg}px;width:${larg - 8}px;top:${y(a) + 2}px;height:${hh - 4}px;border-radius:10px;background:linear-gradient(180deg,${cor}e6,${cor}99);border:1px solid rgba(255,255,255,.14);display:grid;place-items:center;text-align:center;padding:0 6px;overflow:hidden">
<div style="font:700 ${esp ? 17 : hh < 60 ? 19 : 22}px/1.05 SG;color:#fff;text-shadow:0 1px 6px rgba(0,0,0,.45)">${esp ? '23h ' : ''}${nomeCurto(b.programa)}</div></div>`;
    }
  });
  return h;
};
const tituloG27 = (rot, titulo) => `<div style="position:absolute;left:84px;top:92px">${rotulo(rot, 28)}
<div style="font:800 64px Orbitron;letter-spacing:2px;margin-top:20px;color:${C.valvula}">${titulo}</div></div>`;
const linhasDia = (dia) => G27.grade[dia].filter((b) => minDe(b.inicio) >= 360 && b.programa !== 'Madrugada Antena Rock').map((b) => [b.inicio, b.programa, G27.programas[b.chave].categoria, corDe(b.programa)]);
/** Lista de programas com cor, nome e quando tocam */
const listaProgramas = (rot, titulo, itens, alto = 118) => `${ondas(980, 160, 120, 70, 6, 0.06)}
<div style="position:absolute;left:84px;right:84px;top:92px">${rotulo(rot, 28)}
<div style="font:700 92px/1.02 SG;letter-spacing:-2px;margin-top:26px;color:${C.valvula}">${titulo}</div></div>
<div style="position:absolute;left:84px;right:84px;bottom:240px">${itens.map(([t, q, cor]) => `<div style="display:flex;align-items:center;gap:28px;height:${alto}px;border-bottom:1px solid rgba(255,255,255,.08)">
<div style="width:12px;height:${alto * 0.56}px;border-radius:6px;background:${cor};box-shadow:0 0 20px ${cor}"></div>
<div style="flex:1"><div style="font:700 44px SG;color:${C.valvula}">${t}</div><div style="font:500 28px SG;color:#a8a1b3;margin-top:6px">${q}</div></div></div>`).join('')}</div>
${rodapePost}`;
/** Contagem regressiva para story */
const contagem = (grande, linha1, linha2) => `${ondas(540, 980, 220, 100, 10, 0.08)}${topoStory}
<div style="position:absolute;left:0;right:0;top:430px;text-align:center">${rotulo('Grade nova', 36)}</div>
<div style="position:absolute;left:0;right:0;top:520px;display:flex;justify-content:center">${contorno(grande, grande.length > 3 ? 190 : 520, C.valvula, grande.length > 3 ? 'SG' : 'Orbitron', grande.length > 3 ? 700 : 800)}</div>
<div style="position:absolute;left:90px;right:90px;top:${grande.length > 3 ? 760 : 1060}px;text-align:center;font:700 92px/1.04 SG;letter-spacing:-2px">${linha1}</div>
<div style="position:absolute;left:110px;right:110px;top:${grande.length > 3 ? 980 : 1280}px;text-align:center;font:500 46px/1.3 SG;color:#d9d2e3">${linha2}</div>
${espacoLink}${faixas(1.2, 'bottom:120px')}`;
const S7 = '15-grade-2027';
const G = (f, w, hh, html) => add(`${S7}/${f}.png`, w, hh, html);
G('ter-29-post-grade-nova-2027', 1080, 1350, `${marcaCanto}${ondas(980, 160, 120, 70, 6, 0.06)}
<div style="position:absolute;left:84px;top:96px;display:flex;align-items:center;gap:18px">${ponto(18)}${rotulo('A partir de 1º de janeiro', 30)}</div>
<div style="position:absolute;left:70px;top:170px">${contorno('2027', 300, C.valvula, 'Orbitron', 800, 'letter-spacing:-6px')}</div>
<div style="position:absolute;left:84px;right:84px;top:480px;font:700 118px/0.98 SG;letter-spacing:-4px">Grade nova na rádio.</div>
<div style="position:absolute;left:84px;right:84px;top:740px;font:500 42px/1.35 SG;color:#d9d2e3">Seis programas novos e especiais trocando de noite.</div>
<div style="position:absolute;left:84px;right:84px;top:900px;display:flex;gap:10px">${['Café com Rock', 'Rock Britânico', 'Anos 90', 'Volta pra Casa', 'Sextou Rock', 'Baile do Rock'].map((t) => `<div style="flex:1;height:14px;border-radius:7px;background:${corDe(t)}"></div>`).join('')}</div>
${faixas(0.8, 'bottom:0;height:40px')}`);
G('ter-29-story-faltam-3-dias', 1080, 1920, contagem('3', 'dias para a grade nova', 'Começa na sexta, 1º de janeiro, à meia-noite.'));
G('qua-30-post-programas-novos', 1080, 1350, listaProgramas('Grade 2027', 'Programas novos', [
  ['Café com Rock', 'Segunda a sexta, 6h', corDe('Café com Rock')], ['Rock Britânico', 'Segunda, terça e quinta', corDe('Rock Britânico')],
  ['Anos 90', 'Terça, quarta, quinta e domingo', corDe('Anos 90')], ['Volta pra Casa', 'Segunda a sexta, 17h', corDe('Volta pra Casa')],
  ['Sextou Rock', 'Sexta, 19h', corDe('Sextou Rock')], ['Baile do Rock', 'Sábado, 19h', corDe('Baile do Rock')]], 108));
G('qua-30-story-enquete-cafe-baile', 1080, 1920, enquete('Café', 'Baile'));
G('qui-31-post-especiais-23h-2027', 1080, 1350, agenda('Grade 2027', 'Especiais das 23h', [
  ['Seg', 'Coldplay', '', corDe('Especial Coldplay')], ['Ter', 'Iron Maiden', '', corDe('Especial Iron Maiden')],
  ['Qua', 'The Smiths', '', corDe('Especial The Smiths')], ['Qui', 'Red Hot Chili Peppers', '', corDe('Especial Red Hot Chili Peppers')],
  ['Sex', 'Kiss', '', corDe('Especial Kiss')], ['Sáb', 'Queen', '', corDe('Especial Queen')], ['Dom', 'Black Sabbath', '', corDe('Especial Black Sabbath')]], 100));
G('qui-31-story-amanha-grade-nova', 1080, 1920, contagem('AMANHÃ', 'tem grade nova', 'À meia-noite a programação de 2027 entra no ar.'));
G('sex-01-post-grade-segunda-a-sexta', 1080, 1350, `${tituloG27('Grade 2027', 'SEGUNDA A SEXTA')}${quadroSemana()}${rodapePost}`);
G('sex-01-story-no-ar-hoje', 1080, 1920, duasHoras('Hoje, sexta', ['6H', 'Café com Rock'], ['19H', 'Sextou Rock']));
G('sab-02-post-grade-de-sabado', 1080, 1350, agenda('Grade 2027', 'Sábado', linhasDia('Sábado'), 92));
G('sab-02-story-baile-e-queen', 1080, 1920, duasHoras('Hoje à noite', ['19H', 'Baile do Rock'], ['23H', 'Queen']));
G('dom-03-post-grade-de-domingo', 1080, 1350, agenda('Grade 2027', 'Domingo', linhasDia('Domingo'), 92));
G('dom-03-story-pesado-e-sabbath', 1080, 1920, duasHoras('Hoje à noite', ['20H', 'Pesado'], ['23H', 'Black Sabbath']));

// ---------- Render ----------
export { C, FONTES, marca, nome, nomeLinha, faixas, ondas, fundo, rotulo, ponto, icone, pagina, vinil, equalizador, contorno, pilula };
if (PRINCIPAL) {
mkdirSync(TMP, { recursive: true });
const nav = await chromium.launch();
const pg = await nav.newPage();
for (const [arq, w, h, html, transparente] of P) {
  if (process.env.SO && !arq.startsWith(process.env.SO)) continue; // SO=8-lancamento gera só essa pasta
  const f = join(TMP, arq.replace(/\//g, '__') + '.html');
  writeFileSync(f, html);
  await pg.setViewportSize({ width: w, height: h });
  await pg.goto(pathToFileURL(f).href);
  await pg.evaluate(() => document.fonts.ready);
  const out = join(SAIDA, arq);
  mkdirSync(dirname(out), { recursive: true });
  await pg.screenshot({ path: out, omitBackground: !!transparente });
  console.log('ok', arq, `${w}x${h}`);
}
await nav.close();
import('node:fs').then((fs) => fs.rmSync(TMP, { recursive: true, force: true }));
}
