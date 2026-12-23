import { useMemo, useRef, useState } from "react";
import { ChefHat, ChevronRight, Coffee, Minus, Plus, Search, Sparkles, Table2, X } from "lucide-react";
import FichaProducto, { type ItemCarta } from "./FichaProducto";
import { MiniGaleria } from "./GaleriaProducto";
import { BotonCampana } from "./LlamarMesero";
import { soles, type EntradaCarrito, type PedidoMesa } from "./usePedidoMesa";
import { estimarRonda, horaCorta } from "./horaEstimada";
import { galeriaDe } from "../../utils/galeria";

interface Seccion {
  id: string;
  titulo: string;
  items: ItemCarta[];
}

const TODO = "todo";

/**
 * La carta (diseño v3 del Figma): saludo, promo del día, categorías como
 * filtro y los productos en una grilla de fotos. Agregar es un toque en el
 * "+", que se convierte en un contador para sumar o quitar sin abrir nada.
 */
export default function CartaCliente({
  pedido,
  onAgregado,
  onLlamar,
  esperaLlamada,
  onVerPedido,
}: {
  pedido: PedidoMesa;
  /** Se agregó algo al carrito desde `origen` (para animarlo hacia la barra). */
  onAgregado?: (origen: DOMRect | undefined, imagen: string | null | undefined) => void;
  onLlamar: () => void;
  esperaLlamada: number;
  onVerPedido: () => void;
}) {
  const { productos, promociones, cargandoCarta, carrito, mesaNumero } = pedido;
  const agregar = (entrada: EntradaCarrito, origen?: DOMRect) => {
    pedido.agregar(entrada);
    navigator.vibrate?.(12);
    onAgregado?.(origen, entrada.imagen);
  };
  const [ficha, setFicha] = useState<ItemCarta | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<string>(TODO);

  const secciones = useMemo<Seccion[]>(() => {
    const lista: Seccion[] = [];
    if (promociones.length) {
      lista.push({
        id: "promociones",
        titulo: "Promociones",
        items: promociones.map((p) => ({
          tipo: "promocion", id: p.id, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, imagen: p.imagen, categoria: "Promoción",
        })),
      });
    }
    const porCategoria = new Map<string, ItemCarta[]>();
    for (const p of productos) {
      const cat = p.categoria_nombre || "Otros";
      if (!porCategoria.has(cat)) porCategoria.set(cat, []);
      porCategoria.get(cat)!.push({
        tipo: "producto", id: p.id, nombre: p.nombre, descripcion: p.descripcion, precio: p.precio, imagen: p.imagen, galeria: galeriaDe(p), categoria: cat,
      });
    }
    for (const [cat, items] of porCategoria) lista.push({ id: `cat-${cat}`, titulo: cat, items });
    return lista;
  }, [productos, promociones]);

  const termino = busqueda.trim().toLowerCase();
  const visibles = (termino ? secciones : secciones.filter((s) => filtro === TODO || s.id === filtro))
    .map((s) => ({
      ...s,
      items: termino
        ? s.items.filter((i) => i.nombre.toLowerCase().includes(termino) || i.descripcion?.toLowerCase().includes(termino))
        : s.items,
    }))
    .filter((s) => s.items.length > 0);

  const lineaSimple = (item: ItemCarta) => `${item.tipo}-${item.id}-`;
  const enCarrito = (item: ItemCarta) =>
    carrito.filter((c) => c.tipo === item.tipo && c.id === item.id).reduce((s, c) => s + c.cantidad, 0);
  const quitarUno = (item: ItemCarta) => {
    // Quita primero de la línea sin nota; si solo hay con nota, de la última.
    const lineas = carrito.filter((c) => c.tipo === item.tipo && c.id === item.id);
    const linea = lineas.find((c) => c.key === lineaSimple(item)) ?? lineas[lineas.length - 1];
    if (linea) pedido.cambiarCantidad(linea.key, -1);
    navigator.vibrate?.(8);
  };

  const promoDelDia = promociones[0];
  const contenedor = useRef<HTMLDivElement>(null);
  const elegirFiltro = (id: string) => {
    setFiltro(id);
    const top = contenedor.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) window.scrollTo({ top: window.scrollY + top - 8, behavior: "smooth" });
  };

  return (
    <>
      <header
        className="flex items-center justify-between gap-3 px-5 pb-2"
        style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="/logo-memos.png" alt="" className="size-10 shrink-0 rounded-full" />
          <span className="truncate font-display text-lg font-semibold text-espresso">Memo's Coffee</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {mesaNumero !== null && (
            <span className="flex h-10 items-center gap-1.5 rounded-full bg-salvia-clara px-3 text-sm font-semibold text-salvia-osc">
              <Table2 className="size-4" aria-hidden /> Mesa {mesaNumero}
            </span>
          )}
          <BotonCampana restante={esperaLlamada} onClick={onLlamar} />
        </div>
      </header>

      <div className="px-5 pt-5">
        <h1 className="carta-titular font-display text-[34px] font-semibold leading-[1.05] text-espresso">¿Qué se te antoja hoy?</h1>
        <p className="mt-2 text-[15px] text-suave">Pide desde tu mesa. Te avisamos cuando esté listo.</p>
      </div>

      <PedidoEnCurso pedido={pedido} onVer={onVerPedido} />

      {promoDelDia && !termino && (
        <div className="px-5 pt-5">
          <button
            type="button"
            onClick={() => setFicha(secciones[0].items[0])}
            className="promo-brillo relative flex w-full items-center gap-4 overflow-hidden rounded-3xl bg-espresso p-4 pl-5 text-left text-marfil shadow-alta transition-transform active:scale-[0.98]"
          >
            <span className="min-w-0 flex-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-champan px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-marfil">
                <Sparkles className="size-3" aria-hidden /> Promo del día
              </span>
              <span className="mt-1.5 block font-display text-xl font-semibold leading-tight">{promoDelDia.nombre}</span>
              <span className="mt-1 block text-sm text-marfil/75">
                {soles(promoDelDia.precio)}
                {promoDelDia.fecha_fin ? ` · hasta el ${new Date(`${promoDelDia.fecha_fin}T12:00`).toLocaleDateString("es-PE", { day: "numeric", month: "short" })}` : ""}
              </span>
            </span>
            {promoDelDia.imagen ? (
              <img src={promoDelDia.imagen} alt="" className="size-18 shrink-0 rounded-2xl object-cover" />
            ) : (
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-marfil/10">
                <Coffee className="size-7" strokeWidth={1.6} />
              </span>
            )}
          </button>
        </div>
      )}

      <div className="px-5 pt-5">
        <label className="flex h-12 items-center gap-3 rounded-2xl border border-linea bg-marfil px-4 shadow-suave transition-[border-color,box-shadow] focus-within:border-salvia focus-within:ring-3 focus-within:ring-salvia/15">
          <Search className="size-4.5 shrink-0 text-tenue" aria-hidden />
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            maxLength={60}
            placeholder="Busca un café, un postre…"
            aria-label="Buscar en la carta"
            className="min-w-0 flex-1 bg-transparent text-base text-espresso placeholder:text-tenue outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {busqueda && (
            <button type="button" onClick={() => setBusqueda("")} aria-label="Borrar búsqueda" className="-mr-1.5 grid size-8 place-items-center rounded-full text-tenue">
              <X className="size-4" />
            </button>
          )}
        </label>
      </div>

      {!termino && secciones.length > 1 && (
        <div className="sticky top-0 z-20 mt-3 bg-beige/95 backdrop-blur" style={{ paddingTop: "env(safe-area-inset-top)" }}>
          <div className="flex gap-2 overflow-x-auto px-5 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Categorías">
            {[{ id: TODO, titulo: "Todo" }, ...secciones].map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={filtro === s.id}
                onClick={() => elegirFiltro(s.id)}
                className={`h-9 shrink-0 rounded-full px-4 text-sm font-medium transition-[background-color,color,transform] duration-200 active:scale-95 ${
                  filtro === s.id ? "bg-espresso text-marfil" : "border border-linea bg-marfil text-espresso"
                }`}
              >
                {s.titulo}
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={contenedor} key={termino ? "busqueda" : filtro} className="carta-filtrada flex flex-col gap-7 px-5 pb-8 pt-3">
        {cargandoCarta ? (
          <Esqueleto />
        ) : visibles.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <Search className="size-8 text-tenue" strokeWidth={1.5} />
            <p className="text-[15px] text-suave">
              {termino ? `No encontramos "${busqueda}". Prueba con otra palabra.` : "La carta no está disponible en este momento."}
            </p>
          </div>
        ) : (
          visibles.map((s) => (
            <section key={s.id} aria-labelledby={`${s.id}-titulo`}>
              <h2 id={`${s.id}-titulo`} className="mb-3 font-display text-[22px] font-semibold text-espresso">
                {s.titulo}
              </h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {s.items.map((item, n) => (
                  <li key={`${item.tipo}-${item.id}`} className="tarjeta-entra" style={{ animationDelay: `${Math.min(n, 8) * 40}ms` }}>
                    <TarjetaProducto
                      item={item}
                      orden={n}
                      cantidad={enCarrito(item)}
                      onAbrir={() => setFicha(item)}
                      onQuitar={() => quitarUno(item)}
                      onAgregarRapido={(origen) =>
                        agregar({ tipo: item.tipo, id: item.id, nombre: item.nombre, precio: Number(item.precio), imagen: item.imagen, cantidad: 1, nota: "" }, origen)
                      }
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>

      {ficha && <FichaProducto item={ficha} onAgregar={agregar} onCerrar={() => setFicha(null)} />}
    </>
  );
}

function TarjetaProducto({
  item, orden, cantidad, onAbrir, onAgregarRapido, onQuitar,
}: {
  item: ItemCarta;
  orden: number;
  cantidad: number;
  onAbrir: () => void;
  onAgregarRapido: (origen?: DOMRect) => void;
  onQuitar: () => void;
}) {
  const foto = useRef<HTMLButtonElement>(null);
  const fotos = item.galeria?.length ? item.galeria : item.imagen ? [item.imagen] : [];
  const elegido = cantidad > 0;
  return (
    <article
      className={`flex h-full flex-col rounded-[22px] border-2 bg-marfil p-2 transition-[border-color,box-shadow] duration-300 ${
        elegido ? "border-salvia shadow-[0_10px_24px_-14px_rgba(61,88,82,0.8)]" : "border-transparent shadow-suave"
      }`}
    >
      <button ref={foto} type="button" onClick={onAbrir} aria-label={`Ver ${item.nombre}`} className="block overflow-hidden rounded-2xl">
        {fotos.length ? (
          <MiniGaleria fotos={fotos} retrasoMs={(orden % 4) * 450} clase="aspect-square w-full rounded-2xl" />
        ) : (
          <span className="grid aspect-square w-full place-items-center rounded-2xl bg-salvia-clara font-display text-4xl text-salvia/60">
            {item.nombre.charAt(0)}
          </span>
        )}
      </button>
      <button type="button" onClick={onAbrir} className="mt-2.5 flex flex-1 flex-col items-start px-1 text-left">
        <span className="line-clamp-2 text-[15px] font-semibold leading-snug text-espresso">{item.nombre}</span>
        {item.categoria && <span className="mt-0.5 text-[12.5px] text-tenue">{item.categoria}</span>}
      </button>
      <div className="mt-2 flex items-center justify-between gap-1 px-1 pb-0.5">
        <span className="text-[15px] font-semibold text-espresso tabular-nums">{soles(item.precio)}</span>
        {elegido ? (
          <div className="stepper-abre flex h-9 items-center rounded-full bg-salvia text-marfil" role="group" aria-label={`Cantidad de ${item.nombre}`}>
            <button type="button" onClick={onQuitar} aria-label={`Quitar un ${item.nombre}`} className="grid size-9 place-items-center rounded-full active:bg-salvia-osc">
              <Minus className="size-4" strokeWidth={2.4} />
            </button>
            <span key={cantidad} className="rebote w-4 text-center text-sm font-bold tabular-nums" aria-live="polite">{cantidad}</span>
            <button
              type="button"
              onClick={() => onAgregarRapido(foto.current?.getBoundingClientRect())}
              aria-label={`Agregar otro ${item.nombre}`}
              className="grid size-9 place-items-center rounded-full active:bg-salvia-osc"
            >
              <Plus className="size-4" strokeWidth={2.4} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onAgregarRapido(foto.current?.getBoundingClientRect())}
            aria-label={`Agregar ${item.nombre}`}
            className="grid size-9 place-items-center rounded-full border border-linea-fuerte bg-marfil text-espresso transition-transform active:scale-90"
          >
            <Plus className="size-4.5" strokeWidth={2.2} />
          </button>
        )}
      </div>
    </article>
  );
}

/** Si ya hay algo en cocina, una tarjeta arriba con la hora aproximada. */
function PedidoEnCurso({ pedido, onVer }: { pedido: PedidoMesa; onVer: () => void }) {
  const orden = pedido.orden;
  if (!orden) return null;
  const pendientes = orden.comandas.filter((c) => c.estado !== "entregada");
  if (pendientes.length === 0) return null;
  const ultima = pendientes[pendientes.length - 1];
  const lista = pendientes.some((c) => c.estado === "lista");
  const est = estimarRonda(ultima, orden.detalles.filter((d) => d.ronda === ultima.numero), pedido.enCocina);
  return (
    <div className="px-5 pt-4">
      <button
        type="button"
        onClick={onVer}
        className="flex w-full items-center gap-3 rounded-2xl border border-salvia/30 bg-salvia-clara px-4 py-3 text-left transition-transform active:scale-[0.98]"
      >
        <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-salvia text-marfil">
          <ChefHat className="size-5" strokeWidth={1.8} />
          {!lista && <span className="absolute inset-0 rounded-full ring-2 ring-salvia onda-campana" aria-hidden />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-salvia-osc">
            {lista ? "¡Tu pedido está listo!" : ultima.estado === "en_preparacion" ? "Estamos preparando tu pedido" : "Tu pedido llegó a cocina"}
          </span>
          <span className="block text-[13px] text-suave">
            {lista ? "Te lo llevan a la mesa en un momento." : est ? `Te lo servimos aprox. a las ${horaCorta(est.hora)}` : "Mira cómo va"}
          </span>
        </span>
        <ChevronRight className="size-5 shrink-0 text-salvia-osc" />
      </button>
    </div>
  );
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-4" aria-label="Cargando la carta" role="status">
      <div className="h-7 w-40 animate-pulse rounded-lg bg-arena" />
      <div className="grid grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="flex flex-col gap-2 rounded-[22px] bg-marfil p-2">
            <div className="aspect-square w-full animate-pulse rounded-2xl bg-arena" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-arena" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-arena" />
          </div>
        ))}
      </div>
    </div>
  );
}
