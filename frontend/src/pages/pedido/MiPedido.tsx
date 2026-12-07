import { useEffect, useState } from "react";
import {
  AlertCircle, Bell, BellRing, Check, Plus, ChefHat, CreditCard, Flower2, HandPlatter, Receipt, ShoppingBag, Trash2, Wallet,
} from "lucide-react";
import Hoja from "./Hoja";
import { Contador } from "./FichaProducto";
import { soles, type PedidoMesa } from "./usePedidoMesa";
import type { ComandaQR, DetalleQR, EstadoComanda, PedidoPorConfirmarQR } from "../../types";
import { estimarRonda, horaCorta } from "./horaEstimada";

const METODOS = [
  { value: "efectivo", label: "Efectivo", icono: Wallet },
  { value: "tarjeta", label: "Tarjeta", icono: CreditCard },
  { value: "yape", label: "Yape", icono: Receipt },
  { value: "plin", label: "Plin", icono: Receipt },
];

const PASOS: { estado: EstadoComanda; label: string; detalle: string; icono: typeof Check }[] = [
  { estado: "pendiente", label: "Recibido", detalle: "Llegó directo a cocina", icono: Check },
  { estado: "en_preparacion", label: "En preparación", detalle: "Cocina lo está preparando", icono: ChefHat },
  { estado: "lista", label: "Listo", detalle: "Te avisamos aquí", icono: BellRing },
  { estado: "entregada", label: "Servido", detalle: "¡Buen provecho!", icono: HandPlatter },
];

// Algo para leer mientras esperas (se van turnando).
const MIENTRAS_ESPERAS = [
  "Nuestro café viene de Villa Rica, en la selva central del Perú, a más de 1 500 m de altura.",
  "Un buen espresso se extrae en unos 25 segundos. Ni uno más, ni uno menos.",
  "El capuchino se llama así por el color del hábito de los frailes capuchinos.",
  "¿Celebrando algo? Una copa de champagne combina sorprendentemente bien con postres cítricos.",
  "El cheesecake de maracuyá es el postre favorito de la casa. Pregúntale a tu mesero por qué.",
  "Perú es uno de los mayores productores de café orgánico del mundo.",
];

const hora = (iso: string) => new Date(iso).toLocaleTimeString("es-PE", { hour: "numeric", minute: "2-digit" });

export default function MiPedido({
  pedido, onEnviar, onVerCarta, onLlamar, esperaLlamada,
}: { pedido: PedidoMesa; onEnviar: () => void; onVerCarta: () => void; onLlamar: () => void; esperaLlamada: number }) {
  const { carrito, orden, porConfirmar, visitaTerminada } = pedido;
  const hayAlgo = carrito.length > 0 || orden || porConfirmar;

  return (
    <div className="flex flex-col gap-5 px-5 pb-8" style={{ paddingTop: "max(20px, env(safe-area-inset-top))" }}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[30px] font-semibold leading-tight text-espresso">Mi pedido</h1>
          {pedido.mesaNumero !== null && (
            <p className="text-sm text-suave">Mesa {pedido.mesaNumero}{orden ? ` · pedido #${orden.id}` : ""}</p>
          )}
        </div>
      </div>

      {pedido.error && (
        <p role="alert" className="flex items-start gap-2 rounded-2xl bg-peligro-fondo px-4 py-3 text-sm text-peligro">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span className="flex-1">{pedido.error}</span>
        </p>
      )}

      {visitaTerminada && !orden && carrito.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-3xl bg-salvia-clara px-6 py-8 text-center">
          <Flower2 className="size-8 text-salvia-osc" strokeWidth={1.5} />
          <p className="font-display text-xl font-semibold text-espresso">¡Gracias por tu visita!</p>
          <p className="text-sm text-suave">Esperamos que lo hayas disfrutado. Vuelve pronto.</p>
        </div>
      )}

      {carrito.length > 0 && <PorEnviar pedido={pedido} onEnviar={onEnviar} />}

      {porConfirmar && !orden && <EstadoPrimerPedido pedido={porConfirmar} />}

      {orden && orden.detalles.length > 0 && <Rondas pedido={pedido} />}

      {(orden || carrito.length > 0) && (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onVerCarta}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-linea-fuerte bg-marfil text-[15px] font-semibold text-espresso transition-transform active:scale-[0.97]"
          >
            <Plus className="size-4.5" /> Pedir algo más
          </button>
          <button
            type="button"
            onClick={onLlamar}
            className={`flex h-12 items-center justify-center gap-2 rounded-2xl border text-[15px] font-semibold transition-transform active:scale-[0.97] ${
              esperaLlamada > 0 ? "border-salvia bg-salvia-clara text-salvia-osc" : "border-linea-fuerte bg-marfil text-espresso"
            }`}
          >
            {esperaLlamada > 0 ? <BellRing className="campana-vaiven size-4.5" /> : <Bell className="size-4.5" />}
            {esperaLlamada > 0 ? "Ya viene" : "Llamar al mesero"}
          </button>
        </div>
      )}

      {!hayAlgo && !visitaTerminada && (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-arena text-suave">
            <ShoppingBag className="size-7" strokeWidth={1.5} />
          </span>
          <p className="font-display text-xl font-semibold text-espresso">Todavía no pediste nada</p>
          <p className="max-w-xs text-sm text-suave">Elige en la carta lo que se te antoje y envíalo desde aquí.</p>
          <button type="button" onClick={onVerCarta} className="mt-2 h-12 rounded-2xl bg-salvia px-6 font-semibold text-marfil">
            Ver la carta
          </button>
        </div>
      )}
    </div>
  );
}

