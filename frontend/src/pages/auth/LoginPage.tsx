import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowUpCircle, Eye, EyeOff, Globe, Lock, Mail } from "lucide-react";
import { isAxiosError } from "axios";
import authService from "../../services/authService";
import CampoEnVivo from "../../components/common/CampoEnVivo";
import { WEB_URL } from "../../utils/constants";
import { LIMITES } from "../../utils/validators";
import { loQueFalta, revisarEmail, revisarPasswordLogin } from "../../utils/validacionEnVivo";

const CLAVE_RECORDAR = "login_correo_recordado";

function leerCorreoRecordado(): string {
  try {
    return localStorage.getItem(CLAVE_RECORDAR) ?? "";
  } catch {
    return "";
  }
}

function saludo(hora: number): string {
  if (hora < 12) return "Buenos días";
  if (hora < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default function LoginPage() {
  const [email, setEmail] = useState(leerCorreoRecordado);
  const [recordar, setRecordar] = useState(() => leerCorreoRecordado() !== "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mayusculas, setMayusculas] = useState(false);
  const [loading, setLoading] = useState(false);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState("");
  const [intentos, setIntentos] = useState(0);
  // Los "falta algo" se vuelven rojos recién al salir del campo o al intentar entrar.
  const [tocado, setTocado] = useState({ email: false, password: false });
  const passwordRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const revEmail = revisarEmail(email);
  const revPassword = revisarPasswordLogin(password);
  const emailOk = revEmail.estado === "ok";
  const passwordOk = revPassword.estado === "ok";

  const pendientes = [
    !emailOk && (email ? "un correo válido" : "tu correo"),
    !passwordOk && (password ? "completar la contraseña" : "tu contraseña"),
  ].filter(Boolean) as string[];

  // Nivel de la taza: se va llenando a medida que el formulario se completa.
  const nivel = listo ? 1 : (emailOk ? 0.5 : email ? 0.15 : 0) + (passwordOk ? 0.5 : password ? 0.15 : 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTocado({ email: true, password: true });
    if (!emailOk) return document.getElementById("email")?.focus();
    if (!passwordOk) return passwordRef.current?.focus();

    setError("");
    setLoading(true);
    try {
      await authService.login(email.trim(), password);
      try {
        if (recordar) localStorage.setItem(CLAVE_RECORDAR, email.trim());
        else localStorage.removeItem(CLAVE_RECORDAR);
      } catch {
        /* navegación privada */
      }
      setListo(true);
      // Un instante para ver la taza llena antes de entrar.
      setTimeout(() => navigate("/"), 450);
    } catch (err) {
      setIntentos((n) => n + 1);
      const status = isAxiosError(err) ? err.response?.status : undefined;
      if (status === 429) {
        setError("Hiciste muchos intentos seguidos. Espera un minuto y vuelve a intentarlo.");
      } else if (status === undefined || status >= 500) {
        setError("No pudimos conectar con el servidor. Revisa tu internet e inténtalo de nuevo.");
      } else {
        setError("El correo o la contraseña no coinciden. Revisa las mayúsculas y vuelve a intentarlo.");
        setPassword("");
        passwordRef.current?.focus();
      }
      setLoading(false);
    }
  };

  const revisarMayusculas = (e: KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === "function") setMayusculas(e.getModifierState("CapsLock"));
  };

  return (
    <main className="login-fondo grid min-h-dvh w-full bg-beige lg:grid-cols-[1.05fr_1fr]">
      {/* Panel de marca (solo pantallas grandes): una foto de la casa y el saludo */}
      <aside className="relative hidden overflow-hidden bg-salvia-osc lg:block" aria-hidden>
        <img src="/login-cafe.jpg" alt="" className="login-foto absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/30 to-espresso/10" />
        <div className="relative flex h-full flex-col justify-between p-12 text-marfil">
          <div className="flex items-center gap-3">
            <img src="/logo-memos.png" alt="" className="size-12 rounded-full ring-2 ring-marfil/60" />
            <span className="font-display text-xl font-semibold">Memo's Coffee</span>
          </div>
          <div className="max-w-md">
            <p className="font-display text-[44px] font-medium leading-[1.05]">
              {saludo(new Date().getHours())}. Las mesas ya te esperan.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-marfil/80">
              Pedidos, cocina y caja en un solo lugar. Coffee, postres &amp; champagne.
            </p>
          </div>
        </div>
      </aside>

      <section
        className="flex flex-col items-center justify-center px-5 py-10"
        style={{ paddingTop: "max(40px, env(safe-area-inset-top))", paddingBottom: "max(40px, env(safe-area-inset-bottom))" }}
      >
        <div className="login-entrada w-full max-w-[380px]">
          <div className="mb-7 flex flex-col items-center text-center">
            <TazaProgreso nivel={nivel} lista={emailOk && passwordOk} />
            <h1 className="mt-4 font-display text-[30px] font-semibold leading-tight text-espresso">Ingresa a tu turno</h1>
            <p className="mt-1.5 text-[15px] text-suave">Usa el correo y la contraseña que te dio la administración.</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <CampoEnVivo
              id="email"
              label="Correo electrónico"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              placeholder="nombre@memos.pe"
              maxLength={LIMITES.EMAIL}
              value={email}
              onChange={(v) => { setEmail(v.replace(/\s/g, "")); setError(""); }}
              onBlur={() => setTocado((t) => ({ ...t, email: true }))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && emailOk) {
                  e.preventDefault();
                  passwordRef.current?.focus();
                }
              }}
              revision={revEmail}
              exigir={tocado.email}
              onSugerencia={(v) => { setEmail(v); passwordRef.current?.focus(); }}
              icono={<Mail className="size-4.5" />}
            />

            <CampoEnVivo
              ref={passwordRef}
              id="password"
              label="Contraseña"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              placeholder="Mínimo 8 caracteres"
              maxLength={LIMITES.PASSWORD}
              value={password}
              onChange={(v) => { setPassword(v); setError(""); }}
              onBlur={() => { setTocado((t) => ({ ...t, password: true })); setMayusculas(false); }}
              onKeyUp={revisarMayusculas}
              onKeyDown={revisarMayusculas}
              revision={revPassword}
              exigir={tocado.password}
              icono={<Lock className="size-4.5" />}
              extra={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={showPassword}
                  className="-mr-1.5 grid size-9 place-items-center rounded-lg text-tenue transition-colors hover:bg-arena hover:text-espresso focus-visible:outline-2 focus-visible:outline-salvia"
                >
                  {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                </button>
              }
              debajo={
                mayusculas && (
                  <p className="mensaje-aparece flex items-center gap-1.5 rounded-lg bg-aviso-fondo px-2.5 py-1.5 text-[13px] font-medium text-aviso">
                    <ArrowUpCircle className="size-3.5 shrink-0" aria-hidden />
                    Tienes las mayúsculas activadas.
                  </p>
                )
              }
            />

            <label className="flex w-fit cursor-pointer select-none items-center gap-2.5 text-sm text-suave">
              <input
                type="checkbox"
                checked={recordar}
                onChange={(e) => setRecordar(e.target.checked)}
                className="size-4.5 cursor-pointer accent-[var(--salvia)]"
              />
              Recordar mi correo en este equipo
            </label>

            {error && (
              <p key={intentos} role="alert" className="campo-sacudir flex items-start gap-2 rounded-xl border border-peligro-borde bg-peligro-fondo px-3.5 py-3 text-sm text-peligro">
                <AlertCircle className="mt-px size-4 shrink-0" />
                {error}
              </p>
            )}

            <div className="mt-1 flex flex-col gap-2">
              <button
                type="submit"
                disabled={loading || listo}
                aria-describedby={pendientes.length ? "lo-que-falta" : undefined}
                className={`boton-ingresar flex h-13 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition-[background-color,color,transform,box-shadow] duration-200 active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-salvia ${
                  pendientes.length === 0
                    ? "bg-salvia text-marfil shadow-[0_8px_20px_-8px_rgba(61,88,82,0.7)] hover:bg-salvia-osc"
                    : "bg-arena text-suave"
                }`}
              >
                {(loading || listo) && <span className="size-4 animate-spin rounded-full border-2 border-marfil/30 border-t-marfil" aria-hidden />}
                {listo ? "¡Bienvenido!" : loading ? "Ingresando…" : "Ingresar"}
              </button>
              <p id="lo-que-falta" aria-live="polite" className="min-h-5 text-center text-[13px] text-tenue">
                {pendientes.length > 0 && !loading ? loQueFalta(pendientes) : ""}
              </p>
            </div>
          </form>

          <div className="mt-4 border-t border-linea pt-5 text-center">
            <p className="text-[13px] text-tenue">¿Olvidaste tu contraseña? Pídele a la administración que la restablezca.</p>
            <a
              href={WEB_URL}
              className="mx-auto mt-3 flex w-fit items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-salvia-osc transition-colors hover:bg-arena"
            >
              <Globe className="size-4" aria-hidden />
              Ver la página web
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

/**
 * La taza se va llenando de café a medida que el formulario está completo, y
 * echa vapor cuando ya se puede entrar. Es el indicador de progreso del login.
 */
function TazaProgreso({ nivel, lista }: { nivel: number; lista: boolean }) {
  // El líquido ocupa de y=58 (vacía) a y=24 (llena) dentro de la taza.
  const alto = 34 * nivel;
  return (
    <div className="relative" role="img" aria-label={lista ? "Todo listo para ingresar" : "Completa tus datos para ingresar"}>
      <svg viewBox="0 0 96 80" className="h-20 w-24" aria-hidden>
        <defs>
          <clipPath id="taza-interior">
            <path d="M18 22h48v22c0 10-8 16-17 16h-14c-9 0-17-6-17-16z" />
          </clipPath>
        </defs>
        {/* vapor */}
        <g className={`taza-vapor ${lista ? "taza-vapor-activo" : ""}`} fill="none" stroke="var(--tenue)" strokeWidth="2.4" strokeLinecap="round">
          <path d="M32 16c-3-4 3-6 0-11" />
          <path d="M42 16c-3-4 3-6 0-11" />
          <path d="M52 16c-3-4 3-6 0-11" />
        </g>
        {/* platillo */}
        <ellipse cx="42" cy="68" rx="34" ry="5" fill="var(--linea)" />
        {/* asa */}
        <path d="M66 30h4a9 9 0 0 1 0 18h-5" fill="none" stroke="var(--salvia-osc)" strokeWidth="4" />
        {/* taza */}
        <path d="M18 22h48v22c0 10-8 16-17 16h-14c-9 0-17-6-17-16z" fill="var(--marfil)" />
        <g clipPath="url(#taza-interior)">
          <rect
            x="16"
            y={58 - alto}
            width="52"
            height={alto + 4}
            fill="var(--cafe)"
            className="transition-[y,height] duration-500 ease-out"
          />
          <rect x="16" y={58 - alto} width="52" height={Math.min(3, alto)} fill="#A67452" className="transition-[y,height] duration-500 ease-out" />
        </g>
        <path d="M18 22h48v22c0 10-8 16-17 16h-14c-9 0-17-6-17-16z" fill="none" stroke="var(--salvia-osc)" strokeWidth="4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
