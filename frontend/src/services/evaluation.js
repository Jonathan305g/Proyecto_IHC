import { request, apiUrl } from './apiClient.js'
import { authHeaders } from './auth.js'
const path = (p, s = '') =>
  `/api/planes/${encodeURIComponent(p)}/evaluaciones${s ? '/' + encodeURIComponent(s) : ''}`
const json = (method, body) => ({ method, body: JSON.stringify(body) })
export const evaluation = {
  catalogo: () => request('/api/metodos-evaluacion'),
  listar: (p) => request(path(p)),
  crear: (p, b) => request(path(p), json('POST', b)),
  detalle: (p, s) => request(path(p, s)),
  editar: (p, s, b) => request(path(p, s), json('PUT', b)),
  fila: (p, s, f, b) => request(`${path(p, s)}/filas/${f}`, json('PUT', b)),
  personalizado: (p, s, b) => request(`${path(p, s)}/criterios`, json('POST', b)),
  historia: (p, s, f, b) => request(`${path(p, s)}/filas/${f}/historia`, json('POST', b)),
  analizar: (p, s, b) => request(`${path(p, s)}/analizar`, json('POST', b)),
  generar: (p, s, b) => request(`${path(p, s)}/prototipos`, json('POST', b)),
  generarLocal: (p, s, b) => request(`${path(p, s)}/prototipos/local`, json('POST', b)),
  prototipo: (p, s, x) => request(`${path(p, s)}/prototipos/${x}`),
  captura: (p, s, c) => request(`${path(p, s)}/capturas/${c}`),
  borrarCaptura: (p, s, c, b) => request(`${path(p, s)}/capturas/${c}`, json('DELETE', b)),
  cuestionarios: (p) => request(`/api/planes/${p}/cuestionarios`),
  guardarCuestionario: (p, s, b) => request(`/api/planes/${p}/cuestionarios/${s}`, json('PUT', b)),
  async subir(p, s, { version, titulo, archivo }) {
    const body = new FormData()
    body.append('version', String(version))
    body.append('titulo', titulo)
    body.append('archivo', archivo)
    const r = await fetch(apiUrl(`${path(p, s)}/capturas`), {
      method: 'POST',
      headers: await authHeaders(),
      body,
    })
    if (!r.ok)
      throw new Error(
        (await r.json().catch(() => null))?.message || 'No se pudo guardar la captura.'
      )
    return r.json()
  },
  async descargar(p, s, tipo, prototipo) {
    const url = prototipo
      ? `${path(p, s)}/prototipos/${prototipo}/${tipo}`
      : `${path(p, s)}/exportar/${tipo}`
    const r = await fetch(apiUrl(url), { headers: await authHeaders() })
    if (!r.ok)
      throw new Error(
        (await r.json().catch(() => null))?.message || 'No se pudo preparar la descarga.'
      )
    const blob = await r.blob(),
      obj = URL.createObjectURL(blob),
      a = document.createElement('a')
    a.href = obj
    a.download = `${prototipo ? 'propuesta' : 'evaluacion'}-${s}.${tipo === 'markdown' ? 'md' : tipo}`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(obj), 1000)
  },
}
export async function optimizarCaptura(file) {
  if (!file || !['image/png', 'image/jpeg'].includes(file.type) || file.size > 10 * 1024 * 1024)
    throw new Error(
      'Selecciona una imagen PNG o JPG de hasta 10 MiB. Se optimizará antes de guardarla.'
    )
  const image = await createImageBitmap(file)
  try {
    if (image.width > 12000 || image.height > 12000)
      throw new Error('Recorta la imagen a la pantalla que deseas evaluar.')
    const ratio = Math.min(1, 1800 / image.width, 1800 / image.height),
      canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.width * ratio))
    canvas.height = Math.max(1, Math.round(image.height * ratio))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    if (!blob || blob.size > 1048576)
      throw new Error('La captura optimizada supera 1 MiB. Recorta el área que deseas revisar.')
    return new File([blob], 'captura.jpg', { type: 'image/jpeg' })
  } finally {
    image.close()
  }
}
