const {test}=require('node:test')
const assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const {construirPrototipoLocal,validarPrototipo,renderPrototipo}=require('../dist/evaluacion/prototipo')
const {esquemaRemoto}=require('../dist/evaluacion/ia')
const rows=[{codigo:'N06',mejora:'Etiquetas visibles'},{codigo:'N08',mejora:'Contador contextual'},{codigo:'N10',mejora:'Ayuda en el estado vacio'}]
test('la plantilla automotriz genera las pantallas del taller y separa las recomendaciones',()=>{
 const value=validarPrototipo(construirPrototipoLocal({interfaz:'IA AutoSolución - Autotrónica Diego Acosta',contexto:'T-01 completada en 36 s; informacion del estudio'},rows),rows.map(r=>r.codigo))
 assert.deepEqual(value.pantallas.map(p=>p.tipo),['listado','seguimiento','detalle'])
 assert.equal(value.pantallas[2].campos[0].etiqueta,'Orden de servicio')
 assert.ok(value.pantallas[0].filas.length>0)
 const html=renderPrototipo(value)
 const operational=html.slice(0,html.indexOf('<details class="auditoria">'))
 assert.ok(!operational.includes('Etiquetas visibles'))
 assert.ok(!html.includes('T-01 completada en 36 s'))
 assert.ok(!html.includes('matriz-verificacion'))
 assert.ok(html.includes('Limpiar filtros'))
 assert.ok(html.includes('No disponible'))
})
test('ayuda vacia es valida; la especificacion anterior mantiene compatibilidad y el texto se escapa',()=>{
 const value=construirPrototipoLocal({interfaz:'Reservas de salas'},rows)
 delete value.marca
 value.pantallas.forEach(p=>delete p.tipo)
 value.pantallas[0].descripcion='</script><script>globalThis.injected=true</script>'
 const html=renderPrototipo(validarPrototipo(value,rows.map(r=>r.codigo)))
 assert.ok(html.includes('&lt;/script&gt;'))
 assert.ok(!html.includes('<script>globalThis.injected'))
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1]
 assert.ok(html.includes('sha256-'+createHash('sha256').update(script).digest('base64')))
 new Function(script)
})
test('los limites omitidos por el esquema remoto se transmiten como instrucciones de campo',()=>{
 const local={type:'string',minLength:1,maxLength:100,description:'Titulo del producto'}
 const remote=esquemaRemoto(local)
 assert.equal(local.minLength,1)
 assert.match(remote.description,/al menos 1/)
 assert.match(remote.description,/hasta 100/)
 assert.ok(remote.description.startsWith('Titulo del producto'))
})
