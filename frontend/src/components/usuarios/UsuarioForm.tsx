import { useState } from "react";
import { Check, Circle, Lock, Mail } from "lucide-react";
import CampoEnVivo from "../common/CampoEnVivo";
import { reglasPassword, revisarEmail, type Revision } from "../../utils/validacionEnVivo";
import { FormModal, InputField } from "../common";
import { ROLES } from "../../utils/constants";
import { esSoloAlfabetico, esEmailValido, LIMITES, MENSAJES } from "../../utils/validators";
import type { Usuario } from "../../types";
import type { UsuarioFormData } from "../../services/usuarioService";

const ROLES_OPTIONS = [
  { value: ROLES.ADMIN,   label: "Admin" },
  { value: ROLES.CAJERO,  label: "Cajero" },
  { value: ROLES.MESERO,  label: "Mesero" },
  { value: ROLES.COCINA,  label: "Cocinero" },
];

interface UsuarioFormProps {
  abierto: boolean;
  usuario: Usuario | null;
  onGuardar: (data: UsuarioFormData) => void;
  onCerrar: () => void;
  cargando?: boolean;
}

interface FormState {
  name: string;
  email: string;
  password: string;
  group_name: string;
}

type Campo = keyof FormState;

function formInicial(usuario: Usuario | null): FormState {
  return usuario
    ? {
        name: usuario.name || "",
        email: usuario.email,
        password: "",
        group_name: usuario.groups?.[0]?.name ?? "",
      }
    : { name: "", email: "", password: "", group_name: "" };
}

export default function UsuarioForm({ abierto, usuario, onGuardar, onCerrar, cargando }: UsuarioFormProps) {
  const [form, setForm] = useState<FormState>(() => formInicial(usuario));
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});

  // Reinicia el formulario al abrirlo o al cambiar de usuario. Se hace durante
  // el render (y no en un useEffect) para evitar un render extra:
  // https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
  const [prev, setPrev] = useState({ usuario, abierto });
  if (prev.usuario !== usuario || prev.abierto !== abierto) {
    setPrev({ usuario, abierto });
    setForm(formInicial(usuario));
    setErrores({});
  }

  const set = (campo: Campo) => (val: string) => {
    setForm((f) => ({ ...f, [campo]: val }));
    // El nombre se revisa mientras se escribe (una letra fuera de lugar se ve al toque).
    if (campo === "name") setErrores((prev) => ({ ...prev, name: validarCampo("name", val) || undefined }));
  };

  const validarCampo = (campo: Campo, valor: string): string | null => {
    switch (campo) {
      case "name":
        if (valor && !esSoloAlfabetico(valor)) return MENSAJES.SOLO_ALFABETICO;
        return null;
      case "email": {
        if (!valor) return "Escribe el correo con el que va a ingresar.";
        const r = revisarEmail(valor);
        if (r.estado !== "ok" || !esEmailValido(valor)) return r.mensaje || MENSAJES.EMAIL_INVALIDO;
        return null;
      }
      case "password": {
        if (!usuario && !valor) return "Crea una contraseña para este usuario.";
        if (!valor) return null;
        const falta = reglasPassword(valor).filter((r) => !r.cumple);
        if (falta.length) return `Falta: ${falta.map((r) => r.texto.toLowerCase()).join(", ")}.`;
        return null;
      }
      default:
        return null;
    }
  };

  const handleBlur = (campo: Campo) => (valor: string) => {
    setErrores((prev) => ({ ...prev, [campo]: validarCampo(campo, valor) || undefined }));
  };

  const validar = (): boolean => {
    const e: Partial<Record<Campo, string>> = {};
    (["name", "email", "password"] as Campo[]).forEach((campo) => {
      const msg = validarCampo(campo, form[campo]);
      if (msg) e[campo] = msg;
    });
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleGuardar = () => {
    if (!validar()) return;
    const datos: UsuarioFormData = { name: form.name, email: form.email, group_name: form.group_name };
    if (form.password) datos.password = form.password;
    onGuardar(datos);
  };

  return (
    <FormModal
      abierto={abierto}
      titulo={usuario ? "Editar Usuario" : "Nuevo Usuario"}
      onCerrar={onCerrar}
      onGuardar={handleGuardar}
      cargando={cargando}
      textoGuardar={usuario ? "Guardar cambios" : "Crear usuario"}
    >
      <InputField
        label="Nombre"
        value={form.name}
        onChange={set("name")}
        onBlur={handleBlur("name")}
        placeholder="Nombre completo"
        maxLength={LIMITES.NOMBRE_USUARIO}
        error={errores.name}
      />
      <CampoEnVivo
        label="Correo *"
        type="email"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        enterKeyHint="next"
        placeholder="nombre@memos.pe"
        maxLength={LIMITES.EMAIL}
        value={form.email}
        onChange={(v) => setForm((f) => ({ ...f, email: v.replace(/\s/g, "") }))}
        onBlur={(e) => handleBlur("email")(e.target.value)}
        revision={revisionCorreo(form.email, errores.email)}
        exigir={!!errores.email}
        onSugerencia={(v) => setForm((f) => ({ ...f, email: v }))}
        icono={<Mail className="size-4.5" />}
      />
      <CampoEnVivo
        label={usuario ? "Nueva contraseña (opcional)" : "Contraseña *"}
        type="password"
        autoComplete="new-password"
        enterKeyHint="next"
        placeholder={usuario ? "Déjala vacía para no cambiarla" : "Crea una contraseña"}
        maxLength={LIMITES.PASSWORD}
        value={form.password}
        onChange={(v) => setForm((f) => ({ ...f, password: v }))}
        onBlur={(e) => handleBlur("password")(e.target.value)}
        revision={errores.password ? { estado: "error", mensaje: errores.password } : { estado: "vacio", mensaje: "" }}
        icono={<Lock className="size-4.5" />}
        debajo={(!usuario || form.password) && <ReglasPassword valor={form.password} />}
      />
      <InputField
        label="Rol"
        value={form.group_name}
        onChange={set("group_name")}
        options={ROLES_OPTIONS}
      />
    </FormModal>
  );
}

/** Mientras escribe muestra la ayuda en vivo; si ya intentó guardar, el error. */
function revisionCorreo(valor: string, error?: string): Revision {
  const r = revisarEmail(valor);
  if (error && r.estado !== "ok") return { estado: "error", mensaje: r.mensaje || error };
  return r;
}

/** Las reglas se ven desde antes de escribir y se van marcando solas. */
function ReglasPassword({ valor }: { valor: string }) {
  const reglas = reglasPassword(valor);
  const cumplidas = reglas.filter((r) => r.cumple).length;
  return (
    <div className="rounded-xl bg-beige px-3 py-2.5">
      <div className="mb-2 flex gap-1" aria-hidden>
        {reglas.map((r, i) => (
          <span key={r.id} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i < cumplidas ? "bg-salvia" : "bg-linea"}`} />
        ))}
      </div>
      <ul className="grid gap-1 sm:grid-cols-2" aria-label="Requisitos de la contraseña">
        {reglas.map((r) => (
          <li key={r.id} className={`flex items-center gap-1.5 text-[12.5px] transition-colors ${r.cumple ? "text-exito" : "text-suave"}`}>
            {r.cumple ? <Check className="check-aparece size-3.5 shrink-0" strokeWidth={2.6} /> : <Circle className="size-3 shrink-0" />}
            {r.texto}
            <span className="sr-only">{r.cumple ? "(cumplido)" : "(pendiente)"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
