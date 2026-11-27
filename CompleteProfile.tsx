import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { siteContent } from '../../content';
import {
  completeGoogleGuardianProfile,
  completeGoogleStudentProfile,
  completeGoogleTeacherProfile,
  isValidBangladeshPhone,
  isValidEmail,
  logoutUser,
  mapAuthError,
  type GuardianChildInput,
} from '../../services/authService';
import type { Language, UserProfile } from '../../types';

interface CompleteProfileProps {
  lang: Language;
  user: User;
  onComplete: (profile: UserProfile) => void;
  onSignedOut: () => void;
}

type SelectableRole = 'student' | 'teacher' | 'guardian';

type FieldKey =
  | 'name'
  | 'email'
  | 'phone'
  | 'roll'
  | 'studentId'
  | 'studentClass'
  | 'section'
  | 'designation'
  | 'subjects'
  | 'classes';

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

export function CompleteProfile({
  lang,
  user,
  onComplete,
  onSignedOut,
}: CompleteProfileProps) {
  const copy = siteContent.auth.completeProfile;
  const studentCopy = siteContent.auth.studentSignup;
  const guardianCopy = siteContent.auth.guardianSignup;
  const teacherCopy = siteContent.auth.teacherSignup;
  const choiceCopy = siteContent.auth.signupChoice;
  const roles = siteContent.auth.roles;
  const errs = siteContent.auth.errors;

  const [selectedRole, setSelectedRole] = useState<SelectableRole | null>(null);

  // Common fields
  const [name, setName] = useState(user.displayName ?? '');
  const [email, setEmail] = useState(user.email ?? '');
  const [phone, setPhone] = useState('');

  // Student fields
  const [roll, setRoll] = useState('');
  const [studentId, setStudentId] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [section, setSection] = useState('');

  // Guardian fields
  const [childrenCount, setChildrenCount] = useState<1 | 2 | 3 | 4>(1);
  const [children, setChildren] = useState<GuardianChildInput[]>([
    createEmptyChild(),
  ]);

  // Teacher fields
  const [designation, setDesignation] = useState('');
  const [subjects, setSubjects] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [employeeId, setEmployeeId] = useState('');

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
  const [childErrors, setChildErrors] = useState<
    Record<number, Partial<Record<ChildFieldKey, string>>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const clearError = (key: FieldKey) => {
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

  const handleSelectRole = (role: SelectableRole) => {
    setSelectedRole(role);
    setFieldErrors({});
    setChildErrors({});
    setFormError(null);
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

  const toggleClassOption = (value: string) => {
    setClasses((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
    clearError('classes');
  };

  const handleSignOut = async () => {
    await logoutUser();
    onSignedOut();
  };

  const validate = (): boolean => {
    const next: Partial<Record<FieldKey, string>> = {};
    const nextChildren: Record<number, Partial<Record<ChildFieldKey, string>>> = {};

    if (!name.trim()) {
      next.name = errs.required[lang];
    } else if (name.trim().length < 2) {
      next.name = errs.nameTooShort[lang];
    }

    if (!email.trim()) {
      next.email = errs.required[lang];
    } else if (!isValidEmail(email)) {
      next.email = errs.invalidEmail[lang];
    }

    if (!phone.trim()) {
      next.phone = errs.required[lang];
    } else if (!isValidBangladeshPhone(phone)) {
      next.phone = errs.invalidBdPhone[lang];
    }

    if (selectedRole === 'student') {
      if (!roll.trim()) next.roll = errs.required[lang];
      if (!studentId.trim()) next.studentId = errs.required[lang];
      if (!studentClass) next.studentClass = errs.required[lang];
      if (!section) next.section = errs.required[lang];
    } else if (selectedRole === 'guardian') {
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
    } else if (selectedRole === 'teacher') {
      if (!designation) next.designation = errs.required[lang];
      if (!subjects.trim()) next.subjects = errs.required[lang];
      if (classes.length === 0) next.classes = errs.selectAtLeastOneClass[lang];
    }

    setFieldErrors(next);
    setChildErrors(nextChildren);
    return (
      Object.keys(next).length === 0 &&
      Object.keys(nextChildren).length === 0
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      let profile: UserProfile;
      if (selectedRole === 'student') {
        profile = await completeGoogleStudentProfile(user, {
          name,
          roll,
          studentId,
          studentClass,
          section,
          phone,
          email,
        });
      } else if (selectedRole === 'guardian') {
        profile = await completeGoogleGuardianProfile(user, {
          name,
          phone,
          email,
          children: children.slice(0, childrenCount),
        });
      } else {
        profile = await completeGoogleTeacherProfile(user, {
          name,
          phone,
          email,
          designation,
          subjects,
          classes,
          employeeId,
        });
      }
      setSuccess(true);
      onComplete(profile);
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setSubmitting(false);
    }
  };

  // Role Selection Step First
  if (!selectedRole) {
    const cards: {
      id: SelectableRole;
      icon: typeof GraduationCap;
    }[] = [
      { id: 'student', icon: GraduationCap },
      { id: 'teacher', icon: Users },
      { id: 'guardian', icon: ShieldCheck },
    ];

    return (
      <div>
        <h2
          id="auth-modal-title"
          className="text-2xl sm:text-3xl font-light tracking-tight text-white"
        >
          {copy.title[lang]}
        </h2>
        <p className="mt-1.5 text-sm text-zinc-400 leading-relaxed">
          {copy.subtitle[lang]}
        </p>

        {user.email && (
          <p className="mt-3 text-xs text-zinc-400">
            {copy.signedInAs[lang]}:{' '}
            <span className="text-zinc-200 font-medium">{user.email}</span>
          </p>
        )}

        <p className="mt-6 text-xs font-medium text-zinc-300 tracking-wide">
          {copy.chooseRoleLabel[lang]}
        </p>

        <div className="mt-3 space-y-3">
          {cards.map((card) => {
            const Icon = card.icon;
            const roleCopy = roles[card.id];
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectRole(card.id)}
                className="w-full text-left rounded-2xl border border-white/20 bg-white/[0.04] hover:border-[#D4F53C] hover:bg-[#D4F53C]/[0.06] p-5 flex items-center justify-between gap-4 transition-all group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <span
                    aria-hidden="true"
                    className="w-11 h-11 rounded-xl inline-flex items-center justify-center shrink-0 bg-white/10 text-zinc-200 group-hover:bg-[#D4F53C] group-hover:text-[#0B0B0C] transition-colors"
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-base sm:text-lg font-medium text-white">
                      {roleCopy.title[lang]}
                    </span>
                    <span className="mt-1 block text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      {roleCopy.description[lang]}
                    </span>
                  </div>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-zinc-400 group-hover:text-[#D4F53C] shrink-0"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleSignOut}
            className="text-xs text-zinc-400 hover:text-white underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
          >
            {copy.cancelSignOut[lang]}
          </button>
        </div>
      </div>
    );
  }

  const roleSubtitle =
    selectedRole === 'student'
      ? studentCopy.subtitle[lang]
      : selectedRole === 'guardian'
        ? guardianCopy.subtitle[lang]
        : teacherCopy.subtitle[lang];

  const nameFieldLabel =
    selectedRole === 'guardian'
      ? guardianCopy.nameLabel[lang]
      : studentCopy.nameLabel[lang];

  const successMessage =
    selectedRole === 'student'
      ? studentCopy.success[lang]
      : selectedRole === 'guardian'
        ? guardianCopy.success[lang]
        : teacherCopy.success[lang];

  return (
    <div>
      <button
        type="button"
        onClick={() => setSelectedRole(null)}
        className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition-colors mb-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{choiceCopy.backToChoices[lang]}</span>
      </button>

      <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
        {roles[selectedRole].title[lang]}
      </p>
      <h2
        id="auth-modal-title"
        className="mt-1 text-2xl sm:text-3xl font-light tracking-tight text-white"
      >
        {copy.title[lang]}
      </h2>
      <p className="mt-1.5 text-sm text-zinc-400">{roleSubtitle}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Full Name / Guardian Name */}
        <div>
          <label
            htmlFor="cp-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {nameFieldLabel}
          </label>
          <input
            id="cp-name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            placeholder={studentCopy.namePlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label
            htmlFor="cp-email"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {studentCopy.emailLabel[lang]}
          </label>
          <input
            id="cp-email"
            type="email"
            readOnly={Boolean(user.email)}
            maxLength={160}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearError('email');
            }}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-zinc-300 read-only:opacity-80 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* Student-specific fields */}
        {selectedRole === 'student' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="cp-class"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {studentCopy.classLabel[lang]}
                </label>
                <select
                  id="cp-class"
                  value={studentClass}
                  onChange={(e) => {
                    setStudentClass(e.target.value);
                    clearError('studentClass');
                  }}
                  className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                >
                  <option value="">{studentCopy.classPlaceholder[lang]}</option>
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
                  htmlFor="cp-section"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {studentCopy.sectionLabel[lang]}
                </label>
                <select
                  id="cp-section"
                  value={section}
                  onChange={(e) => {
                    setSection(e.target.value);
                    clearError('section');
                  }}
                  className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                >
                  <option value="">{studentCopy.sectionPlaceholder[lang]}</option>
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="cp-roll"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {studentCopy.rollLabel[lang]}
                </label>
                <input
                  id="cp-roll"
                  type="text"
                  maxLength={30}
                  value={roll}
                  onChange={(e) => {
                    setRoll(e.target.value);
                    clearError('roll');
                  }}
                  placeholder={studentCopy.rollPlaceholder[lang]}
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
                  htmlFor="cp-student-id"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {studentCopy.studentIdLabel[lang]}
                </label>
                <input
                  id="cp-student-id"
                  type="text"
                  maxLength={40}
                  value={studentId}
                  onChange={(e) => {
                    setStudentId(e.target.value);
                    clearError('studentId');
                  }}
                  placeholder={studentCopy.studentIdPlaceholder[lang]}
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                />
                {fieldErrors.studentId && (
                  <p className="mt-1 text-xs text-rose-400" role="alert">
                    {fieldErrors.studentId}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {/* Teacher-specific fields */}
        {selectedRole === 'teacher' && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="cp-designation"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {teacherCopy.designationLabel[lang]}
                </label>
                <select
                  id="cp-designation"
                  value={designation}
                  onChange={(e) => {
                    setDesignation(e.target.value);
                    clearError('designation');
                  }}
                  className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                >
                  <option value="">
                    {teacherCopy.designationPlaceholder[lang]}
                  </option>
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
                  htmlFor="cp-employee-id"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  {teacherCopy.employeeIdLabel[lang]}
                </label>
                <input
                  id="cp-employee-id"
                  type="text"
                  maxLength={40}
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  placeholder={teacherCopy.employeeIdPlaceholder[lang]}
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="cp-subjects"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {teacherCopy.subjectsLabel[lang]}
              </label>
              <input
                id="cp-subjects"
                type="text"
                maxLength={200}
                value={subjects}
                onChange={(e) => {
                  setSubjects(e.target.value);
                  clearError('subjects');
                }}
                placeholder={teacherCopy.subjectsPlaceholder[lang]}
                className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
              />
              {fieldErrors.subjects && (
                <p className="mt-1 text-xs text-rose-400" role="alert">
                  {fieldErrors.subjects}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-zinc-300 mb-1">
                {teacherCopy.classesLabel[lang]}
              </span>
              <p className="text-[11px] text-zinc-500 mb-2">
                {teacherCopy.classesHint[lang]}
              </p>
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
          </>
        )}

        {/* Phone Number */}
        <div>
          <label
            htmlFor="cp-phone"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {studentCopy.phoneLabel[lang]}
          </label>
          <input
            id="cp-phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={11}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError('phone');
            }}
            placeholder={studentCopy.phonePlaceholder[lang]}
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

        {/* Guardian-specific children selector & blocks */}
        {selectedRole === 'guardian' && (
          <>
            <div className="pt-2 border-t border-white/10">
              <span className="block text-xs font-medium text-zinc-300 mb-2">
                {guardianCopy.childrenCountLabel[lang]}
              </span>
              <div
                role="radiogroup"
                aria-label={guardianCopy.childrenCountLabel[lang]}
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

            <div className="space-y-4">
              {children.slice(0, childrenCount).map((child, idx) => {
                const errsForChild = childErrors[idx] ?? {};
                const childNameLabel =
                  childrenCount === 1
                    ? guardianCopy.singleStudentLabel[lang]
                    : guardianCopy.childNameLabel[lang];

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-3.5"
                  >
                    {childrenCount > 1 && (
                      <p className="text-xs font-medium text-[#D4F53C] tracking-wide">
                        {guardianCopy.childHeadingPrefix[lang]} {idx + 1}
                      </p>
                    )}

                    <div>
                      <label
                        htmlFor={`cp-child-name-${idx}`}
                        className="block text-xs font-medium text-zinc-300 mb-1.5"
                      >
                        {childNameLabel}
                      </label>
                      <input
                        id={`cp-child-name-${idx}`}
                        type="text"
                        maxLength={120}
                        value={child.name}
                        onChange={(e) =>
                          updateChildField(idx, 'name', e.target.value)
                        }
                        placeholder={guardianCopy.childNamePlaceholder[lang]}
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
                          htmlFor={`cp-child-class-${idx}`}
                          className="block text-xs font-medium text-zinc-300 mb-1.5"
                        >
                          {studentCopy.classLabel[lang]}
                        </label>
                        <select
                          id={`cp-child-class-${idx}`}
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
                          htmlFor={`cp-child-section-${idx}`}
                          className="block text-xs font-medium text-zinc-300 mb-1.5"
                        >
                          {studentCopy.sectionLabel[lang]}
                        </label>
                        <select
                          id={`cp-child-section-${idx}`}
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
                          htmlFor={`cp-child-roll-${idx}`}
                          className="block text-xs font-medium text-zinc-300 mb-1.5"
                        >
                          {studentCopy.rollLabel[lang]}
                        </label>
                        <input
                          id={`cp-child-roll-${idx}`}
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
                          htmlFor={`cp-child-id-${idx}`}
                          className="block text-xs font-medium text-zinc-300 mb-1.5"
                        >
                          {studentCopy.studentIdLabel[lang]}
                        </label>
                        <input
                          id={`cp-child-id-${idx}`}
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
          </>
        )}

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
            <span>{successMessage}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || success}
          className="w-full py-3.5 px-6 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {submitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{submitting ? copy.submitting[lang] : copy.submit[lang]}</span>
        </button>
      </form>

      <div className="mt-5 text-center">
        <button
          type="button"
          onClick={handleSignOut}
          className="text-xs text-zinc-400 hover:text-white underline cursor-pointer"
        >
          {copy.cancelSignOut[lang]}
        </button>
      </div>
    </div>
  );
}
