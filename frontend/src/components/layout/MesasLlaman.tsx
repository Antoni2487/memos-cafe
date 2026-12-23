import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import useStaffSocket from "../../hooks/useStaffSocket";
import authService from "../../services/authService";
import { sonarAviso } from "../../utils/sonido";
import Notificacion from "../notificaciones/Notificacion";
import PilaNotificaciones from "../notificaciones/PilaNotificaciones";
import { haceCuanto } from "../notificaciones/texto";

interface Llamada {
  mesa: number;
  motivo: string;
  desde: number;
}

const MOTIVOS: Record<string, string> = {
  atencion: "Quiere que te acerques.",
  cubiertos: "Pide cubiertos o servilletas.",
  agua: "Pide agua.",
  consulta: "Tiene una consulta.",
};

/**
 * La campanita del cliente QR: "Mesa 4 te llama". Llega arriba de cualquier
 * pantalla del mesero, con sonido. Un toque en "Voy" la quita. Si la misma
 * mesa vuelve a llamar, se actualiza en vez de duplicarse.
 */
export default function MesasLlaman() {
  const habilitado = authService.getUser().roles.includes("mesero");
  const [llamadas, setLlamadas] = useState<Llamada[]>([]);
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (llamadas.length === 0) return;
    const iv = setInterval(() => setAhora(Date.now()), 15000);
    return () => clearInterval(iv);
  }, [llamadas.length]);

  useStaffSocket(
    "meseros",
    (evento) => {
      if (evento.type !== "mesa.llama_mesero") return;
      const mesa = Number(evento.mesa_numero);
      sonarAviso();
      navigator.vibrate?.([40, 60, 40]);
      setAhora(Date.now());
      setLlamadas((prev) => [
        { mesa, motivo: String(evento.motivo ?? ""), desde: Date.now() },
        ...prev.filter((l) => l.mesa !== mesa),
      ]);
    },
    habilitado
  );

  if (!habilitado || llamadas.length === 0) return null;
  const quitar = (mesa: number) => setLlamadas((prev) => prev.filter((l) => l.mesa !== mesa));

  return (
    <div aria-live="assertive" className="mx-3 mt-3 flex max-w-xl flex-col gap-2 md:mx-6 lg:mx-8">
      <PilaNotificaciones titulo="Mesas que te llaman">
        {llamadas.map((l) => {
          const segundos = (ahora - l.desde) / 1000;
          return (
            <Notificacion
              key={`${l.mesa}-${l.desde}`}
              ariaLabel={`La mesa ${l.mesa} te llama`}
              icono={<BellRing className="campana-vaiven size-5" strokeWidth={1.9} />}
              colorIcono="champan"
              origen="Campanita de la mesa"
              hora={haceCuanto(segundos)}
              urgencia={segundos >= 120 ? "urgente" : segundos >= 45 ? "atencion" : "normal"}
              titulo={`Mesa ${l.mesa} te llama`}
              deslizar={{ etiqueta: "Voy", accion: () => quitar(l.mesa) }}
              acciones={[{ etiqueta: "Voy", primaria: true, cierra: true, onClick: () => quitar(l.mesa) }]}
            >
              {MOTIVOS[l.motivo] ?? "Necesita a su mesero."}
            </Notificacion>
          );
        })}
      </PilaNotificaciones>
    </div>
  );
}
