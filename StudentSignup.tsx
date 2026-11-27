import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { siteContent } from '../../content';
import {
  isValidBangladeshPhone,
  isValidEmail,
  loginWithGoogle,
  mapAuthError,
  registerStudentWithEmail,
} from '../../services/authService';
import type { Language, UserProfile } from '../../types';
import { GoogleButton } from './GoogleButton';

interface StudentSignupProps {
  lang: Language;
  onBack: () => void;
  onSwitchToLogin: () => void;
  onSignupSuccess: (profile: UserProfile) => void;
  onGoogleAuthComplete: () => void;
}

type FieldKey =
  | 'name'
  | 'roll'
  | 'studentId'
  | 'studentClass'
  | 'section'
  | 'phone'
  | 'email'
  | 'password'
  | 'confirmPassword';

export function StudentSignup({
  lang,
  onBack,
  onSwitchToLogin,
  onSignupSuccess,
  onGoogleAuthComplete,
}: StudentSignupProps) {
  const copy = siteContent.auth.studentSignup;
  const loginCopy = siteContent.auth.login;
  const errs = siteContent.auth.errors;

  const [name, setName] = useState('');
  const [roll, setRoll] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [section, setSection] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const clearError = (key: FieldKey) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const validate = (): boolean => {
    const next: Partial<Record<FieldKey, string>> = {};

    if (!name.trim()) {
      next.name = errs.required[lang];
    } else if (name.trim().length < 2) {
      next.name = errs.nameTooShort[lang];
    }

    if (!roll.trim()) next.roll = errs.required[lang];
    if (!studentId.trim()) next.studentId = errs.required[lang];
    if (!studentClass) next.studentClass = errs.required[lang];
    if (!section) next.section = errs.required[lang];

    if (!phone.trim()) {
      next.phone = errs.required[lang];
    } else if (!isValidBangladeshPhone(phone)) {
      next.phone = errs.invalidBdPhone[lang];
    }

    if (!email.trim()) {
      next.email = errs.required[lang];
    } else if (!isValidEmail(email)) {
      next.email = errs.invalidEmail[lang];
    }

    if (!password) {
      next.password = errs.required[lang];
    } else if (password.length < 8) {
      next.password = errs.passwordMin[lang];
    }

    if (!confirmPassword) {
      next.confirmPassword = errs.required[lang];
    } else if (password !== confirmPassword) {
      next.confirmPassword = errs.passwordsMismatch[lang];
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const profile = await registerStudentWithEmail({
        name,
        roll,
        studentId,
        studentClass,
        section,
        phone,
        email,
        password,
      });
      setSuccess(true);
      onSignupSuccess(profile);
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
      onGoogleAuthComplete();
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{copy.backLabel[lang]}</span>
      </button>

      <h2
        id="auth-modal-title"
        className="text-2xl sm:text-3xl font-light tracking-tight text-white"
      >
        {copy.title[lang]}
      </h2>
      <p className="mt-1.5 text-sm text-zinc-400">{copy.subtitle[lang]}</p>

      <div className="mt-5">
        <GoogleButton
          label={loginCopy.continueWithGoogle[lang]}
          loadingLabel={loginCopy.googleLoading[lang]}
          loading={googleLoading}
          disabled={submitting}
          onClick={handleGoogleSignIn}
        />
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs text-zinc-500">{loginCopy.orDivider[lang]}</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div>
          <label
            htmlFor="student-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.nameLabel[lang]}
          </label>
          <input
            id="student-name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            placeholder={copy.namePlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Class & Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="student-class"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.classLabel[lang]}
            </label>
            <select
              id="student-class"
              value={studentClass}
              onChange={(e) => {
                setStudentClass(e.target.value);
                clearError('studentClass');
              }}
              className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
            >
              <option value="">{copy.classPlaceholder[lang]}</option>
              {siteContent.auth.classOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[lang]}
                </option>
              ))}
            </select>
            {fieldErrors.studentClass && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.studentClass}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-section"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.sectionLabel[lang]}
            </label>
            <select
              id="student-section"
              value={section}
              onChange={(e) => {
                setSection(e.target.value);
                clearError('section');
              }}
              className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
            >
              <option value="">{copy.sectionPlaceholder[lang]}</option>
              {siteContent.auth.sectionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[lang]}
                </option>
              ))}
            </select>
            {fieldErrors.section && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.section}
              </p>
            )}
          </div>
        </div>

        {/* Roll & ID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="student-roll"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.rollLabel[lang]}
            </label>
            <input
              id="student-roll"
              type="text"
              maxLength={30}
              value={roll}
              onChange={(e) => {
                setRoll(e.target.value);
                clearError('roll');
              }}
              placeholder={copy.rollPlaceholder[lang]}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
            />
            {fieldErrors.roll && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.roll}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-id"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.studentIdLabel[lang]}
            </label>
            <input
              id="student-id"
              type="text"
              maxLength={40}
              value={studentId}
              onChange={(e) => {
                setStudentId(e.target.value);
                clearError('studentId');
              }}
              placeholder={copy.studentIdPlaceholder[lang]}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
            />
            {fieldErrors.studentId && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.studentId}
              </p>
            )}
          </div>
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="student-phone"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.phoneLabel[lang]}
          </label>
          <input
            id="student-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError('phone');
            }}
            placeholder={copy.phonePlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white tabular-nums placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          <p className="mt-1 text-[11px] text-zinc-500">{copy.phoneHint[lang]}</p>
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="student-email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.emailLabel[lang]}
          </label>
          <input
            id="student-email"
            type="email"
            autoComplete="email"
            maxLength={160}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
            placeholder={copy.emailPlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Password & Confirm Password */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="student-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.passwordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="student-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError('password');
                }}
                placeholder={copy.passwordPlaceholder[lang]}
                className="w-full rounded-xl bg-white/5 border border-white/15 pl-3.5 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? loginCopy.hidePassword[lang]
                    : loginCopy.showPassword[lang]
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.password}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="student-confirm-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.confirmPasswordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="student-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError('confirmPassword');
                }}
                placeholder={copy.confirmPasswordPlaceholder[lang]}
                className="w-full rounded-xl bg-white/5 border border-white/15 pl-3.5 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? loginCopy.hidePassword[lang]
                    : loginCopy.showPassword[lang]
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg inline-flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
          >
            {formError}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{copy.success[lang]}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || googleLoading || success}
          className="w-full py-3.5 px-6 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{submitting ? copy.submitting[lang] : copy.submit[lang]}</span>
        </button>
      </form>

      <p className="mt-5 text-center text-xs sm:text-sm text-zinc-400">
        {copy.alreadyHaveAccount[lang]}{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-[#D4F53C] font-medium hover:underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
        >
          {copy.loginLink[lang]}
        </button>
      </p>
    </div>
  );
}
