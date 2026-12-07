// Validación mientras se escribe: en vez de "dato inválido" al final, cada
// función dice qué falta en palabras de la persona ("Falta el .com",
// "Faltan 4 números"). Devuelven un estado y un texto:
// - "vacio": no hay nada escrito todavía (no se muestra nada)
// - "incompleto": va bien pero le falta algo; se muestra como ayuda, no como
//   error, mientras escribe
// - "error": hay algo que no puede estar (un espacio, una letra en el teléfono)
// - "ok": listo

export type EstadoCampo = "vacio" | "incompleto" | "error" | "ok";

export interface Revision {
  estado: EstadoCampo;
  mensaje: string;
  /** Sugerencia de corrección con un toque (p. ej. "gmail.com" por "gmial.com"). */
  sugerencia?: string;
}

const DOMINIOS_COMUNES = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com", "live.com", "memos.pe"];

/** Distancia de edición corta, para sugerir el dominio que quiso escribir. */
function distancia(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

export function revisarEmail(valor: string): Revision {
  const v = valor.trim();
  if (!v) return { estado: "vacio", mensaje: "" };
  if (/\s/.test(v)) return { estado: "error", mensaje: "El correo no lleva espacios." };
  const arrobas = (v.match(/@/g) ?? []).length;
  if (arrobas > 1) return { estado: "error", mensaje: "Tiene más de una @. Deja solo una." };
  if (arrobas === 0) return { estado: "incompleto", mensaje: "Falta la @ (ej: nombre@gmail.com)." };
  const [usuario, dominio] = v.split("@");
  if (!usuario) return { estado: "incompleto", mensaje: "Falta tu nombre de usuario antes de la @." };
  if (/[^a-zA-Z0-9._%+-]/.test(usuario)) return { estado: "error", mensaje: "Antes de la @ solo van letras, números, puntos o guiones." };
  if (!dominio) return { estado: "incompleto", mensaje: "Falta el dominio después de la @ (ej: gmail.com)." };
  if (!dominio.includes(".")) return { estado: "incompleto", mensaje: `Falta el .com, .pe u otra terminación después de "${dominio}".` };
  if (/[^a-zA-Z0-9.-]/.test(dominio)) return { estado: "error", mensaje: "Después de la @ solo van letras, números, puntos o guiones." };
  if (dominio.startsWith(".") || dominio.includes("..")) return { estado: "error", mensaje: "Revisa los puntos después de la @." };
  const terminacion = dominio.split(".").pop() ?? "";
  if (terminacion.length < 2) return { estado: "incompleto", mensaje: "Completa la terminación (ej: .com o .pe)." };
  if (!/^[a-zA-Z]+$/.test(terminacion)) return { estado: "error", mensaje: "La terminación solo lleva letras (ej: .com)." };

  const dom = dominio.toLowerCase();
  if (!DOMINIOS_COMUNES.includes(dom)) {
    const cercano = DOMINIOS_COMUNES.find((c) => distancia(dom, c) <= 2);
    if (cercano) return { estado: "ok", mensaje: `¿Quisiste decir ${usuario}@${cercano}?`, sugerencia: `${usuario}@${cercano}` };
  }
  return { estado: "ok", mensaje: "Correo con buen formato." };
}

/** Celular peruano: 9 dígitos y empieza con 9. Acepta que se pegue con +51 o espacios. */
export const DIGITOS_CELULAR = 9;

export function soloDigitosTelefono(valor: string): string {
  let d = valor.replace(/\D/g, "");
  if (d.length > DIGITOS_CELULAR && d.startsWith("51")) d = d.slice(2);
  return d.slice(0, DIGITOS_CELULAR);
}

/** "987654321" → "987 654 321" (más fácil de leer y de dictar). */
export const formatearCelular = (digitos: string) => digitos.replace(/(\d{3})(?=\d)/g, "$1 ");

export function revisarTelefono(valor: string, { obligatorio = false } = {}): Revision {
  if (/[a-zA-Z]/.test(valor)) return { estado: "error", mensaje: "El teléfono solo lleva números." };
  const d = valor.replace(/\D/g, "");
  if (!d) return obligatorio ? { estado: "vacio", mensaje: "" } : { estado: "vacio", mensaje: "" };
  if (!d.startsWith("9")) return { estado: "error", mensaje: "Un celular en Perú empieza con 9." };
  const faltan = DIGITOS_CELULAR - d.length;
  if (faltan > 0) return { estado: "incompleto", mensaje: faltan === 1 ? "Falta 1 número." : `Faltan ${faltan} números.` };
  return { estado: "ok", mensaje: "Número completo." };
}

export interface Regla {
  id: string;
  texto: string;
  cumple: boolean;
}

/** Reglas de una contraseña nueva: se muestran desde antes de escribir y se van marcando. */
export function reglasPassword(valor: string): Regla[] {
  return [
    { id: "largo", texto: "Al menos 8 caracteres", cumple: valor.length >= 8 },
    { id: "letra", texto: "Una letra", cumple: /[a-zA-ZÀ-ÿñÑ]/.test(valor) },
    { id: "numero", texto: "Un número", cumple: /\d/.test(valor) },
    { id: "espacios", texto: "Sin espacios al inicio ni al final", cumple: valor.length > 0 && valor.trim() === valor },
  ];
}

/** Para el login solo importa que tenga el largo mínimo (la contraseña ya existe). */
export function revisarPasswordLogin(valor: string): Revision {
  if (!valor) return { estado: "vacio", mensaje: "" };
  const faltan = 8 - valor.length;
  if (faltan > 0) return { estado: "incompleto", mensaje: faltan === 1 ? "Falta 1 carácter (mínimo 8)." : `Faltan ${faltan} caracteres (mínimo 8).` };
  return { estado: "ok", mensaje: "" };
}

/** "correo válido y contraseña" — lo que falta para poder continuar. */
export function loQueFalta(pendientes: string[]): string {
  if (pendientes.length === 0) return "";
  if (pendientes.length === 1) return `Falta: ${pendientes[0]}`;
  return `Falta: ${pendientes.slice(0, -1).join(", ")} y ${pendientes[pendientes.length - 1]}`;
}
