import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { Revision } from "../../utils/validacionEnVivo";

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  label: string;
  value: string;
  onChange: (valor: string) => void;
  revision: Revision;
  /** Mostrar "incompleto" como error (después de salir del campo o al intentar enviar). */
  exigir?: boolean;
  icono?: ReactNode;
  /** Botón u otro elemento al final del campo (p. ej. mostrar contraseña). */
  extra?: ReactNode;
  /** Contenido debajo del mensaje (p. ej. la lista de reglas). */
  debajo?: ReactNode;
  onSugerencia?: (valor: string) => void;
  ref?: Ref<HTMLInputElement>;
}

/**
 * Campo de texto que avisa mientras se escribe qué le falta, con el tono
 * adecuado: ayuda neutra mientras va escribiendo, rojo solo si hay algo que
 * no puede ir o si ya intentó continuar, y un check cuando está listo.
 */
export default function CampoEnVivo({
  label, value, onChange, revision, exigir = false, icono, extra, debajo, onSugerencia, ref, id: idProp, className, ...input
}: Props) {
  const idAuto = useId();
  const id = idProp ?? idAuto;
  const idMensaje = `${id}-mensaje`;
  const esError = revision.estado === "error" || (exigir && revision.estado === "incompleto");
  const esOk = revision.estado === "ok";
  const tono = esError ? "error" : esOk ? "ok" : revision.estado === "incompleto" ? "ayuda" : "nada";

  const borde = {
    error: "border-peligro focus-within:border-peligro focus-within:ring-peligro/15",
    ok: "border-exito/60 focus-within:border-salvia focus-within:ring-salvia/15",
    ayuda: "border-linea-fuerte focus-within:border-salvia focus-within:ring-salvia/15",
    nada: "border-linea-fuerte focus-within:border-salvia focus-within:ring-salvia/15",
  }[tono];

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-espresso">{label}</label>
      <div
        className={`campo-vivo flex h-12 items-center gap-3 rounded-xl border bg-marfil px-3.5 transition-[border-color,box-shadow] duration-200 focus-within:ring-3 ${borde} ${esError ? "campo-sacudir" : ""}`}
      >
        {icono && <span className={`shrink-0 transition-colors ${esOk ? "text-exito" : esError ? "text-peligro" : "text-tenue"}`} aria-hidden>{icono}</span>}
        <input
          {...input}
          ref={ref}
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={esError || undefined}
          aria-describedby={revision.mensaje ? idMensaje : undefined}
          className={`min-w-0 flex-1 bg-transparent text-base text-espresso placeholder:text-tenue outline-none ${className ?? ""}`}
        />
        {esOk && !extra && <CheckCircle2 className="check-aparece size-4.5 shrink-0 text-exito" aria-hidden />}
        {extra}
      </div>
      <div aria-live="polite" className="min-h-0">
        {revision.mensaje && tono !== "nada" && (
          <p
            id={idMensaje}
            key={revision.mensaje}
            className={`mensaje-aparece flex items-start gap-1.5 text-[13px] leading-snug ${
              tono === "error" ? "text-peligro" : tono === "ok" ? "text-exito" : "text-suave"
            }`}
          >
            {tono === "error" ? (
              <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />
            ) : tono === "ok" ? (
              <CheckCircle2 className="mt-px size-3.5 shrink-0" aria-hidden />
            ) : (
              <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            )}
            <span>
              {revision.mensaje}
              {revision.sugerencia && onSugerencia && (
                <>
                  {" "}
                  <button
                    type="button"
                    onClick={() => onSugerencia(revision.sugerencia!)}
                    className="font-semibold text-salvia-osc underline underline-offset-2"
                  >
                    Corregir
                  </button>
                </>
              )}
            </span>
          </p>
        )}
      </div>
      {debajo}
    </div>
  );
}
