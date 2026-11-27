import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { siteContent } from '../../content';
import {
  isValidEmail,
  loginWithEmail,
  loginWithGoogle,
  mapAuthError,
  requestPasswordReset,
} from '../../services/authService';
import type { Language } from '../../types';
import { GoogleButton } from './GoogleButton';

interface LoginFormProps {
  lang: Language;
  onSwitchToSignup: () => void;
  onAuthComplete: () => void;
}

export function LoginForm({
  lang,
  onSwitchToSignup,
  onAuthComplete,
}: LoginFormProps) {
  const copy = siteContent.auth.login;
  const errs = siteContent.auth.errors;

  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      nextErrors.email = errs.required[lang];
    } else if (!isValidEmail(email)) {
      nextErrors.email = errs.invalidEmail[lang];
    }

    if (!password) {
      nextErrors.password = errs.required[lang];
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      onAuthComplete();
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setResetSent(false);

    if (!email.trim()) {
      setFieldErrors({ email: errs.required[lang] });
      return;
    }
    if (!isValidEmail(email)) {
      setFieldErrors({ email: errs.invalidEmail[lang] });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      setResetSent(true);
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
      onAuthComplete();
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setGoogleLoading(false);
    }
  };

  if (mode === 'reset') {
    return (
      <div>
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setFormError(null);
            setFieldErrors({});
            setResetSent(false);
          }}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{copy.backToLogin[lang]}</span>
        </button>

        <h2
          id="auth-modal-title"
          className="text-2xl font-light tracking-tight text-white"
        >
          {copy.resetTitle[lang]}
        </h2>
        <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
          {copy.resetSubtitle[lang]}
        </p>

        <form onSubmit={handleResetSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="reset-email"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.emailLabel[lang]}
            </label>
            <input
              id="reset-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={copy.emailPlaceholder[lang]}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
            />
            {fieldErrors.email && (
              <p className="mt-1.5 text-xs text-rose-400" role="alert">
                {fieldErrors.email}
              </p>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
            >
              {formError}
            </div>
          )}

          {resetSent && (
            <div
              role="status"
              className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{copy.resetSuccess[lang]}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-6 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{copy.resetSubmit[lang]}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <h2
        id="auth-modal-title"
        className="text-2xl sm:text-3xl font-light tracking-tight text-white"
      >
        {copy.title[lang]}
      </h2>
      <p className="mt-1.5 text-sm text-zinc-400">{copy.subtitle[lang]}</p>

      <div className="mt-6">
        <GoogleButton
          label={copy.continueWithGoogle[lang]}
          loadingLabel={copy.googleLoading[lang]}
          loading={googleLoading}
          disabled={submitting}
          onClick={handleGoogleSignIn}
        />
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-zinc-500">{copy.orDivider[lang]}</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleLoginSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.emailLabel[lang]}
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder={copy.emailPlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.passwordLabel[lang]}
            </label>
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setFormError(null);
                setFieldErrors({});
              }}
              className="text-xs text-[#D4F53C] hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
            >
              {copy.forgotPassword[lang]}
            </button>
          </div>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder={copy.passwordPlaceholder[lang]}
              className="w-full rounded-xl bg-white/5 border border-white/15 pl-4 pr-11 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? copy.hidePassword[lang] : copy.showPassword[lang]
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {fieldErrors.password}
            </p>
          )}
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
          >
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || googleLoading}
          className="w-full py-3.5 px-6 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? copy.submitting[lang] : copy.submit[lang]}</span>
        </button>
      </form>

      <p className="mt-6 text-center text-xs sm:text-sm text-zinc-400">
        {copy.newHere[lang]}{' '}
        <button
          type="button"
          onClick={onSwitchToSignup}
          className="text-[#D4F53C] font-medium hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
        >
          {copy.signupLink[lang]}
        </button>
      </p>
    </div>
  );
}
