/** Devuelve el nombre recortado, o null si está vacío, es demasiado largo o trae caracteres de control. */
export function customerName(value: unknown) {
  const name = typeof value === "string" ? value.trim() : "";
  return !name || name.length > 100 || /\p{Cc}/u.test(name) ? null : name;
}
