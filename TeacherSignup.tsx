import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { siteContent } from '../../content';
import {
  isValidBangladeshPhone,
  isValidEmail,
  loginWithGoogle,
  mapAuthError,
  registerTeacherWithEmail,
} from '../../services/authService';
import type { Language, UserProfile } from '../../types';
import { GoogleButton } from './GoogleButton';

interface TeacherSignupProps {
  lang: Language;
  onBack: () => void;
  onSwitchToLogin: () => void;
  onSignupSuccess: (profile: UserProfile) => void;
  onGoogleAuthComplete: () => void;
}

type FieldKey =
  | 'name'
  | 'phone'
  | 'email'
  | 'password'
  | 'confirmPassword'
  | 'designation'
  | 'subjects'
  | 'classes';

export function TeacherSignup({
  lang,
  onBack,
  onSwitchToLogin,
  onSignupSuccess,
  onGoogleAuthComplete,
}: TeacherSignupProps) {
  const copy = siteContent.auth.teacherSignup;
  const studentCopy = siteContent.auth.studentSignup;
  const loginCopy = siteContent.auth.login;
  const errs = siteContent.auth.errors;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [designation, setDesignation] = useState('');
  const [subjects, setSubjects] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [employeeId, setEmployeeId] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const clearError = (key: FieldKey) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const toggleClassOption = (value: string) => {
    setClasses((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
    clearError('classes');
  };

  const validate = (): boolean => {
    const next: Partial<Record<FieldKey, string>> = {};

    if (!name.trim()) {
      next.name = errs.required[lang];
    } else if (name.trim().length < 2) {
      next.name = errs.nameTooShort[lang];
    }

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

    if (!designation) next.designation = errs.required[lang];
    if (!subjects.trim()) next.subjects = errs.required[lang];
    if (classes.length === 0) next.classes = errs.selectAtLeastOneClass[lang];

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const profile = await registerTeacherWithEmail({
        name,
        phone,
        email,
        password,
        designation,
        subjects,
        classes,
        employeeId,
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
            htmlFor="teacher-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.nameLabel[lang]}
          </label>
          <input
            id="teacher-name"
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

        {/* Designation & Optional Employee ID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="teacher-designation"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.designationLabel[lang]}
            </label>
            <select
              id="teacher-designation"
              value={designation}
              onChange={(e) => {
                setDesignation(e.target.value);
                clearError('designation');
              }}
              className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
            >
              <option value="">{copy.designationPlaceholder[lang]}</option>
              {siteContent.auth.designationOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[lang]}
                </option>
              ))}
            </select>
            {fieldErrors.designation && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.designation}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="teacher-employee-id"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.employeeIdLabel[lang]}
            </label>
            <input
              id="teacher-employee-id"
              type="text"
              maxLength={40}
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder={copy.employeeIdPlaceholder[lang]}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
            />
          </div>
        </div>

        {/* Subject(s) taught */}
        <div>
          <label
            htmlFor="teacher-subjects"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.subjectsLabel[lang]}
          </label>
          <input
            id="teacher-subjects"
            type="text"
            maxLength={200}
            value={subjects}
            onChange={(e) => {
              setSubjects(e.target.value);
              clearError('subjects');
            }}
            placeholder={copy.subjectsPlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.subjects && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.subjects}
            </p>
          )}
        </div>

        {/* Classes taught (multi-select) */}
        <div>
          <span className="block text-xs font-medium text-zinc-300 mb-1">
            {copy.classesLabel[lang]}
          </span>
          <p className="text-[11px] text-zinc-500 mb-2">{copy.classesHint[lang]}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {siteContent.auth.classOptions.map((opt) => {
              const selected = classes.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleClassOption(opt.value)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                    selected
                      ? 'bg-[#D4F53C] text-[#0B0B0C] border-[#D4F53C]'
                      : 'bg-white/5 text-zinc-300 border-white/15 hover:border-white/35'
                  }`}
                >
                  {opt.label[lang]}
                </button>
              );
            })}
          </div>
          {fieldErrors.classes && (
            <p className="mt-1.5 text-xs text-rose-400" role="alert">
              {fieldErrors.classes}
            </p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="teacher-phone"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.phoneLabel[lang]}
          </label>
          <input
            id="teacher-phone"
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
          <p className="mt-1 text-[11px] text-zinc-500">
            {studentCopy.phoneHint[lang]}
          </p>
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="teacher-email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.emailLabel[lang]}
          </label>
          <input
            id="teacher-email"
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
              htmlFor="teacher-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.passwordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="teacher-password"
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
              htmlFor="teacher-confirm-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.confirmPasswordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="teacher-confirm-password"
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
          {submitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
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
