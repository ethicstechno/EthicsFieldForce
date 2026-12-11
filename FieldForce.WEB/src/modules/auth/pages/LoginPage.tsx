// SECTION 1: IMPORTS
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faEye,
  faEyeSlash,
  faLock,
  faRightToBracket,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { authService } from "../../../api/services/authService";
import { useAuth, type AuthUser } from "../../../common/hooks/useAuth";
import ethicsLogo from "../../../assets/ethics-logo.png";

const HERO_SLIDES = Object.values(
  import.meta.glob("../../../assets/hero-slideshow/*.{png,jpg,jpeg,webp,svg}", {
    eager: true,
    import: "default",
  })
) as string[];

const LAST_USER_KEY = "ff_last_username";

// SECTION 2: TYPES & CONSTANTS
interface LoginFormState {
  userEmailId: string;
  password: string;
}

// SECTION 3: COMPONENT & STATE
export default function LoginPage() {
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();
  const [form, setForm] = useState<LoginFormState>(() => ({
    userEmailId: localStorage.getItem(LAST_USER_KEY) || "",
    password: "",
  }));
  const [showPassword, setShowPassword] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slides = useMemo(() => HERO_SLIDES, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  // SECTION 5: HANDLERS
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authService.login(form);
      if (res.code === 200 && res.data) {
        if (form.userEmailId.trim()) {
          localStorage.setItem(LAST_USER_KEY, form.userEmailId.trim());
        }
        const dataObj = res.data as AuthUser & { token?: string; accessToken?: string };
        const token = dataObj.token || dataObj.accessToken || "session-active";
        loginSuccess(token, dataObj);
        navigate("/", { replace: true });
      } else {
        setError(res.message || "Invalid credentials");
      }
    } catch (err: unknown) {
      const message =
        err && typeof err === "object" && "message" in err
          ? String((err as { message: unknown }).message)
          : "Unable to connect to server";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // SECTION 6: RENDER
  return (
    <div className="w-full max-w-[1000px] bg-white dark:bg-slate-900 sm:rounded-3xl sm:shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-line dark:border-slate-800 min-h-[560px]">
      <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between bg-white dark:bg-slate-900 lg:rounded-r-3xl relative z-10">
        <div className="flex items-center justify-between gap-3">
          <img
            src={ethicsLogo}
            alt="Ethics Techno Solutions"
            className="h-10 w-auto object-contain dark:bg-white/95 dark:px-2.5 dark:py-1.5 dark:rounded-xl"
          />
        </div>

        <div className="my-auto py-6">
          <div className="mb-6">
            <h1 className="text-lg font-bold text-secondary dark:text-white leading-tight">
              Welcome to <span className="text-primary dark:text-sky-400">FieldForceConnect</span>
            </h1>
            <p className="text-xs text-secondary-sub dark:text-slate-400 mt-0.5">
              Please enter your credentials to continue
            </p>
          </div>

          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-xl bg-badge6-bg border border-badge6-border text-badge6-text text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-2">
            <div>
              <label className="block text-xs font-semibold text-secondary-body dark:text-slate-300 mb-1.5">
                Username / Email
              </label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
                />
                <input
                  type="text"
                  required
                  disabled={loading}
                  value={form.userEmailId}
                  onChange={(e) => setForm((prev) => ({ ...prev, userEmailId: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2.5 rounded-pill border border-line dark:border-slate-700 bg-surface dark:bg-slate-800 text-sm text-secondary-input dark:text-white placeholder:text-secondary-ph auth-input disabled:opacity-60"
                  placeholder="Enter email or username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-secondary-body dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <FontAwesomeIcon
                  icon={faLock}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary-hint text-xs"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={loading}
                  value={form.password}
                  onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                  className="w-full pl-10 pr-10 py-2.5 rounded-pill border border-line dark:border-slate-700 bg-surface dark:bg-slate-800 text-sm text-secondary-input dark:text-white placeholder:text-secondary-ph auth-input disabled:opacity-60"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-secondary-hint hover:text-secondary dark:hover:text-white transition"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} className="text-xs" />
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-5 rounded-pill bg-primary hover:bg-primary-hover disabled:opacity-60 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              <FontAwesomeIcon icon={loading ? faSpinner : faRightToBracket} spin={loading} />
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </form>
        </div>

        <div className="text-center pt-2">
          <p className="text-[11px] text-secondary-sub dark:text-slate-400">Powered by</p>
          <p className="text-xs font-bold text-primary dark:text-sky-400">Ethics Techno Solutions</p>
        </div>
      </div>

      <div className="hidden lg:flex lg:col-span-7 relative bg-gradient-to-br from-primary via-[#014a9e] to-[#027cbb] overflow-hidden">
        {slides.length > 0 ? (
          <img
            src={slides[slideIndex]}
            alt="Showcase"
            className="w-full h-full object-cover transition-opacity duration-500"
          />
        ) : (
          <div className="p-10 flex flex-col justify-between text-white w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-pill bg-white/15 text-xs font-medium w-fit">
              EthicsConnect Architecture
            </div>
            <div>
              <h2 className="text-2xl font-bold leading-snug">
                Unified Field Force &amp; Enterprise Operations
              </h2>
              <p className="text-sm text-blue-100 mt-3 leading-relaxed">
                Manage attendance, visits, expenses, tour plans, orders, and live GPS tracking in one fast, modern workspace.
              </p>
            </div>
            <div className="text-xs text-blue-200">
              FieldForceConnect &bull; Add banner images in src/assets/hero-slideshow/
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
