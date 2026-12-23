import { useEffect } from "react";
import { ChefHat } from "lucide-react";
import type { PedidoMesa } from "./usePedidoMesa";
import { estimarRonda, horaCorta } from "./horaEstimada";
import { movimientoReducido } from "../../utils/movimiento";

const MS_PANTALLA = 2600;

/**
 * Confirmación al enviar: un check que se dibuja, el pedido "viaja" a la
 * cocina y la hora aproximada en la que se sirve. Luego pasa sola a
 * "Mi pedido" (o con un toque).
 */
export default function EnviadoACocina({ pedido, onFin }: { pedido: PedidoMesa; onFin: () => void }) {
  useEffect(() => {
    const t = setTimeout(onFin, movimientoReducido() ? 1800 : MS_PANTALLA);
    return () => clearTimeout(t);
  }, [onFin]);

  const orden = pedido.orden;
  const ultima = orden?.comandas[orden.comandas.length - 1];
  const est = ultima ? estimarRonda(ultima, orden!.detalles.filter((d) => d.ronda === ultima.numero), pedido.enCocina) : null;

  return (
    <button
      type="button"
      onClick={onFin}
      className="enviado-fondo fixed inset-0 z-[60] flex flex-col items-center justify-center bg-salvia px-8 text-center text-marfil"
      aria-label="Ver mi pedido"
    >
      <span role="status" className="flex flex-col items-center">
        <svg viewBox="0 0 80 80" className="size-24" aria-hidden>
          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="4" />
          <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className="enviado-circulo" />
          <path d="M25 41l10 10 20-22" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="enviado-check" />
        </svg>
        <span className="enviado-texto mt-6 font-display text-[30px] font-semibold leading-tight">¡Tu pedido está en cocina!</span>
        <span className="enviado-texto mt-2 flex items-center gap-2 text-[15px] text-marfil/85 [animation-delay:120ms]">
          <ChefHat className="size-4.5" aria-hidden /> Ya lo están preparando para la Mesa {pedido.mesaNumero}
        </span>
        {est && (
          <span className="enviado-texto mt-7 rounded-2xl bg-marfil/12 px-5 py-3 [animation-delay:240ms]">
            <span className="block text-[13px] text-marfil/75">Te lo servimos aprox. a las</span>
            <span className="block font-display text-[32px] font-semibold leading-none tabular-nums">{horaCorta(est.hora)}</span>
          </span>
        )}
      </span>
      <span className="absolute bottom-10 text-[13px] text-marfil/70" style={{ marginBottom: "env(safe-area-inset-bottom)" }}>
        Toca para ver cómo va
      </span>
    </button>
  );
}
