# Grava a tela do site (antenarock.com.br) num celular, quadro a quadro, para os reels.
# Uso: python3 marca/redes-sociais/capturar_site.py <pasta-das-capturas>
import asyncio, sys, os
from playwright.async_api import async_playwright
OUT=sys.argv[1] if len(sys.argv)>1 else 'capturas'
def ease(t): return t*t*(3-2*t)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,
      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg=await ctx.new_page()
    await pg.goto('https://antenarock.com.br/',wait_until='networkidle'); await pg.wait_for_timeout(2500)
    # pre-scroll once to trigger reveals, back to top
    H=await pg.evaluate('document.body.scrollHeight')
    for y in range(0,H,300): await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(120)
    await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(1200)
    async def esconder():
      await pg.evaluate("""()=>{const f=()=>document.querySelectorAll('span,div').forEach(e=>{if(/^\\s*\\d+ ouvintes?\\s*$/.test(e.textContent)&&e.children.length<=1)e.style.display='none'});f();new MutationObserver(f).observe(document.body,{subtree:true,childList:true,characterData:true})}""")
    n=[0]
    await esconder()
    async def shot(d):
      os.makedirs(f'{OUT}/{d}',exist_ok=True)
      await pg.screenshot(path=f'{OUT}/{d}/{n[0]:04d}.jpg',type='jpeg',quality=92); n[0]+=1
    async def rolar(d,y0,y1,frames):
      for i in range(frames):
        y=y0+(y1-y0)*ease(i/(frames-1)); await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(25); await shot(d)
    async def segurar(d,frames):
      for i in range(frames): await shot(d)
    # ---- tour
    sec=lambda s: pg.evaluate(f"(()=>{{const e=document.querySelector('{s}');return e.getBoundingClientRect().top+scrollY-70}})()")
    ys=[0]+[await sec(s) for s in ['#lendas','#pedidos','#programacao','#fale-conosco']]
    await segurar('tour',30)
    for a,c in zip(ys,ys[1:]): await rolar('tour',a,c,36); await segurar('tour',24)
    await pg.goto('https://antenarock.com.br/materias',wait_until='networkidle'); await pg.wait_for_timeout(2500); await esconder()
    await segurar('tour',30); await rolar('tour',0,900,45); await segurar('tour',30)
    print('tour',n[0])
    # ---- pedido
    n[0]=0
    await pg.goto('https://antenarock.com.br/',wait_until='networkidle'); await pg.wait_for_timeout(2500)
    for y in range(0,H,300): await pg.evaluate(f'scrollTo(0,{y})'); await pg.wait_for_timeout(120)
    await esconder(); await pg.evaluate('scrollTo(0,0)'); await pg.wait_for_timeout(2500)
    await segurar('pedido',20)
    yp=await sec('#pedidos'); await rolar('pedido',0,yp,40); await segurar('pedido',15)
    inp=pg.get_by_placeholder('Música ou artista')
    await inp.focus(); await pg.evaluate(f'scrollTo(0,{yp})'); await segurar('pedido',8)
    for ch in 'Iron Maiden':
      await inp.type(ch); await pg.evaluate(f'scrollTo(0,{yp})'); await segurar('pedido',3)
    await pg.wait_for_timeout(1500); await pg.evaluate(f'scrollTo(0,{yp})'); await segurar('pedido',45)
    print('pedido',n[0])
    await b.close()
asyncio.run(main())
