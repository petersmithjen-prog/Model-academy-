import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Plus, ShieldOff, Trash2 } from 'lucide-react';
import { siteContent } from '../../content';
import {
  isValidBangladeshPhone,
  mapAuthError,
  updateGuardianProfile,
  updateStudentProfile,
  updateTeacherProfile,
  type GuardianChildInput,
} from '../../services/authService';
import {
  formatRequestDate,
  respondToLinkRequest,
} from '../../services/linkRequestService';
import type {
  GuardianUserProfile,
  Language,
  LinkRequestRecord,
  StudentUserProfile,
  TeacherUserProfile,
  UserProfile,
} from '../../types';

interface ProfileProps {
  uid: string;
  lang: Language;
  profile: StudentUserProfile | GuardianUserProfile | TeacherUserProfile;
  approvedGuardians?: LinkRequestRecord[];
  onProfileUpdated: (updated: UserProfile) => void;
}

type FieldKey =
  | 'name'
  | 'phone'
  | 'roll'
  | 'studentId'
  | 'studentClass'
  | 'section'
  | 'designation'
  | 'subjects'
  | 'classes';

type ChildFieldKey = 'name' | 'roll' | 'studentId' | 'studentClass' | 'section';

export function Profile({
  uid,
  lang,
  profile,
  approvedGuardians = [],
  onProfileUpdated,
}: ProfileProps) {
  const copy = siteContent.auth.profile;
  const studentCopy = siteContent.auth.studentSignup;
  const guardianCopy = siteContent.auth.guardianSignup;
  const teacherCopy = siteContent.auth.teacherSignup;
  const linkCopy = siteContent.auth.linkFlow;
  const errs = siteContent.auth.errors;

  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);

  // Student
  const [roll, setRoll] = useState(
    profile.role === 'student' ? profile.roll : ''
  );
  const [studentId, setStudentId] = useState(
    profile.role === 'student' ? profile.studentId : ''
  );
  const [studentClass, setStudentClass] = useState(
    profile.role === 'student' ? profile.class : ''
  );
  const [section, setSection] = useState(
    profile.role === 'student' ? profile.section : ''
  );

  // Guardian
  const [children, setChildren] = useState<GuardianChildInput[]>(() =>
    profile.role === 'guardian'
      ? profile.children.map((c) => ({
          name: c.name,
          roll: c.roll,
          studentId: c.studentId,
          studentClass: c.class,
          section: c.section,
        }))
      : []
  );

  // Teacher
  const [designation, setDesignation] = useState(
    profile.role === 'teacher' ? profile.designation : ''
  );
  const [subjects, setSubjects] = useState(
    profile.role === 'teacher' ? profile.subjects : ''
  );
  const [classes, setClasses] = useState<string[]>(
    profile.role === 'teacher' ? profile.classes : []
  );
  const [employeeId, setEmployeeId] = useState(
    profile.role === 'teacher' ? profile.employeeId : ''
  );

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
  const [childErrors, setChildErrors] = useState<
    Record<number, Partial<Record<ChildFieldKey, string>>>
  >({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setName(profile.name);
    setPhone(profile.phone);
    if (profile.role === 'student') {
      setRoll(profile.roll);
      setStudentId(profile.studentId);
      setStudentClass(profile.class);
      setSection(profile.section);
    } else if (profile.role === 'guardian') {
      setChildren(
        profile.children.map((c) => ({
          name: c.name,
          roll: c.roll,
          studentId: c.studentId,
          studentClass: c.class,
          section: c.section,
        }))
      );
    } else if (profile.role === 'teacher') {
      setDesignation(profile.designation);
      setSubjects(profile.subjects);
      setClasses(profile.classes);
      setEmployeeId(profile.employeeId);
    }
  }, [profile]);

  const markDirty = () => {
    if (saved) setSaved(false);
    if (formError) setFormError(null);
  };

  const clearError = (key: FieldKey) => {
    markDirty();
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const clearChildError = (index: number, key: ChildFieldKey) => {
    markDirty();
    if (childErrors[index]?.[key]) {
      setChildErrors((prev) => ({
        ...prev,
        [index]: { ...prev[index], [key]: undefined },
      }));
    }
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

  const handleAddChild = () => {
    if (children.length >= 6) return;
    markDirty();
    setChildren((prev) => [
      ...prev,
      { name: '', roll: '', studentId: '', studentClass: '', section: '' },
    ]);
  };

  const handleRemoveChild = (index: number) => {
    if (children.length <= 1) return;
    markDirty();
    setChildren((prev) => prev.filter((_, idx) => idx !== index));
    setChildErrors({});
  };

  const toggleClassOption = (value: string) => {
    setClasses((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
    clearError('classes');
  };

  const validate = (): boolean => {
    const next: Partial<Record<FieldKey, string>> = {};
    const nextChildren: Record<number, Partial<Record<ChildFieldKey, string>>> = {};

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

    if (profile.role === 'student') {
      if (!roll.trim()) next.roll = errs.required[lang];
      if (!studentId.trim()) next.studentId = errs.required[lang];
      if (!studentClass) next.studentClass = errs.required[lang];
      if (!section) next.section = errs.required[lang];
    } else if (profile.role === 'guardian') {
      children.forEach((child, idx) => {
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
    } else if (profile.role === 'teacher') {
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
    setFormError(null);
    setSaved(false);
    if (!validate()) return;

    setSubmitting(true);
    try {
      let updated: UserProfile;
      if (profile.role === 'student') {
        updated = await updateStudentProfile(uid, profile, {
          name,
          roll,
          studentId,
          studentClass,
          section,
          phone,
        });
      } else if (profile.role === 'guardian') {
        updated = await updateGuardianProfile(uid, profile, {
          name,
          phone,
          children,
        });
      } else {
        updated = await updateTeacherProfile(uid, profile, {
          name,
          phone,
          designation,
          subjects,
          classes,
          employeeId,
        });
      }
      onProfileUpdated(updated);
      setSaved(true);
    } catch (error) {
      setFormError(mapAuthError(error, lang));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <h2 className="text-xl sm:text-2xl font-light tracking-tight text-white">
          {copy.title[lang]}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-zinc-400">
          {copy.subtitle[lang]}
        </p>
      </div>

      {/* Email (Read-only for all roles) */}
      <div>
        <label
          htmlFor="profile-email"
          className="block text-xs font-medium text-zinc-300 mb-1.5"
        >
          {studentCopy.emailLabel[lang]}
        </label>
        <input
          id="profile-email"
          type="email"
          readOnly
          value={profile.email}
          className="w-full rounded-xl bg-white/[0.03] border border-white/10 px-4 py-2.5 text-sm text-zinc-400 cursor-not-allowed focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-zinc-500">
          {copy.emailReadOnlyNote[lang]}
        </p>
      </div>

      {/* Name & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {profile.role === 'guardian'
              ? guardianCopy.nameLabel[lang]
              : studentCopy.nameLabel[lang]}
          </label>
          <input
            id="profile-name"
            type="text"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearError('name');
            }}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs font-medium text-zinc-300 mb-1.5"
          >
            {studentCopy.phoneLabel[lang]}
          </label>
          <input
            id="profile-phone"
            type="tel"
            inputMode="numeric"
            maxLength={11}
            value={phone}
            onChange={(e) => {
              setPhone(e.target.value);
              clearError('phone');
            }}
            placeholder={studentCopy.phonePlaceholder[lang]}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white tabular-nums placeholder:text-zinc-500 focus:border-[#D4F53C] focus:outline-none"
          />
          {fieldErrors.phone && (
            <p className="mt-1 text-xs text-rose-400" role="alert">
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Student Editable Fields */}
      {profile.role === 'student' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="profile-class"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {studentCopy.classLabel[lang]}
              </label>
              <select
                id="profile-class"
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
                htmlFor="profile-section"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {studentCopy.sectionLabel[lang]}
              </label>
              <select
                id="profile-section"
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
                htmlFor="profile-roll"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {studentCopy.rollLabel[lang]}
              </label>
              <input
                id="profile-roll"
                type="text"
                maxLength={30}
                value={roll}
                onChange={(e) => {
                  setRoll(e.target.value);
                  clearError('roll');
                }}
                className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
              />
              {fieldErrors.roll && (
                <p className="mt-1 text-xs text-rose-400" role="alert">
                  {fieldErrors.roll}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-student-id"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {studentCopy.studentIdLabel[lang]}
              </label>
              <input
                id="profile-student-id"
                type="text"
                maxLength={40}
                value={studentId}
                onChange={(e) => {
                  setStudentId(e.target.value);
                  clearError('studentId');
                }}
                className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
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

      {/* Guardian Editable Children */}
      {profile.role === 'guardian' && (
        <div className="pt-2 border-t border-white/10 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-300">
              {siteContent.auth.welcome.childrenLabel[lang]} ({children.length})
            </span>
            {children.length < 6 ? (
              <button
                type="button"
                onClick={handleAddChild}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D4F53C]/60 text-xs font-medium text-[#D4F53C] hover:bg-[#D4F53C]/10 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.addChild[lang]}</span>
              </button>
            ) : (
              <span className="text-[11px] text-zinc-500">
                {copy.maxChildrenNote[lang]}
              </span>
            )}
          </div>

          <div className="space-y-3.5">
            {children.map((child, idx) => {
              const errsForChild = childErrors[idx] ?? {};
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#D4F53C]">
                      {guardianCopy.childHeadingPrefix[lang]} {idx + 1}
                    </span>
                    {children.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveChild(idx)}
                        className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{copy.removeChild[lang]}</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`profile-child-name-${idx}`}
                      className="block text-xs font-medium text-zinc-300 mb-1"
                    >
                      {guardianCopy.childNameLabel[lang]}
                    </label>
                    <input
                      id={`profile-child-name-${idx}`}
                      type="text"
                      maxLength={120}
                      value={child.name}
                      onChange={(e) =>
                        updateChildField(idx, 'name', e.target.value)
                      }
                      className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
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
                        htmlFor={`profile-child-class-${idx}`}
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        {studentCopy.classLabel[lang]}
                      </label>
                      <select
                        id={`profile-child-class-${idx}`}
                        value={child.studentClass}
                        onChange={(e) =>
                          updateChildField(idx, 'studentClass', e.target.value)
                        }
                        className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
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
                        htmlFor={`profile-child-section-${idx}`}
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        {studentCopy.sectionLabel[lang]}
                      </label>
                      <select
                        id={`profile-child-section-${idx}`}
                        value={child.section}
                        onChange={(e) =>
                          updateChildField(idx, 'section', e.target.value)
                        }
                        className="w-full rounded-xl bg-[#191A1E] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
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
                        htmlFor={`profile-child-roll-${idx}`}
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        {studentCopy.rollLabel[lang]}
                      </label>
                      <input
                        id={`profile-child-roll-${idx}`}
                        type="text"
                        maxLength={30}
                        value={child.roll}
                        onChange={(e) =>
                          updateChildField(idx, 'roll', e.target.value)
                        }
                        className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
                      />
                      {errsForChild.roll && (
                        <p className="mt-1 text-xs text-rose-400" role="alert">
                          {errsForChild.roll}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`profile-child-id-${idx}`}
                        className="block text-xs font-medium text-zinc-300 mb-1"
                      >
                        {studentCopy.studentIdLabel[lang]}
                      </label>
                      <input
                        id={`profile-child-id-${idx}`}
                        type="text"
                        maxLength={40}
                        value={child.studentId}
                        onChange={(e) =>
                          updateChildField(idx, 'studentId', e.target.value)
                        }
                        className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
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
        </div>
      )}

      {/* Teacher Editable Fields */}
      {profile.role === 'teacher' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="profile-designation"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {teacherCopy.designationLabel[lang]}
              </label>
              <select
                id="profile-designation"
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
                htmlFor="profile-employee-id"
                className="block text-xs font-medium text-zinc-300 mb-1.5"
              >
                {teacherCopy.employeeIdLabel[lang]}
              </label>
              <input
                id="profile-employee-id"
                type="text"
                maxLength={40}
                value={employeeId}
                onChange={(e) => {
                  setEmployeeId(e.target.value);
                  markDirty();
                }}
                className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-subjects"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              {teacherCopy.subjectsLabel[lang]}
            </label>
            <input
              id="profile-subjects"
              type="text"
              maxLength={200}
              value={subjects}
              onChange={(e) => {
                setSubjects(e.target.value);
                clearError('subjects');
              }}
              className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-2.5 text-sm text-white focus:border-[#D4F53C] focus:outline-none"
            />
            {fieldErrors.subjects && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {fieldErrors.subjects}
              </p>
            )}
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-300 mb-1.5">
              {teacherCopy.classesLabel[lang]}
            </span>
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

      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
        >
          {formError}
        </div>
      )}

      {saved && (
        <div
          role="status"
          className="rounded-xl border border-[#D4F53C]/40 bg-[#D4F53C]/10 px-4 py-3 text-xs sm:text-sm text-[#D4F53C] flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{copy.savedMessage[lang]}</span>
        </div>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="px-7 py-3 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-sm font-medium hover:bg-[#e1fa67] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {submitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{submitting ? copy.savingButton[lang] : copy.saveButton[lang]}</span>
        </button>
      </div>
    </form>

    {profile.role === 'student' && (
      <section
        aria-labelledby="student-my-guardians-heading"
        className="mt-8 pt-6 border-t border-white/10 space-y-4"
      >
        <div>
          <h3
            id="student-my-guardians-heading"
            className="text-lg sm:text-xl font-light tracking-tight text-white"
          >
            {linkCopy.myGuardiansTitle[lang]}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-zinc-400">
            {linkCopy.myGuardiansSubtitle[lang]}
          </p>
        </div>

        {revokeError && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-200"
          >
            {revokeError}
          </div>
        )}

        {approvedGuardians.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-xs sm:text-sm text-zinc-400">
            {linkCopy.noGuardiansMessage[lang]}
          </div>
        ) : (
          <div className="space-y-3">
            {approvedGuardians.map((guardianReq) => {
              const isRevoking = revokingId === guardianReq.id;
              const approvedDate = formatRequestDate(
                guardianReq.updatedAt ?? guardianReq.createdAt,
                lang
              );

              return (
                <div
                  key={guardianReq.id}
                  className="rounded-2xl border border-white/15 bg-white/[0.03] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm sm:text-base font-medium text-white">
                      {guardianReq.guardianName}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                      {linkCopy.phoneLabel[lang]}: {guardianReq.guardianPhone}
                      {approvedDate
                        ? ` · ${linkCopy.approvedSinceLabel[lang]}: ${approvedDate}`
                        : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={revokingId !== null}
                    onClick={async () => {
                      setRevokeError(null);
                      setRevokingId(guardianReq.id);
                      try {
                        await respondToLinkRequest(guardianReq, 'revoked');
                      } catch (error) {
                        setRevokeError(mapAuthError(error, lang));
                      } finally {
                        setRevokingId(null);
                      }
                    }}
                    className="shrink-0 px-4 py-2 rounded-full border border-rose-500/40 bg-rose-500/10 text-rose-200 text-xs font-medium hover:bg-rose-500/20 hover:border-rose-400 transition-colors inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C]"
                  >
                    {isRevoking ? (
                      <Loader2
                        className="w-3.5 h-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <ShieldOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isRevoking
                        ? linkCopy.removingAccessButton[lang]
                        : linkCopy.removeAccessButton[lang]}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    )}
    </>
  );
}
