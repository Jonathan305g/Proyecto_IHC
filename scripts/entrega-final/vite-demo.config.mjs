import original from '../../frontend/vite.config.js'
import { fileURLToPath } from 'node:url'
const warning = 'ESCENARIO SIMULADO — Datos sintéticos para demostración técnica. No corresponde a participantes reales.'
const bootstrap = `const aviso=${JSON.stringify(warning)};const banner=document.createElement('aside');banner.setAttribute('role','region');banner.setAttribute('aria-label','Aviso del entorno de demostración');banner.textContent=aviso+' · Entorno local aislado; autenticación de demostración.';banner.style.cssText='background:#fff1c2;color:#3b2b00;padding:12px 20px;border-bottom:3px solid #896600;font:700 14px/1.4 system-ui;position:relative;z-index:9999';document.body.prepend(banner);fetch('http://127.0.0.1:4399/demo/contexto').then(r=>r.json()).then(d=>{if(!localStorage.getItem('sb-127-auth-token')){localStorage.setItem('sb-127-auth-token',JSON.stringify(d.session));location.reload();return}const update=()=>{const u=new URL(location.href),p=u.searchParams.get('plan_id')||u.pathname.match(/^\\/planes\\/(\\d+)/)?.[1];banner.textContent=(p===d.plan_tecnico?'INSPECCIÓN TÉCNICA REAL — login público; sin participantes ni métricas humanas.':aviso)+' · Base aislada; identidad local de demostración.'};update();setInterval(update,300)});`
export default {
 ...original,
 root: fileURLToPath(new URL('../../frontend', import.meta.url)),
 server: { host: '127.0.0.1', port: 4175, strictPort: true },
 plugins: [...original.plugins, {
  name: 'ihc-demostracion-local-explicita',
  transformIndexHtml() { return [{ tag: 'script', children: bootstrap, injectTo: 'body-prepend' }] },
 }],
}
