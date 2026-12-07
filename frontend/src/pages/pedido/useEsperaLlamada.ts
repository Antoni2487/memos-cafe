import { useEffect, useState } from "react";

// Para no llamar diez veces seguidas: después de llamar hay que esperar un
// poco antes de volver a hacerlo (el mesero ya está en camino).
const ESPERA_MS = 60_000;
const claveLlamada = (mesa: number | null) => `llamada_mesero_${mesa ?? "x"}`;

function ultimaLlamada(mesa: number | null): number {
  try {
    return Number(sessionStorage.getItem(claveLlamada(mesa)) ?? 0);
  } catch {
    return 0;
  }
}

/** Segundos que faltan para poder volver a llamar (0 = ya se puede). */
export function useEsperaLlamada(mesa: number | null) {
  const [ultima, setUltima] = useState(() => ultimaLlamada(mesa));
  const [ahora, setAhora] = useState(() => Date.now());
  const restante = Math.max(0, Math.ceil((ultima + ESPERA_MS - ahora) / 1000));
  useEffect(() => {
    if (restante <= 0) return;
    const iv = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(iv);
  }, [restante]);
  const registrar = () => {
    const t = Date.now();
    try {
      sessionStorage.setItem(claveLlamada(mesa), String(t));
    } catch {
      /* navegación privada */
    }
    setUltima(t);
    setAhora(t);
  };
  return { restante, registrar };
}
