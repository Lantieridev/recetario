export const parseCantidad = (input) => {
  const textoOriginal = String(input ?? '').trim();
  const match = textoOriginal.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match) {
    return { valor: null, unidad: null, textoOriginal };
  }
  const valor = Number(match[1].replace(',', '.'));
  const unidad = match[2].trim() || null;
  return {
    valor: Number.isFinite(valor) ? valor : null,
    unidad,
    textoOriginal
  };
};
