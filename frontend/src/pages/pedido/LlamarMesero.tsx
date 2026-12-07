import { useState } from "react";
import { Bell, BellRing, Check, CupSoda, HelpCircle, Utensils, Hand } from "lucide-react";
import Hoja from "./Hoja";
import type { PedidoMesa } from "./usePedidoMesa";

const MOTIVOS = [
  { value: "atencion", label: "Que se acerque", icono: Hand },
  { value: "cubiertos", label: "Cubiertos o servilletas", icono: Utensils },
  { value: "agua", label: "Agua", icono: CupSoda },
  { value: "consulta", label: "Tengo una consulta", icono: HelpCircle },
];

/** Botón de la campanita (cabecera de la carta). Muestra si ya se llamó. */
export function BotonCampana({ restante, onClick, oscuro = false }: { restante: number; onClick: () => void; oscuro?: boolean }) {
  const llamado = restante > 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={llamado ? "Tu mesero ya viene" : "Llamar al mesero"}
      className={`relative flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold shadow-suave transition-[background-color,transform] active:scale-95 ${
        llamado ? "bg-salvia text-marfil" : oscuro ? "bg-marfil/90 text-espresso backdrop-blur" : "bg-marfil text-espresso ring-1 ring-linea"
      }`}
    >
      {llamado ? <BellRing className="campana-vaiven size-4.5" /> : <Bell className="size-4.5" />}
      <span>{llamado ? "Ya viene" : "Mesero"}</span>
      {!llamado && <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-champan ring-2 ring-marfil campana-punto" aria-hidden />}
    </button>
  );
}

export default function LlamarMesero({
  pedido, restante, onLlamado, onCerrar,
}: {
  pedido: PedidoMesa;
  restante: number;
  onLlamado: () => void;
  onCerrar: () => void;
}) {
  const [motivo, setMotivo] = useState("atencion");
  const [estado, setEstado] = useState<"elegir" | "enviando" | "listo">(restante > 0 ? "listo" : "elegir");

  const llamar = async () => {
    setEstado("enviando");
    const ok = await pedido.llamarMesero(motivo);
    if (ok) {
      navigator.vibrate?.([30, 60, 30]);
      onLlamado();
      setEstado("listo");
    } else {
      setEstado("elegir");
    }
  };

  return (
    <Hoja etiqueta="Llamar al mesero" onCerrar={onCerrar}>
      {estado === "listo" ? (
        <div className="flex flex-col items-center py-4 text-center" role="status">
          <span className="relative grid size-20 place-items-center">
            <span className="absolute inset-0 rounded-full bg-salvia/20 onda-campana" aria-hidden />
            <span className="absolute inset-2 rounded-full bg-salvia/25 onda-campana [animation-delay:400ms]" aria-hidden />
            <span className="relative grid size-16 place-items-center rounded-full bg-salvia text-marfil">
              <BellRing className="campana-vaiven size-7" />
            </span>
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-espresso">Tu mesero ya viene</h2>
          <p className="mt-1.5 max-w-xs text-[15px] text-suave">
            Le llegó el aviso de la Mesa {pedido.mesaNumero}. Quédate tranquilo, en un momento se acerca.
          </p>
          {restante > 0 && (
            <p className="mt-4 text-[13px] text-tenue tabular-nums">
              Podrás volver a llamarlo en {Math.floor(restante / 60)}:{String(restante % 60).padStart(2, "0")}
            </p>
          )}
          <button
            type="button"
            onClick={onCerrar}
            className="mt-6 h-12 w-full rounded-2xl bg-espresso text-[15px] font-semibold text-marfil active:opacity-90"
            style={{ marginBottom: "env(safe-area-inset-bottom)" }}
          >
            Listo
          </button>
        </div>
      ) : (
        <>
          <h2 className="pr-10 font-display text-2xl font-semibold text-espresso">¿Llamamos a tu mesero?</h2>
          <p className="mt-1 text-sm text-suave">Le avisamos al toque, sin que tengas que buscarlo.</p>
          <div className="mt-5 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="¿Para qué lo necesitas?">
            {MOTIVOS.map(({ value, label, icono: Icono }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={motivo === value}
                onClick={() => setMotivo(value)}
                className={`flex min-h-16 items-center gap-3 rounded-2xl border px-3.5 py-2 text-left text-[14px] font-medium leading-snug transition-[background-color,border-color,transform] active:scale-[0.97] ${
                  motivo === value ? "border-salvia bg-salvia-clara text-salvia-osc" : "border-linea bg-beige text-espresso"
                }`}
              >
                <Icono className="size-5 shrink-0" strokeWidth={1.7} />
                {label}
                {motivo === value && <Check className="check-aparece ml-auto size-4 shrink-0" strokeWidth={2.6} />}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={llamar}
            disabled={estado === "enviando"}
            className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-2xl bg-salvia text-[15px] font-semibold text-marfil transition-colors active:bg-salvia-osc disabled:opacity-60"
            style={{ marginBottom: "env(safe-area-inset-bottom)" }}
          >
            <Bell className={`size-4.5 ${estado === "enviando" ? "campana-vaiven" : ""}`} />
            {estado === "enviando" ? "Llamando…" : "Llamar al mesero"}
          </button>
        </>
      )}
    </Hoja>
  );
}
