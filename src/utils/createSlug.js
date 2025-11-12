/**
 * Converte uma string em um "slug" amigável para URLs.
 * Ex: "Vapes Descartáveis" -> "vapes-descartaveis"
 * @param {string} text
 * @returns {string}
 */

export function createSlug(text) {
  return text
    .toLocaleLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
