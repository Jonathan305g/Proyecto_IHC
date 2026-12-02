import { createHash } from 'node:crypto'
import { clavesDetalle } from './prototipo-datos'

// El modelo aporta datos. Solo este controlador fijo se ejecuta en la vista previa.
export const SCRIPT_INTERFAZ = String.raw`(function(){
 var data=JSON.parse(document.getElementById('datos-propuesta').textContent);
 function all(selector,root){return Array.from((root||document).querySelectorAll(selector))}
 function norm(value){return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
 function message(section,value){var out=section.querySelector('[role="status"]');out.textContent=value}
 function rows(section,values,empty){
  var body=section.querySelector('tbody');if(!body)return;body.replaceChildren();
  if(!values.length){var tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=Math.max(1,section.querySelectorAll('th').length);td.className='empty';td.textContent=empty;tr.append(td);body.append(tr);return}
  values.forEach(function(row){var tr=document.createElement('tr');row.forEach(function(value){var td=document.createElement('td');td.textContent=value;tr.append(td)});body.append(tr)})
 }
 all('[data-panel]').forEach(function(button){button.addEventListener('click',function(){
  all('[data-screen]').forEach(function(section){section.hidden=section.id!==button.dataset.panel});
  all('[data-panel]').forEach(function(item){item.setAttribute('aria-current',item===button?'page':'false')});
  var section=document.getElementById(button.dataset.panel);section.querySelector('h1').focus();
  document.getElementById('seccion-actual').textContent=button.textContent.trim();
 })});
 data.pantallas.forEach(function(screen,index){
  var section=document.getElementById('pantalla-'+index),form=section.querySelector('form'),controls=all('[data-field]',section),type=section.dataset.kind;
  var source=screen.filas||[];
  if(type==='listado'||type==='seguimiento'){
   function filter(){
    var selected=source.filter(function(row){return controls.every(function(control){
     var term=norm(control.tagName==='SELECT'?control.options[control.selectedIndex].text:control.value);
     if(!control.value||term==='todos'||term==='todas')return true;
     return control.tagName==='SELECT'?row.some(function(cell){return norm(cell)===term}):norm(row.join(' ')).includes(term)
    })});
    rows(section,selected,source.length?'No hay coincidencias. Revisa la búsqueda o limpia los filtros.':'No hay registros visibles. Comprueba la búsqueda y los filtros; solicita verificar el registro y tu acceso si esperabas resultados.');
    section.querySelector('[data-count]').textContent='Resultados: '+selected.length+' de '+source.length;
    message(section,selected.length+' resultado'+(selected.length===1?'':'s')+'.');
   }
   controls.forEach(function(control){if(control.tagName==='SELECT'&&/^(Todas|Todos)$/.test(control.options[1]&&control.options[1].text))control.selectedIndex=1;control.addEventListener(control.tagName==='SELECT'?'change':'input',filter)});
   form.addEventListener('submit',function(event){event.preventDefault();filter()});
   section.querySelector('[data-clear]').addEventListener('click',function(){controls.forEach(function(control){control.value='';if(control.tagName==='SELECT'&&/^(Todas|Todos)$/.test(control.options[1]&&control.options[1].text))control.selectedIndex=1});filter();if(controls[0])controls[0].focus()});filter();
  }else if(type==='detalle'){
   var select=section.querySelector('select'),submit=form.querySelector('[type="submit"]'),automotive=section.dataset.domain==='taller';
   function selectedRow(){return select&&select.value?source.find(function(row){return row[0]===select.value}):null}
   function selection(){
    var row=selectedRow();
    submit.disabled=!row;
    var values=all('[data-card-value]',section);if(values[0])values[0].textContent=row?row[0]:(automotive?'Sin orden seleccionada':'Sin registro seleccionado');
    if(values[1])values[1].textContent=row?row[row.length-1]:'No disponible';
    rows(section,row?[row]:[],automotive?'Selecciona una orden para consultar su diagnóstico.':'Selecciona un registro para consultar su detalle.');
    section.querySelector('[data-evidence]').textContent=row?'Este registro de ejemplo no contiene archivos adjuntos.':(automotive?'Selecciona una orden para consultar sus evidencias.':'Selecciona un registro para consultar sus adjuntos.');
    message(section,row?'Registro '+row[0]+' seleccionado.':(source.length?(automotive?'Selecciona una orden.':'Selecciona un registro.'):'No hay registros disponibles. Comprueba los filtros, el registro y tu acceso; consulta al responsable si esperabas resultados.'));
   }
   if(select)select.addEventListener('change',selection);selection();
   form.addEventListener('submit',function(event){event.preventDefault();var row=selectedRow();if(row&&form.reportValidity())message(section,'Consulta de '+row[0]+'. Datos de ejemplo de la vista previa.')});
   var tabs=all('[data-detail-tab]',section);
   function openTab(button){all('[data-detail-panel]',section).forEach(function(panel){panel.hidden=panel.dataset.detailPanel!==button.dataset.detailTab});tabs.forEach(function(tab){tab.setAttribute('aria-selected',String(tab===button));tab.tabIndex=tab===button?0:-1})}
   tabs.forEach(function(button,index){button.addEventListener('click',function(){openTab(button)});button.addEventListener('keydown',function(event){var next=event.key==='ArrowRight'?(index+1)%tabs.length:event.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:event.key==='Home'?0:event.key==='End'?tabs.length-1:null;if(next!==null){event.preventDefault();openTab(tabs[next]);tabs[next].focus()}})});
  }else{
   form.addEventListener('submit',function(event){event.preventDefault();if(form.reportValidity())message(section,'Vista previa: '+screen.confirmacion)});
  }
 });
})();`

