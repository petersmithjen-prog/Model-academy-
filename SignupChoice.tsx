import { ArrowRight, GraduationCap, ShieldCheck, Users } from 'lucide-react';
import { siteContent } from '../../content';
import type { Language } from '../../types';

interface SignupChoiceProps {
  lang: Language;
  onSelectStudent: () => void;
  onSelectTeacher: () => void;
  onSelectGuardian: () => void;
  onSwitchToLogin: () => void;
}

export function SignupChoice({
  lang,
  onSelectStudent,
  onSelectTeacher,
  onSelectGuardian,
  onSwitchToLogin,
}: SignupChoiceProps) {
  const copy = siteContent.auth.signupChoice;
  const roles = siteContent.auth.roles;

  const cards: {
    id: 'student' | 'teacher' | 'guardian';
    icon: typeof GraduationCap;
    onClick: () => void;
  }[] = [
    {
      id: 'student',
      icon: GraduationCap,
      onClick: onSelectStudent,
    },
    {
      id: 'teacher',
      icon: Users,
      onClick: onSelectTeacher,
    },
    {
      id: 'guardian',
      icon: ShieldCheck,
      onClick: onSelectGuardian,
    },
  ];

  return (
    <div>
      <h2
        id="auth-modal-title"
        className="text-2xl sm:text-3xl font-light tracking-tight text-white"
      >
        {copy.title[lang]}
      </h2>
      <p className="mt-1.5 text-sm text-zinc-400">{copy.subtitle[lang]}</p>

      <div className="mt-6 space-y-3">
        {cards.map((card) => {
          const Icon = card.icon;
          const roleCopy = roles[card.id];
          return (
            <button
              key={card.id}
              type="button"
              onClick={card.onClick}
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
                className="w-4 h-4 text-zinc-400 group-hover:text-[#D4F53C] group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs sm:text-sm text-zinc-400">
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
