import type { ComandaQR, DetalleQR } from "../../types";

// Estimación simple y honesta de a qué hora se sirve una ronda:
// una base de preparación, un poco más por cada producto y un poco más por
// cada comanda que la cocina tiene delante. Se muestra siempre como
// "aprox." y nunca baja de lo que ya pasó.
const BASE_MIN = 7;
const POR_PRODUCTO_MIN = 1.5;
const POR_COMANDA_EN_COLA_MIN = 2;
const TOPE_MIN = 40;

export interface Estimacion {
  /** Hora aproximada en que llega a la mesa. */
  hora: Date;
  /** Minutos que faltan (0 si ya debería estar). */
  faltan: number;
  /** 0 a 1: cuánto del tiempo estimado ya pasó (para la barra). */
  avance: number;
}

export function estimarRonda(
  comanda: ComandaQR,
  detalles: DetalleQR[],
  comandasEnCocina: number,
  ahora = Date.now()
): Estimacion | null {
  if (!comanda.creada_en || comanda.estado === "entregada") return null;
  const creada = new Date(comanda.creada_en).getTime();
  const productos = detalles.reduce((s, d) => s + d.cantidad, 0);
  // Las comandas en cola incluyen esta misma: se descuenta.
  const cola = Math.max(0, comandasEnCocina - 1);
  let minutos = Math.min(TOPE_MIN, BASE_MIN + productos * POR_PRODUCTO_MIN + cola * POR_COMANDA_EN_COLA_MIN);
  if (comanda.estado === "lista") minutos = Math.max(0, (ahora - creada) / 60000 + 1);
  let fin = creada + minutos * 60000;
  // Si ya se pasó la hora y sigue preparándose, se corre unos minutos: mejor
  // prometer un poco más que mostrar una hora vencida.
  if (fin < ahora && comanda.estado !== "lista") fin = ahora + 3 * 60000;
  const total = fin - creada;
  return {
    hora: new Date(fin),
    faltan: Math.max(0, Math.ceil((fin - ahora) / 60000)),
    avance: total > 0 ? Math.min(1, Math.max(0, (ahora - creada) / total)) : 1,
  };
}

export const horaCorta = (d: Date) => d.toLocaleTimeString("es-PE", { hour: "numeric", minute: "2-digit" });
