// SECTION 1: IMPORTS
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEnvelope, faLock, faRightToBracket, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { authService } from "../../../api/services/authService";
import { useAuth, type AuthUser } from "../../../common/hooks/useAuth";

// SECTION 2: TYPES & CONSTANTS
interface LoginFormState {
  userEmailId: string;
  password: string;
}

const DEFAULT_FORM: LoginFormState = {
  userEmailId: "",
  password: "",
};

// SECTION 3: COMPONENT & STATE
export default function LoginPage() {
  const navigate = useNavigate();
  const { loginSuccess } = useAuth();
  const [form, setForm] = useState<LoginFormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // SECTION 5: HANDLERS
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await authService.login(form);
      if (res.code === 200 && res.data) {
        const dataObj = res.data as AuthUser & { token?: string; accessToken?: string };
        const token = dataObj.token || dataObj.accessToken || "session-active";
        loginSuccess(token, dataObj);
        navigate("/dashboard", { replace: true });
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
    <div className="w-full max-w-[960px] bg-white dark:bg-slate-900 sm:rounded-card sm:shadow-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-line dark:border-slate-800">
      <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-inner bg-primary text-white flex items-center justify-center font-bold text-base shadow-sm">
            FF
          </div>
          <div>
            <h1 className="text-lg font-bold text-secondary dark:text-white leading-tight">
              Welcome to <span className="text-primary dark:text-sky-400">FieldForceConnect</span>
            </h1>
            <p className="text-xs text-secondary-sub dark:text-slate-400">
              Please enter your credentials to continue
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-badge6-bg border border-badge6-border text-badge6-text text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                value={form.userEmailId}
                onChange={(e) => setForm((prev) => ({ ...prev, userEmailId: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-pill border border-line dark:border-slate-700 bg-surface dark:bg-slate-800 text-sm text-secondary-input dark:text-white placeholder:text-secondary-ph auth-input"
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
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-pill border border-line dark:border-slate-700 bg-surface dark:bg-slate-800 text-sm text-secondary-input dark:text-white placeholder:text-secondary-ph auth-input"
                placeholder="Enter password"
              />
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

      <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-primary via-[#014a9e] to-[#027cbb] p-10 flex-col justify-between text-white">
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
        <div className="text-xs text-blue-200">FieldForceConnect &bull; .NET 8 + React SPA</div>
      </div>
    </div>
  );
}