export function renderInterfaz(p: any, escape: (v: unknown) => string): string {
  const e = escape
  const automotriz = /autotr[oó]nica|autosoluci|automotr|taller/i.test(p.marca || p.titulo)
  const color = ({ azul: '#175b91', verde: '#176443', violeta: '#6536a0' } as any)[p.acento] || '#175b91'
  const hash = createHash('sha256').update(SCRIPT_INTERFAZ).digest('base64')
  const kind = (s: any) => s.tipo || 'formulario'
  const field = (f: any, screen: any, i: number, screenIndex: number) => {
    const id = `pantalla-${screenIndex}-campo-${i}`
    const detailKeys = kind(screen) === 'detalle' ? clavesDetalle(screen) : null
    const attrs = `id="${e(id)}" name="${e(id)}" data-field ${f.ayuda ? `aria-describedby="${e(id)}-ayuda"` : ''} ${f.requerido ? 'required' : ''}`
    const input = f.tipo === 'select'
      ? `<select ${attrs}><option value="">${kind(screen) === 'detalle' ? (automotriz ? 'Selecciona una orden' : 'Selecciona un registro') : 'Selecciona una opción'}</option>${f.opciones.map((v: string, n: number) => `<option value="${e(detailKeys ? detailKeys[n] : String(n + 1))}">${e(v)}</option>`).join('')}</select>`
      : f.tipo === 'textarea' ? `<textarea ${attrs} rows="3"></textarea>` : `<input ${attrs} type="${e(f.tipo)}">`
    return `<div class="field"><label for="${e(id)}">${e(f.etiqueta)}${f.requerido ? ' <span aria-hidden="true">*</span>' : ''}</label>${input}${f.ayuda ? `<small id="${e(id)}-ayuda">${e(f.ayuda)}</small>` : ''}</div>`
  }
  const table = (s: any) => s.columnas.length ? `<div class="table-wrap" role="region" aria-label="${e(s.titulo)}" tabindex="0"><table><caption class="sr-only">${e(s.titulo)}</caption><thead><tr>${s.columnas.map((c: string) => `<th scope="col">${e(c)}</th>`).join('')}</tr></thead><tbody>${s.filas.map((r: string[]) => `<tr>${r.map((v) => `<td>${e(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''
  const screen = (s: any, index: number) => {
    const type = kind(s), list = type === 'listado' || type === 'seguimiento'
    return `<section class="screen" id="pantalla-${index}" data-screen data-kind="${e(type)}" data-domain="${automotriz ? 'taller' : 'general'}" ${index ? 'hidden' : ''}>
      <div class="heading"><div><p class="eyebrow">${type === 'detalle' ? (automotriz ? 'Órdenes de servicio' : 'Consulta de registros') : 'Administración'}</p><h1 tabindex="-1">${e(s.titulo)}</h1></div><span class="badge">Vista previa</span></div>
      ${s.descripcion ? `<p class="description">${e(s.descripcion)}</p>` : ''}
      ${s.tarjetas.length ? `<div class="cards">${s.tarjetas.map((c: any) => `<article class="card"><h2>${e(c.titulo)}</h2><p data-card-value>${e(c.texto)}</p></article>`).join('')}</div>` : ''}
      <form class="filters"><div class="fields">${s.campos.map((f: any, i: number) => field(f, s, i, index)).join('')}</div><div class="actions"><button class="primary" type="submit">${e(s.accion)}</button>${list ? '<button type="button" data-clear>Limpiar filtros</button>' : ''}</div></form>
      ${list ? '<div class="result-bar"><strong data-count></strong><span>Total independiente de los filtros</span></div>' : ''}
      ${type === 'detalle' ? `<div class="tabs" role="tablist" aria-label="Detalle del registro"><button type="button" id="pantalla-${index}-tab-d" role="tab" aria-selected="true" aria-controls="pantalla-${index}-panel-d" data-detail-tab="diagnostico">${automotriz ? 'Diagnóstico' : 'Detalle'}</button><button type="button" id="pantalla-${index}-tab-e" role="tab" aria-selected="false" tabindex="-1" aria-controls="pantalla-${index}-panel-e" data-detail-tab="evidencias">${automotriz ? 'Evidencias' : 'Adjuntos'}</button></div><div role="tabpanel" aria-labelledby="pantalla-${index}-tab-d" id="pantalla-${index}-panel-d" data-detail-panel="diagnostico">${table(s)}</div><div role="tabpanel" aria-labelledby="pantalla-${index}-tab-e" id="pantalla-${index}-panel-e" data-detail-panel="evidencias" hidden><p class="empty" data-evidence></p></div>` : table(s)}
      <p class="status" role="status" aria-live="polite"></p></section>`
  }
  const json = JSON.stringify(p).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'"><title>${e(p.marca || p.titulo)}</title><style>
  *{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#18324a;background:#f3f6fa}button,input,select,textarea{font:inherit}button{cursor:pointer;border:1px solid #9ab2c8;background:white;color:#163f64;border-radius:8px;min-height:44px;padding:9px 16px;font-weight:650}button:disabled{opacity:.5;cursor:not-allowed}.primary{background:${color};border-color:${color};color:white}:focus-visible{outline:3px solid #ad6500;outline-offset:3px}[hidden]{display:none!important}.layout{display:grid;grid-template-columns:245px minmax(0,1fr);min-height:100vh}.sidebar{min-width:0;background:#17334d;color:white;padding:30px 18px}.brand{overflow-wrap:anywhere;font-size:19px;font-weight:750;padding:0 12px 28px;line-height:1.3}.brand small{display:block;font-weight:400;font-size:12px;color:#c9dbee;margin-top:7px}.sidebar nav{display:grid;gap:8px}.sidebar button{text-align:left;border:0;background:transparent;color:#d8e8f7;padding:13px 14px}.sidebar button[aria-current=page]{background:#e8f2fc;color:#163f64}.app{min-width:0}.topbar{height:84px;background:white;border-bottom:1px solid #d7e2ec;padding:20px 34px;display:flex;justify-content:space-between;align-items:center;gap:15px}.topbar strong{font-size:15px}.topbar small{display:block;color:#5c7185}.role{font-size:13px;background:#edf4fa;padding:8px 12px;border-radius:30px}.content{padding:30px 34px;max-width:1450px;margin:auto}.heading{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:9px}h1{font-size:30px;margin:2px 0 0;line-height:1.2}.eyebrow{font-size:11px;text-transform:uppercase;letter-spacing:.12em;font-weight:750;color:${color};margin:0 0 5px}.badge{font-size:12px;border:1px solid #c9d9e8;border-radius:20px;padding:5px 10px;background:white;white-space:nowrap}.description{color:#536d84;margin:0 0 23px}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:17px;margin:22px 0}.card{background:white;border:1px solid #d4e0ec;border-radius:11px;padding:20px}.card h2{font-size:13px;color:#536b82;margin:0 0 13px}.card p{font-size:23px;font-weight:650;margin:0;overflow-wrap:anywhere}.filters{background:white;border:1px solid #d4e0ec;border-radius:11px;padding:22px;margin:22px 0}.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;align-items:start}.field{min-width:0}label{display:block;font-size:14px;font-weight:650;margin-bottom:7px}label span{color:#a53921}input,select,textarea{display:block;width:100%;min-height:44px;padding:10px 12px;border:1px solid #8aa5bd;border-radius:7px;background:white;color:#18324a}input[type=checkbox]{width:22px;min-height:22px}small{font-size:12px;color:#536d84}.field small{display:block;margin-top:6px}.actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:19px}.result-bar{display:flex;justify-content:space-between;gap:15px;padding:0 1px 13px;font-size:13px}.result-bar span{color:#60778c}.table-wrap{background:white;border:1px solid #d4e0ec;border-radius:10px;overflow:auto}table{width:100%;border-collapse:collapse;min-width:580px;text-align:left}th,td{padding:16px 18px;border-bottom:1px solid #e0e8f0;font-size:14px}th{background:#eaf2fa;color:#254b6e;font-size:12px;text-transform:uppercase}tbody tr:last-child td{border:0}tbody tr:hover{background:#f7faff}.empty{padding:35px 22px;text-align:center;color:#536d84;background:white;font-size:14px}.status{font-size:14px;color:#365e78;padding:10px 0;min-height:25px}.tabs{display:flex;gap:7px;margin-bottom:14px}.tabs [aria-selected=true]{color:white;background:${color};border-color:${color}}footer{margin-top:22px;padding:22px 0;border-top:1px solid #d6e2ec;color:#60778c;font-size:12px}.auditoria{margin-top:18px;font-size:13px;color:#536d84}.auditoria summary{cursor:pointer}.auditoria li{margin-top:9px}.skip{position:absolute;top:-100px;left:12px}.skip:focus{top:12px;background:white;padding:12px;z-index:5}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}@media(max-width:850px){.layout{grid-template-columns:minmax(0,1fr)}.sidebar{padding:16px}.brand{padding:0 3px 16px}.sidebar nav{display:flex;overflow:auto}.sidebar button{white-space:nowrap;flex-shrink:0}.topbar{height:auto;padding:18px 20px}.content{padding:25px 20px}h1{font-size:26px}}@media(max-width:450px){.fields,.cards{grid-template-columns:1fr}.topbar{align-items:start}.role{font-size:11px}.heading{align-items:start}.badge{font-size:10px}.result-bar{flex-direction:column;gap:4px}.filters{padding:17px}.content{padding:22px 15px}.card p{font-size:21px}}
  </style></head><body><a class="skip" href="#principal">Saltar al contenido</a><div class="layout"><aside class="sidebar"><div class="brand">${e(p.marca || p.titulo)}<small>${automotriz ? 'Administración del taller' : 'Panel de gestión'}</small></div><nav aria-label="Navegación principal">${p.pantallas.map((s: any, i: number) => `<button type="button" data-panel="pantalla-${i}" aria-current="${i ? 'false' : 'page'}">${e(s.titulo)}</button>`).join('')}</nav></aside><div class="app"><header class="topbar"><div><strong id="seccion-actual">${e(p.pantallas[0].titulo)}</strong><small>${e(p.resumen)}</small></div><span class="role">${automotriz ? 'Mecánico' : 'Operador'} · Vista previa</span></header><main class="content" id="principal">${p.pantallas.map(screen).join('')}<details class="auditoria"><summary>Alcance y origen de las mejoras</summary><p>Los cambios de esta vista previa requieren validación posterior.</p><ul>${p.mejoras_aplicadas.map((m: any) => `<li><strong>${e(m.codigo)}:</strong> ${e(m.cambio)}</li>`).join('')}</ul>${p.mejoras_pendientes?.length ? `<h2>Mejoras pendientes de implementar</h2><ul>${p.mejoras_pendientes.map((m: any) => `<li><strong>${e(m.codigo)}:</strong> ${e(m.cambio)}</li>`).join('')}</ul>` : ''}</details><footer>Prototipo navegable con datos de ejemplo. Las acciones permanecen en esta vista previa.</footer></main></div></div><script type="application/json" id="datos-propuesta">${json}</script><script>${SCRIPT_INTERFAZ}</script></body></html>`
}
