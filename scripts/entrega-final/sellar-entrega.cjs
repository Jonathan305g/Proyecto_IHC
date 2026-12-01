// Sella únicamente artefactos ya comprobados; no publica ni modifica servicios.
const assert = require('node:assert/strict')
const { createHash } = require('node:crypto')
const { execFileSync } = require('node:child_process')
const { fs, path, root, technical, warning, json } = require('./common.cjs')
async function main() {
 const branch=execFileSync('git',['branch','--show-current'],{cwd:root,encoding:'utf8'}).trim()
 assert.equal(branch,'test/ihc-evaluacion-final-autosolucion')
 const checks=JSON.parse(await fs.readFile(path.join(technical,'verificacion-entregables.json'),'utf8'))
 const regression=JSON.parse(await fs.readFile(path.join(technical,'pruebas-software.json'),'utf8'))
 assert.equal(checks.resultado,'aprobado');assert.equal(regression.resultado,'aprobado')
 assert.equal(checks.comprobaciones.length,13);assert.equal(checks.pdfs.length,11)
 const walk=async dir=>{const list=[];for(const entry of await fs.readdir(dir,{withFileTypes:true})){const f=path.join(dir,entry.name);if(entry.isDirectory())list.push(...await walk(f));else list.push(f)}return list}
 const output=path.join(root,'docs/entrega-final/MANIFIESTO.json')
 const files=[path.join(root,'README.md'),path.join(root,'frontend/src/domain/indicadores.js'),...await walk(path.join(root,'scripts/entrega-final')),...await walk(path.join(root,'docs/entrega-final'))].filter(f=>f!==output).sort()
 const signatures=[],secrets=[/AIza[0-9A-Za-z_-]{35}/,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,/(?:ghp_|github_pat_)[A-Za-z0-9_]{20,}/,/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/]
 let textCount=0
 for(const file of files){let bytes=await fs.readFile(file);const relative=path.relative(root,file).replace(/\\/g,'/'),isText=/\.(?:md|json|csv|html|cjs|mjs|js)$/.test(file)
  if(isText){const text=bytes.toString('utf8');assert.ok(!text.includes('\ufffd'),'Codificación dañada: '+relative);for(const pattern of secrets)assert.ok(!pattern.test(text),'Posible secreto: '+relative);if(file.endsWith('.json'))JSON.parse(text);bytes=Buffer.from(text.replace(/\r\n/g,'\n'),'utf8');textCount++}
  signatures.push({archivo:relative,normalizacion:isText?'UTF-8 con saltos LF; independiente de autocrlf':'bytes originales',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),origen:relative.includes('/escenario-simulado/')?'sintético identificado':relative.includes('informe-complementario')?'informe mixto con orígenes identificados':'código, documentación o evidencia técnica; consultar alcance individual'})
 }
 await json(output,{fecha:new Date().toISOString(),aviso:warning,rama:branch,base_git:checks.base_git,node:process.version,verificacion:checks.resultado,regresion:regression.conteos,pdfs_abiertos:checks.pdfs.length,archivos_texto_revisados:textCount,revision_privacidad:'Patrones de secretos y codificación comprobados; capturas públicas o locales ficticias revisadas visualmente. No se incluyen sesiones de autenticación, BD ni logs temporales.',limites:'Gemini real no ejecutado; sin participantes reales; PDFs institucionales originales ausentes; incidencias del motor Chromium completo y resultados axe incompletos descritos en el registro.',archivos:signatures})
 console.log(JSON.stringify({rama:branch,archivos:signatures.length,textos:textCount,pdfs:checks.pdfs.length},null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