function PorEnviar({ pedido, onEnviar }: { pedido: PedidoMesa; onEnviar: () => void }) {
  const { carrito, totalCarrito, cambiarCantidad, quitar, enviando, orden, porConfirmar } = pedido;
  const esperando = porConfirmar?.estado === "pendiente";

  return (
    <section aria-labelledby="por-enviar" className="rounded-3xl border border-linea bg-marfil p-4 shadow-suave">
      <h2 id="por-enviar" className="mb-1 text-[15px] font-semibold text-espresso">
        {orden || esperando ? "Para agregar a tu pedido" : "Tu pedido"}
      </h2>
      <ul className="divide-y divide-linea">
        {carrito.map((i) => (
          <li key={i.key} className="flex items-center gap-3 py-3">
            {i.imagen ? (
              <img src={i.imagen} alt="" className="size-14 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-salvia-clara font-display text-xl text-salvia/60">
                {i.nombre.charAt(0)}
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-espresso">{i.nombre}</p>
              {i.nota && <p className="truncate text-sm italic text-suave">"{i.nota}"</p>}
              <p className="text-sm text-suave tabular-nums">{soles(i.precio * i.cantidad)}</p>
            </div>
            {i.cantidad === 1 ? (
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => quitar(i.key)} aria-label={`Quitar ${i.nombre}`} className="grid size-9 place-items-center rounded-full text-tenue active:bg-arena">
                  <Trash2 className="size-4" />
                </button>
                <Contador valor={1} min={0} compacto onCambiar={(v) => cambiarCantidad(i.key, v - 1)} />
              </div>
            ) : (
              <Contador valor={i.cantidad} min={0} compacto onCambiar={(v) => cambiarCantidad(i.key, v - i.cantidad)} />
            )}
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={onEnviar}
        disabled={enviando}
        className="mt-4 flex h-13 w-full items-center justify-between rounded-2xl bg-salvia px-5 text-[15px] font-semibold text-marfil transition-colors active:bg-salvia-osc disabled:opacity-60"
      >
        <span>{enviando ? "Enviando…" : "Enviar pedido"}</span>
        <span className="tabular-nums">{soles(totalCarrito)}</span>
      </button>
    </section>
  );
}

function EstadoPrimerPedido({ pedido }: { pedido: PedidoPorConfirmarQR }) {
  if (pedido.estado === "confirmado") return null;
  const textos = {
    pendiente: {
      titulo: "Recibimos tu pedido",
      detalle: "En un momento pasa a cocina.",
      tono: "bg-aviso-fondo text-aviso",
    },
    rechazado: {
      titulo: "No pudimos tomar tu pedido",
      detalle: "Llama a tu mesero y lo resuelven al toque. También puedes volver a enviarlo.",
      tono: "bg-peligro-fondo text-peligro",
    },
    expirado: {
      titulo: "Tu pedido no llegó a cocina",
      detalle: "Lo sentimos. Vuelve a enviarlo o llama a tu mesero.",
      tono: "bg-peligro-fondo text-peligro",
    },
  }[pedido.estado];

  return (
    <section className="overflow-hidden rounded-3xl border border-linea bg-marfil shadow-suave">
      <div className={`flex items-start gap-3 px-4 py-4 ${textos.tono}`}>
        {pedido.estado === "pendiente" ? (
          <span className="relative mt-1 flex size-3 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-50" />
            <span className="relative inline-flex size-3 rounded-full bg-current" />
          </span>
        ) : (
          <AlertCircle className="mt-0.5 size-5 shrink-0" />
        )}
        <div>
          <p className="font-semibold">{textos.titulo}</p>
          <p className="mt-0.5 text-sm opacity-90">{textos.detalle}</p>
        </div>
      </div>
      {pedido.estado === "pendiente" && (
        <ul className="divide-y divide-linea px-4">
          {pedido.items.map((i, n) => (
            <li key={n} className="flex justify-between gap-3 py-3 text-[15px]">
              <span className="min-w-0 text-espresso">
                {i.cantidad} × {i.nombre}
                {i.nota && <span className="block text-sm italic text-suave">"{i.nota}"</span>}
              </span>
              <span className="shrink-0 text-suave tabular-nums">{soles(Number(i.precio) * i.cantidad)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Rondas({ pedido }: { pedido: PedidoMesa }) {
  const orden = pedido.orden!;
  const [cobro, setCobro] = useState(false);
  // Reloj de la pantalla: la hora estimada y la barra avanzan solas.
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const iv = setInterval(() => setAhora(Date.now()), 15000);
    return () => clearInterval(iv);
  }, []);
  const porRonda = new Map<number, DetalleQR[]>();
  for (const d of orden.detalles) {
    if (!porRonda.has(d.ronda)) porRonda.set(d.ronda, []);
    porRonda.get(d.ronda)!.push(d);
  }
  const comandas: ComandaQR[] = orden.comandas.length
    ? orden.comandas
    : [...porRonda.keys()].map((n) => ({ numero: n, origen: "qr", estado: "pendiente", creada_en: "" }));

  return (
    <>
      {[...comandas].reverse().map((c, idx) => {
        const detalles = porRonda.get(c.numero) ?? [];
        const est = estimarRonda(c, detalles, pedido.enCocina, ahora);
        return (
          <section key={c.numero} className="overflow-hidden rounded-3xl border border-linea bg-marfil shadow-suave">
            {est && c.estado !== "lista" && <BannerHora hora={est.hora} faltan={est.faltan} avance={est.avance} />}
            {c.estado === "lista" && (
              <div className="listo-brilla flex items-center gap-3 bg-salvia px-4 py-3.5 text-marfil">
                <BellRing className="campana-vaiven size-5 shrink-0" />
                <p className="text-[15px] font-semibold">¡Listo! Te lo llevan a la mesa en un momento.</p>
              </div>
            )}
            <div className="p-4">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-[15px] font-semibold text-espresso">
                  {comandas.length > 1 ? `Ronda ${c.numero}` : "Estado de tu pedido"}
                </h2>
                <EstadoChip estado={c.estado} />
              </div>
              <Progreso estado={c.estado} desde={c.creada_en} />
              <ul className="mt-3 divide-y divide-linea border-t border-linea">
                {detalles.map((d) => (
                  <li key={d.id} className="flex justify-between gap-3 py-2.5 text-[15px]">
                    <span className="min-w-0 text-espresso">
                      <span className="text-tenue">{d.cantidad}×</span> {d.nombre}
                      {d.nota && <span className="block text-sm italic text-suave">"{d.nota}"</span>}
                    </span>
                    <span className="shrink-0 text-suave tabular-nums">{soles(d.subtotal)}</span>
                  </li>
                ))}
              </ul>
            </div>
            {idx === 0 && (c.estado === "pendiente" || c.estado === "en_preparacion") && <MientrasEsperas />}
          </section>
        );
      })}

      <section className="rounded-3xl bg-arena/70 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] text-suave">Total hasta ahora</span>
          <span className="font-display text-2xl font-semibold text-espresso tabular-nums">{soles(orden.total)}</span>
        </div>
        {orden.cuenta_solicitada ? (
          <p className="mt-3 flex items-center gap-2 rounded-2xl bg-salvia-clara px-4 py-3 text-sm font-medium text-salvia-osc">
            <Check className="size-4 shrink-0" />
            Ya le avisamos a tu mesero. En un momento se acerca con la cuenta.
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setCobro(true)}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-linea-fuerte bg-marfil text-[15px] font-semibold text-espresso active:bg-beige"
          >
            <Receipt className="size-4.5" />
            Pedir la cuenta
          </button>
        )}
      </section>

      {cobro && <PedirCuenta pedido={pedido} onCerrar={() => setCobro(false)} />}
    </>
  );
}

function EstadoChip({ estado }: { estado: EstadoComanda }) {
  const paso = PASOS.find((p) => p.estado === estado);
  const tono = {
    pendiente: "bg-aviso-fondo text-aviso",
    en_preparacion: "bg-info-fondo text-info",
    lista: "bg-exito-fondo text-exito",
    entregada: "bg-arena text-suave",
  }[estado];
  return (
    <span key={estado} className={`chip-cambia inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tono}`}>
      <span className={`size-1.5 rounded-full bg-current ${estado === "en_preparacion" ? "animate-pulse" : ""}`} aria-hidden />
      {paso?.label}
    </span>
  );
}

/** Línea de tiempo vertical (como en el Figma v3): cada paso con su detalle. */
function Progreso({ estado, desde }: { estado: EstadoComanda; desde?: string }) {
  const actual = PASOS.findIndex((p) => p.estado === estado);
  return (
    <ol className="relative flex flex-col" aria-label={`Estado: ${PASOS[actual]?.label}`}>
      {PASOS.map((p, n) => {
        const hecho = n < actual;
        const esActual = n === actual;
        const ultimo = n === PASOS.length - 1;
        return (
          <li key={p.estado} className="relative flex gap-3 pb-3 last:pb-0" aria-current={esActual ? "step" : undefined}>
            {!ultimo && (
              <span className="absolute left-[11px] top-6 h-[calc(100%-18px)] w-0.5 overflow-hidden rounded-full bg-linea" aria-hidden>
                <span className={`block w-full bg-salvia transition-[height] duration-700 ease-out ${n < actual ? "h-full" : "h-0"}`} />
              </span>
            )}
            <span
              className={`relative z-10 grid size-6 shrink-0 place-items-center rounded-full transition-colors duration-500 ${
                hecho ? "bg-salvia text-marfil" : esActual ? "bg-marfil ring-2 ring-salvia" : "bg-arena"
              }`}
              aria-hidden
            >
              {hecho ? <Check className="size-3.5" strokeWidth={3} /> : esActual ? <span className="paso-latido size-2.5 rounded-full bg-salvia" /> : null}
            </span>
            <span className="min-w-0 pt-0.5">
              <span className={`block text-[15px] leading-tight ${esActual ? "font-semibold text-espresso" : hecho ? "text-espresso" : "text-tenue"}`}>
                {p.label}
              </span>
              {(esActual || (n === 0 && desde)) && (
                <span className="mt-0.5 block text-[13px] text-suave">
                  {n === 0 && desde ? `${hora(desde)} · ${p.detalle.toLowerCase()}` : p.detalle}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** La hora aproximada en grande, con una barra que avanza mientras esperas. */
function BannerHora({ hora: h, faltan, avance }: { hora: Date; faltan: number; avance: number }) {
  return (
    <div className="bg-espresso px-4 py-3.5 text-marfil">
      <div className="flex items-center gap-3">
        <TazaHumeante />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-marfil/70">Te lo servimos aprox. a las</p>
          <p className="font-display text-[26px] font-semibold leading-none tabular-nums">{horaCorta(h)}</p>
        </div>
        <p className="shrink-0 rounded-full bg-marfil/10 px-3 py-1 text-sm font-semibold tabular-nums">
          {faltan <= 1 ? "ya casi" : `~${faltan} min`}
        </p>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-marfil/15" aria-hidden>
        <div className="barra-espera h-full rounded-full bg-champan-claro transition-[width] duration-1000 ease-out" style={{ width: `${Math.max(6, avance * 100)}%` }} />
      </div>
    </div>
  );
}

function TazaHumeante() {
  return (
    <svg viewBox="0 0 40 40" className="size-11 shrink-0" aria-hidden>
      <g className="taza-vapor taza-vapor-activo" fill="none" stroke="var(--champan-claro)" strokeWidth="2" strokeLinecap="round">
        <path d="M14 11c-2-3 2-4 0-8" />
        <path d="M20 11c-2-3 2-4 0-8" />
        <path d="M26 11c-2-3 2-4 0-8" />
      </g>
      <path d="M8 14h24v8c0 6-5 10-10 10h-4c-5 0-10-4-10-10z" fill="var(--marfil)" />
      <path d="M32 16h2a5 5 0 0 1 0 10h-3" fill="none" stroke="var(--marfil)" strokeWidth="2.5" />
    </svg>
  );
}

/** Datos curiosos que se van turnando mientras la cocina prepara. */
function MientrasEsperas() {
  const [i, setI] = useState(() => Math.floor(Math.random() * MIENTRAS_ESPERAS.length));
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => setI((x) => (x + 1) % MIENTRAS_ESPERAS.length), 7000);
    return () => clearInterval(iv);
  }, []);
  return (
    <button
      type="button"
      onClick={() => setI((x) => (x + 1) % MIENTRAS_ESPERAS.length)}
      className="flex w-full items-start gap-3 border-t border-linea bg-champan-claro/60 px-4 py-3 text-left"
      aria-label="Siguiente dato curioso"
    >
      <span className="mt-0.5 text-lg leading-none" aria-hidden>☕</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-semibold text-champan">Mientras esperas</span>
        <span key={i} className="mensaje-aparece mt-0.5 block text-[14px] leading-snug text-espresso">{MIENTRAS_ESPERAS[i]}</span>
      </span>
    </button>
  );
}

function PedirCuenta({ pedido, onCerrar }: { pedido: PedidoMesa; onCerrar: () => void }) {
  const [metodo, setMetodo] = useState("efectivo");
  const [enviando, setEnviando] = useState(false);

  return (
    <Hoja etiqueta="Pedir la cuenta" onCerrar={onCerrar}>
      <h2 className="pr-10 font-display text-2xl font-semibold text-espresso">¿Cómo vas a pagar?</h2>
      <p className="mt-1 text-sm text-suave">Le avisamos a tu mesero para que venga con la cuenta.</p>
      <div className="mt-5 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Método de pago">
        {METODOS.map(({ value, label, icono: Icono }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={metodo === value}
            onClick={() => setMetodo(value)}
            className={`flex h-16 items-center gap-3 rounded-2xl border px-4 text-[15px] font-medium transition-colors ${
              metodo === value ? "border-salvia bg-salvia-clara text-salvia-osc" : "border-linea bg-beige text-espresso"
            }`}
          >
            <Icono className="size-5" strokeWidth={1.7} />
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        disabled={enviando}
        onClick={async () => {
          setEnviando(true);
          const ok = await pedido.pedirCuenta(metodo);
          setEnviando(false);
          if (ok) onCerrar();
        }}
        className="mt-6 h-13 w-full rounded-2xl bg-salvia text-[15px] font-semibold text-marfil disabled:opacity-60"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        {enviando ? "Avisando…" : `Pedir la cuenta · ${soles(pedido.orden?.total ?? 0)}`}
      </button>
    </Hoja>
  );
}
