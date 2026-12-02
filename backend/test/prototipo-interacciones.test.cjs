const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {construirPrototipoLocal,renderPrototipo}=require('../dist/evaluacion/prototipo')

// Adaptador DOM minimo para ejecutar el controlador descargado sin navegador ni servicios.
class Element {
 constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.dataset={};this.listeners={};this.attributes={};this.textContent='';this.hidden=false;this.disabled=false;this._value=''}
 append(child){this.children.push(child)}
 replaceChildren(){this.children=[]}
 addEventListener(name,handler){(this.listeners[name]??=[]).push(handler)}
 fire(name){for(const handler of this.listeners[name]||[])handler({preventDefault(){}})}
 setAttribute(name,value){this.attributes[name]=value}
 focus(){this.focused=true}
 get value(){return this.tagName==='SELECT'?this.options[this.selectedIndex].value:this._value}
 set value(value){if(this.tagName==='SELECT')this.selectedIndex=Math.max(0,this.options.findIndex(o=>o.value===value));else this._value=value}
 querySelector(selector){return this.singles?.[selector]||null}
 querySelectorAll(selector){return this.multiples?.[selector]||[]}
}
function fixture(){
 const data=construirPrototipoLocal({interfaz:'AutoSolución - Autotrónica'},[{codigo:'N06',mejora:'Etiquetas visibles'}])
 const html=renderPrototipo(data)
 const downloadData=JSON.parse(html.match(/id="datos-propuesta">([\s\S]*?)<\/script>/)[1])
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1]
 const nodes={},sections=[],nav=[]
 for(const [index,s] of downloadData.pantallas.entries()){
  const section=new Element(),form=new Element('form'),body=new Element('tbody'),status=new Element(),counter=new Element(),clear=new Element('button'),submit=new Element('button'),heading=new Element('h1'),evidence=new Element()
  section.id='pantalla-'+index
  const controls=s.campos.map(f=>{const control=new Element(f.tipo==='select'?'select':'input');control.required=f.requerido;if(f.tipo==='select'){control.options=[{value:'',text:'Selecciona una opción'},...f.opciones.map((text,i)=>({value:f.valores?.[i]||String(i+1),text}))];control.selectedIndex=0}return control})
  const cards=s.tarjetas.map(c=>Object.assign(new Element('p'),{textContent:c.texto}))
  const tabs=['diagnostico','evidencias'].map(name=>{const t=new Element('button');t.dataset.detailTab=name;return t})
  const panels=['diagnostico','evidencias'].map(name=>{const panel=new Element();panel.dataset.detailPanel=name;return panel})
  form.reportValidity=()=>controls.every(c=>!c.required||c.value)
  form.singles={'[type="submit"]':submit}
  section.dataset.kind=s.tipo
  section.dataset.domain='taller'
  section.singles={'form':form,'tbody':body,'[role="status"]':status,'[data-count]':counter,'[data-clear]':clear,'select':controls.find(c=>c.tagName==='SELECT'),'[data-evidence]':evidence,'h1':heading}
  section.multiples={'[data-field]':controls,'th':s.columnas.map(()=>new Element('th')),'[data-card-value]':cards,'[data-detail-tab]':tabs,'[data-detail-panel]':panels}
  Object.assign(section,{form,body,status,counter,clear,submit,controls,cards,tabs,panels})
  nodes[s.id]=section;nodes[section.id]=section;sections.push(section)
  const button=new Element('button');button.dataset.panel=section.id;button.textContent=s.titulo;nav.push(button)
 }
 nodes['datos-propuesta']={textContent:JSON.stringify(downloadData)};nodes['seccion-actual']=new Element()
 const document={getElementById:id=>nodes[id],querySelectorAll:selector=>selector==='[data-panel]'?nav:selector==='[data-screen]'?sections:[],createElement:tag=>new Element(tag)}
 vm.runInNewContext(script,{document})
 return {nodes,nav}
}
test('el HTML descargado filtra, cuenta coincidencias y recupera el total al limpiar',()=>{
 const {nodes}=fixture(),s=nodes.clientes
 assert.equal(s.counter.textContent,'Resultados: 3 de 3')
 s.controls[0].value='no-existe';s.controls[0].fire('input')
 assert.equal(s.counter.textContent,'Resultados: 0 de 3')
 assert.match(s.body.children[0].children[0].textContent,/No hay coincidencias/)
 assert.equal(s.cards[0].textContent,'3')
 s.clear.fire('click')
 assert.equal(s.controls[0].value,'')
 assert.equal(s.body.children.length,3)
 assert.equal(s.counter.textContent,'Resultados: 3 de 3')
})
test('los filtros del seguimiento se combinan y limpiar recupera todas las ordenes',()=>{
 const {nodes}=fixture(),s=nodes.seguimiento
 s.controls[1].value='2';s.controls[1].fire('change')
 assert.equal(s.counter.textContent,'Resultados: 1 de 2')
 assert.equal(s.body.children[0].children[0].textContent,'OT-001')
 s.controls[0].value='sin coincidencias';s.form.fire('submit')
 assert.equal(s.counter.textContent,'Resultados: 0 de 2')
 s.clear.fire('click')
 assert.equal(s.counter.textContent,'Resultados: 2 de 2')
})
test('diagnostico exige seleccion, cambia los datos por orden y conserva las pestanas navegables',()=>{
 const {nodes,nav}=fixture(),s=nodes.diagnostico
 assert.equal(s.submit.disabled,true)
 assert.equal(s.cards[1].textContent,'No disponible')
 s.controls[0].value='OT-002';s.controls[0].fire('change')
 assert.equal(s.submit.disabled,false)
 assert.equal(s.cards[0].textContent,'OT-002')
 assert.equal(s.cards[1].textContent,'$30,00')
 s.tabs[1].fire('click')
 assert.equal(s.panels[0].hidden,true)
 assert.equal(s.panels[1].hidden,false)
 s.controls[0].value='';s.controls[0].fire('change')
 assert.equal(s.submit.disabled,true)
 assert.equal(s.cards[1].textContent,'No disponible')
 nav[2].fire('click')
 assert.equal(nodes.clientes.hidden,true)
 assert.equal(s.hidden,false)
 assert.equal(nav[2].attributes['aria-current'],'page')
})
