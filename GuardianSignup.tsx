import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { siteContent } from '../../content';
import {
  isValidBangladeshPhone,
  isValidEmail,
  loginWithGoogle,
  mapAuthError,
  registerGuardianWithEmail,
  type GuardianChildInput,
} from '../../services/authService';
import type { Language, UserProfile } from '../../types';
import { GoogleButton } from './GoogleButton';

interface GuardianSignupProps {
  lang: Language;
  onBack: () => void;
  onSwitchToLogin: () => void;
  onSignupSuccess: (profile: UserProfile) => void;
  onGoogleAuthComplete: () => void;
}

type ParentFieldKey = 'name' | 'phone' | 'email' | 'password' | 'confirmPassword';
type ChildFieldKey = 'name' | 'roll' | 'studentId' | 'studentClass' | 'section';

function createEmptyChild(): GuardianChildInput {
  return {
    name: '',
    roll: '',
    studentId: '',
    studentClass: '',
    section: '',
  };
}

export function GuardianSignup({
  lang,
  onBack,
  onSwitchToLogin,
  onSignupSuccess,
  onGoogleAuthComplete,
}: GuardianSignupProps) {
  const copy = siteContent.auth.guardianSignup;
  const studentCopy = siteContent.auth.studentSignup;
  const loginCopy = siteContent.auth.login;
  const errs = siteContent.auth.errors;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [childrenCount, setChildrenCount] = useState<1 | 2 | 3 | 4>(1);
  const [children, setChildren] = useState<GuardianChildInput[]>([
    createEmptyChild(),
  ]);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ParentFieldKey, string>>
  >({});
  const [childErrors, setChildErrors] = useState<
    Record<number, Partial<Record<ChildFieldKey, string>>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const clearParentError = (key: ParentFieldKey) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const clearChildError = (index: number, key: ChildFieldKey) => {
    if (childErrors[index]?.[key]) {
      setChildErrors((prev) => ({
        ...prev,
        [index]: { ...prev[index], [key]: undefined },
      }));
    }
  };

  const handleChildrenCountChange = (count: 1 | 2 | 3 | 4) => {
    setChildrenCount(count);
    setChildren((prev) => {
      if (prev.length === count) return prev;
      if (prev.length > count) return prev.slice(0, count);
      const next = [...prev];
      while (next.length < count) {
        next.push(createEmptyChild());
      }
      return next;
    });
    setChildErrors((prev) => {
      const cleaned: Record<number, Partial<Record<ChildFieldKey, string>>> = {};
      for (let i = 0; i < count; i += 1) {
        if (prev[i]) cleaned[i] = prev[i];
      }
      return cleaned;
    });
  };

  const updateChildField = (
    index: number,
    key: ChildFieldKey,
    value: string
  ) => {
    setChildren((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
    );
    clearChildError(index, key);
  };

  const validate = (): boolean => {
    const nextParent: Partial<Record<ParentFieldKey, string>> = {};
    const nextChildren: Record<number, Partial<Record<ChildFieldKey, string>>> = {};

    if (!name.trim()) {
      nextParent.name = errs.required[lang];
    } else if (name.trim().length < 2) {
      nextParent.name = errs.nameTooShort[lang];
    }

    if (!phone.trim()) {
      nextParent.phone = errs.required[lang];
    } else if (!isValidBangladeshPhone(phone)) {
      nextParent.phone = errs.invalidBdPhone[lang];
    }

    if (!email.trim()) {
      nextParent.email = errs.required[lang];
    } else if (!isValidEmail(email)) {
      nextParent.email = errs.invalidEmail[lang];
    }

    if (!password) {
      nextParent.password = errs.required[lang];
    } else if (password.length < 8) {
      nextParent.password = errs.passwordMin[lang];
    }

    if (!confirmPassword) {
      nextParent.confirmPassword = errs.required[lang];
    } else if (password !== confirmPassword) {
      nextParent.confirmPassword = errs.passwordsMismatch[lang];
    }

    children.slice(0, childrenCount).forEach((child, idx) => {
      const cErr: Partial<Record<ChildFieldKey, string>> = {};
      if (!child.name.trim()) {
        cErr.name = errs.required[lang];
      } else if (child.name.trim().length < 2) {
        cErr.name = errs.nameTooShort[lang];
      }
      if (!child.roll.trim()) cErr.roll = errs.required[lang];
      if (!child.studentId.trim()) cErr.studentId = errs.required[lang];
      if (!child.studentClass) cErr.studentClass = errs.required[lang];
      if (!child.section) cErr.section = errs.required[lang];
      if (Object.keys(cErr).length > 0) {
        nextChildren[idx] = cErr;
      }
    });

    setFieldErrors(nextParent);
    setChildErrors(nextChildren);
    return (
      Object.keys(nextParent).length === 0 &&
      Object.keys(nextChildren).length === 0
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      const profile = await registerGuardianWithEmail({
        name,
        phone,
        email,
        password,
        children: children.slice(0, childrenCount),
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
        {/* Guardian Name */}
        <div>
          <label
            htmlFor="guardian-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.nameLabel[lang]}
          </label>
          <input
            id="guardian-name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearParentError('name');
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

        {/* Phone Number */}
        <div>
          <label
            htmlFor="guardian-phone"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.phoneLabel[lang]}
          </label>
          <input
            id="guardian-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearParentError('phone');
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
            htmlFor="guardian-email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {copy.emailLabel[lang]}
          </label>
          <input
            id="guardian-email"
            type="email"
            autoComplete="email"
            maxLength={160}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearParentError('email');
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
              htmlFor="guardian-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.passwordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="guardian-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearParentError('password');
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
              htmlFor="guardian-confirm-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {copy.confirmPasswordLabel[lang]}
            </label>
            <div className="relative">
              <input
                id="guardian-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearParentError('confirmPassword');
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

        {/* How many children study here? */}
        <div className="pt-2 border-t border-white/10">
          <span className="block text-xs font-medium text-zinc-300 mb-2">
            {copy.childrenCountLabel[lang]}
          </span>
          <div
            role="radiogroup"
            aria-label={copy.childrenCountLabel[lang]}
            className="grid grid-cols-4 gap-2"
          >
            {([1, 2, 3, 4] as const).map((count) => {
              const active = childrenCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleChildrenCountChange(count)}
                  className={`py-2 rounded-xl text-sm font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] ${
                    active
                      ? 'bg-[#D4F53C] text-[#0B0B0C] border-[#D4F53C]'
                      : 'bg-white/5 text-zinc-300 border-white/15 hover:border-white/35'
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Child Blocks */}
        <div className="space-y-4">
          {children.slice(0, childrenCount).map((child, idx) => {
            const errsForChild = childErrors[idx] ?? {};
            const nameLabel =
              childrenCount === 1
                ? copy.singleStudentLabel[lang]
                : copy.childNameLabel[lang];

            return (
              <div
                key={idx}
                className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-3.5"
              >
                {childrenCount > 1 && (
                  <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
                    {copy.childHeadingPrefix[lang]} {idx + 1}
                  </p>
                )}

                <div>
                  <label
                    htmlFor={`guardian-child-name-${idx}`}
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    {nameLabel}
                  </label>
                  <input
                    id={`guardian-child-name-${idx}`}
                    type="text"
                    maxLength={120}
                    value={child.name}
                    onChange={(e) =>
                      updateChildField(idx, 'name', e.target.value)
                    }
                    placeholder={copy.childNamePlaceholder[lang]}
                    className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                  />
                  {errsForChild.name && (
                    <p className="mt-1 text-xs text-rose-400" role="alert">
                      {errsForChild.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`guardian-child-class-${idx}`}
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {studentCopy.classLabel[lang]}
                    </label>
                    <select
                      id={`guardian-child-class-${idx}`}
                      value={child.studentClass}
                      onChange={(e) =>
                        updateChildField(idx, 'studentClass', e.target.value)
                      }
                      className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                    >
                      <option value="">
                        {studentCopy.classPlaceholder[lang]}
                      </option>
                      {siteContent.auth.classOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label[lang]}
                        </option>
                      ))}
                    </select>
                    {errsForChild.studentClass && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errsForChild.studentClass}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`guardian-child-section-${idx}`}
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {studentCopy.sectionLabel[lang]}
                    </label>
                    <select
                      id={`guardian-child-section-${idx}`}
                      value={child.section}
                      onChange={(e) =>
                        updateChildField(idx, 'section', e.target.value)
                      }
                      className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                    >
                      <option value="">
                        {studentCopy.sectionPlaceholder[lang]}
                      </option>
                      {siteContent.auth.sectionOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label[lang]}
                        </option>
                      ))}
                    </select>
                    {errsForChild.section && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errsForChild.section}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`guardian-child-roll-${idx}`}
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {studentCopy.rollLabel[lang]}
                    </label>
                    <input
                      id={`guardian-child-roll-${idx}`}
                      type="text"
                      maxLength={30}
                      value={child.roll}
                      onChange={(e) =>
                        updateChildField(idx, 'roll', e.target.value)
                      }
                      placeholder={studentCopy.rollPlaceholder[lang]}
                      className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                    />
                    {errsForChild.roll && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errsForChild.roll}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`guardian-child-id-${idx}`}
                      className="block text-xs font-medium text-zinc-300 mb-1.5"
                    >
                      {studentCopy.studentIdLabel[lang]}
                    </label>
                    <input
                      id={`guardian-child-id-${idx}`}
                      type="text"
                      maxLength={40}
                      value={child.studentId}
                      onChange={(e) =>
                        updateChildField(idx, 'studentId', e.target.value)
                      }
                      placeholder={studentCopy.studentIdPlaceholder[lang]}
                      className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                    />
                    {errsForChild.studentId && (
                      <p className="mt-1 text-xs text-rose-400" role="alert">
                        {errsForChild.studentId}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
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
