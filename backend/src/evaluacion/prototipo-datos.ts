// Los selectores de detalle se enlazan con la clave de la primera columna,
// nunca con la posición de una opción. También reconoce versiones antiguas.
export function clavesDetalle(pantalla: any): string[] | null {
  const selects = pantalla.campos.filter((f: any) => f.tipo === 'select')
  if (selects.length !== 1 || !pantalla.columnas.length) return null
  const campo = selects[0], claves = pantalla.filas.map((r: string[]) => r[0])
  if (new Set(claves).size !== claves.length) return null
  const values = campo.valores?.length ? campo.valores : campo.opciones.map((opcion: string) => {
    const matches = claves.filter((id: string) => opcion === id ||
      [' · ', ' — ', ' - ', ': '].some(separador => opcion.startsWith(id + separador)))
    return matches.length === 1 ? matches[0] : null
  })
  if (values.length !== campo.opciones.length || new Set(values).size !== values.length ||
    values.some((id: string) => !claves.includes(id)) || values.length !== claves.length) return null
  return values
}
