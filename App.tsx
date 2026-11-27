import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { AdminPanel } from './components/auth/AdminPanel';
import { AuthModalShell } from './components/auth/AuthModalShell';
import { CompleteProfile } from './components/auth/CompleteProfile';
import { GuardianSignup } from './components/auth/GuardianSignup';
import { LoginForm } from './components/auth/LoginForm';
import { SignupChoice } from './components/auth/SignupChoice';
import { StudentSignup } from './components/auth/StudentSignup';
import { TeacherPanel } from './components/auth/TeacherPanel';
import { TeacherSignup } from './components/auth/TeacherSignup';
import { WelcomePage } from './components/auth/WelcomePage';
import { CampusSliderSection } from './components/CampusSliderSection';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingPortalControls } from './components/FloatingPortalControls';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InfoAccordionSection } from './components/InfoAccordionSection';
import { PortalModal } from './components/PortalModal';
import { StatsSection } from './components/StatsSection';
import { TeachersSection } from './components/TeachersSection';
import { WelcomeVideoBubble } from './components/WelcomeVideoBubble';
import { siteContent } from './content';
import { auth } from './firebase';
import { fetchUserProfile } from './services/authService';
import type { Language, UserProfile } from './types';

type AuthStep =
  | 'login'
  | 'signup-choice'
  | 'student-signup'
  | 'guardian-signup'
  | 'teacher-signup'
  | 'complete-profile'
  | null;

type AppRoute = '/' | '/admin' | '/teacher';

function normalizePathname(pathname: string): AppRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/admin') return '/admin';
  if (cleaned === '/teacher') return '/teacher';
  return '/';
}

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoBubbleVisible, setVideoBubbleVisible] = useState(true);

  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    normalizePathname(window.location.pathname)
  );
  const currentRouteRef = useRef<AppRoute>(currentRoute);
  currentRouteRef.current = currentRoute;

  const [authStep, setAuthStep] = useState<AuthStep>(null);
  const authStepRef = useRef<AuthStep>(null);
  authStepRef.current = authStep;

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showWelcomeView, setShowWelcomeView] = useState(false);

  const navigateTo = useCallback((route: AppRoute) => {
    if (window.location.pathname !== route) {
      window.history.pushState(null, '', route);
    }
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const resolveAuthenticatedUser = useCallback(
    async (user: User, openPortalAfterLogin: boolean) => {
      const profile = await fetchUserProfile(user.uid);
      if (profile) {
        setUserProfile(profile);
        setAuthStep(null);
        if (openPortalAfterLogin) {
          if (profile.role === 'admin') {
            setShowWelcomeView(false);
            navigateTo('/admin');
          } else if (profile.role === 'teacher' && profile.approved === true) {
            setShowWelcomeView(false);
            navigateTo('/teacher');
          } else {
            setShowWelcomeView(true);
          }
        }
      } else {
        setUserProfile(null);
        setShowWelcomeView(false);
        setAuthStep('complete-profile');
      }
    },
    [navigateTo]
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);

      if (!user) {
        setUserProfile(null);
        setShowWelcomeView(false);
        if (authStepRef.current === 'complete-profile') {
          setAuthStep(null);
        }
        setAuthReady(true);
        return;
      }

      // Skip premature profile lookup while Email/Password signup write is still committing
      if (
        authStepRef.current === 'student-signup' ||
        authStepRef.current === 'guardian-signup' ||
        authStepRef.current === 'teacher-signup'
      ) {
        setAuthReady(true);
        return;
      }

      const wasInAuthFlow = authStepRef.current !== null;
      await resolveAuthenticatedUser(user, wasInAuthFlow);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, [resolveAuthenticatedUser]);

  const handleOpenPortal = (source: 'login' | 'signup' | 'portal' = 'login') => {
    if (firebaseUser && userProfile) {
      if (userProfile.role === 'admin') {
        navigateTo('/admin');
      } else if (userProfile.role === 'teacher' && userProfile.approved === true) {
        navigateTo('/teacher');
      } else {
        setShowWelcomeView(true);
      }
      return;
    }

    if (firebaseUser && !userProfile) {
      setAuthStep('complete-profile');
      return;
    }

    if (source === 'signup') {
      setAuthStep('signup-choice');
    } else {
      setAuthStep('login');
    }
  };

  const handleAuthComplete = async () => {
    const current = auth.currentUser;
    if (!current) return;
    await resolveAuthenticatedUser(current, true);
  };

  const handleSignupSuccess = (profile: UserProfile) => {
    setUserProfile(profile);
    setAuthStep(null);
    setShowWelcomeView(true);
  };

  const handleLoggedOut = () => {
    setUserProfile(null);
    setFirebaseUser(null);
    setShowWelcomeView(false);
    if (currentRouteRef.current !== '/') {
      navigateTo('/');
    }
  };

  // Dedicated /admin and /teacher routes
  if (currentRoute === '/admin' || currentRoute === '/teacher') {
    if (!authReady) {
      return (
        <ErrorBoundary>
          <div
            className={`min-h-[100dvh] bg-[#0B0B0C] text-white flex items-center justify-center ${
              lang === 'bn' ? 'font-bn' : 'font-en'
            }`}
          >
            <Loader2 className="w-6 h-6 animate-spin text-[#D4F53C]" />
          </div>
        </ErrorBoundary>
      );
    }

    if (
      currentRoute === '/admin' &&
      firebaseUser &&
      userProfile?.role === 'admin'
    ) {
      return (
        <ErrorBoundary>
          <MotionConfig reducedMotion="user">
            <AdminPanel
              uid={firebaseUser.uid}
              lang={lang}
              profile={userProfile}
              onToggleLanguage={setLang}
              onBackToSite={() => {
                setShowWelcomeView(false);
                navigateTo('/');
              }}
              onLoggedOut={handleLoggedOut}
            />
          </MotionConfig>
        </ErrorBoundary>
      );
    }

    if (
      currentRoute === '/teacher' &&
      firebaseUser &&
      userProfile?.role === 'teacher'
    ) {
      if (userProfile.approved === true) {
        return (
          <ErrorBoundary>
            <MotionConfig reducedMotion="user">
              <TeacherPanel
                uid={firebaseUser.uid}
                lang={lang}
                profile={userProfile}
                onToggleLanguage={setLang}
                onOpenAccount={() => {
                  setShowWelcomeView(true);
                  navigateTo('/');
                }}
                onBackToSite={() => {
                  setShowWelcomeView(false);
                  navigateTo('/');
                }}
                onLoggedOut={handleLoggedOut}
              />
            </MotionConfig>
          </ErrorBoundary>
        );
      }

      return (
        <ErrorBoundary>
          <MotionConfig reducedMotion="user">
            <WelcomePage
              uid={firebaseUser.uid}
              lang={lang}
              profile={userProfile}
              onToggleLanguage={setLang}
              onBackToSite={() => {
                setShowWelcomeView(false);
                navigateTo('/');
              }}
              onProfileUpdated={setUserProfile}
              onLoggedOut={handleLoggedOut}
            />
          </MotionConfig>
        </ErrorBoundary>
      );
    }

    // Logged in with wrong role OR not logged in
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <div
            className={`min-h-[100dvh] bg-[#0B0B0C] text-white flex items-center justify-center px-4 ${
              lang === 'bn' ? 'font-bn' : 'font-en'
            }`}
          >
            <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#121316] p-7 sm:p-9 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-rose-300">
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{siteContent.auth.portalNotices.accessDeniedTitle[lang]}</span>
              </div>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {siteContent.auth.portalNotices.accessDeniedMessage[lang]}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {!firebaseUser && (
                  <button
                    type="button"
                    onClick={() => setAuthStep('login')}
                    className="px-5 py-2.5 rounded-full bg-[#D4F53C] text-[#0B0B0C] text-xs sm:text-sm font-medium hover:bg-[#e1fa67] transition-colors cursor-pointer"
                  >
                    {siteContent.actions.login[lang]}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowWelcomeView(false);
                    navigateTo('/');
                  }}
                  className="px-5 py-2.5 rounded-full border border-white/25 text-white text-xs sm:text-sm font-medium hover:border-white hover:bg-white/5 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{siteContent.auth.welcome.backToSite[lang]}</span>
                </button>
              </div>
            </div>

            <AuthModalShell
              open={authStep !== null}
              lang={lang}
              onToggleLanguage={setLang}
              onClose={() => setAuthStep(null)}
            >
              {authStep === 'login' && (
                <LoginForm
                  lang={lang}
                  onSwitchToSignup={() => {
                    navigateTo('/');
                    setAuthStep('signup-choice');
                  }}
                  onAuthComplete={handleAuthComplete}
                />
              )}
              {authStep === 'complete-profile' && firebaseUser && (
                <CompleteProfile
                  lang={lang}
                  user={firebaseUser}
                  onComplete={handleSignupSuccess}
                  onSignedOut={() => setAuthStep('login')}
                />
              )}
            </AuthModalShell>
          </div>
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  if (showWelcomeView && firebaseUser && userProfile) {
    return (
      <ErrorBoundary>
        <MotionConfig reducedMotion="user">
          <WelcomePage
            uid={firebaseUser.uid}
            lang={lang}
            profile={userProfile}
            onToggleLanguage={setLang}
            onBackToSite={() => setShowWelcomeView(false)}
            onProfileUpdated={setUserProfile}
            onOpenAdminPanel={() => navigateTo('/admin')}
            onOpenTeacherPanel={() => navigateTo('/teacher')}
            onLoggedOut={handleLoggedOut}
          />
        </MotionConfig>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <div
          className={`min-h-screen bg-[#0B0B0C] text-white ${
            lang === 'bn' ? 'font-bn' : 'font-en'
          }`}
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#D4F53C] focus:text-[#0B0B0C] focus:text-sm focus:font-medium"
          >
            {lang === 'bn' ? 'মূল বিষয়বস্তুতে যান' : 'Skip to main content'}
          </a>

          <Header
            lang={lang}
            isAuthenticated={Boolean(firebaseUser && userProfile)}
            onToggleLanguage={setLang}
            onOpenPortal={handleOpenPortal}
          />

          <main id="main-content">
            {/* 1. Hero */}
            <Hero lang={lang} onOpenPortal={handleOpenPortal} />

            {/* 2. About the school */}
            <AboutSection lang={lang} />

            {/* 3. Stats block */}
            <StatsSection lang={lang} />

            {/* 4. Expandable list rows: Admissions, Academics, Results, Notices */}
            <InfoAccordionSection lang={lang} />

            {/* 5. Campus horizontal slider */}
            <CampusSliderSection lang={lang} />

            {/* 6. Teachers */}
            <TeachersSection lang={lang} />

            {/* 7. Contact */}
            <ContactSection lang={lang} />
          </main>

          {/* 8. Footer */}
          <Footer lang={lang} onOpenPortal={handleOpenPortal} />

          {/* Closable floating Head Teacher welcome video bubble (bottom-left) */}
          <WelcomeVideoBubble
            lang={lang}
            visible={videoBubbleVisible}
            onDismiss={() => setVideoBubbleVisible(false)}
            onOpenVideo={() => setVideoModalOpen(true)}
          />

          {/* Fixed bottom-right lime Login button + right-edge vertical Portal tab */}
          <FloatingPortalControls lang={lang} onOpenPortal={handleOpenPortal} />

          {/* Welcome Video Placeholder Modal */}
          <PortalModal
            lang={lang}
            activeModal={videoModalOpen ? 'welcome-video' : null}
            onClose={() => setVideoModalOpen(false)}
          />

          {/* Auth Modal (Login, Sign Up Choice, Role Sign Ups, Complete Profile) */}
          <AuthModalShell
            open={authStep !== null}
            lang={lang}
            onToggleLanguage={setLang}
            onClose={() => setAuthStep(null)}
          >
            {authStep === 'login' && (
              <LoginForm
                lang={lang}
                onSwitchToSignup={() => setAuthStep('signup-choice')}
                onAuthComplete={handleAuthComplete}
              />
            )}

            {authStep === 'signup-choice' && (
              <SignupChoice
                lang={lang}
                onSelectStudent={() => setAuthStep('student-signup')}
                onSelectTeacher={() => setAuthStep('teacher-signup')}
                onSelectGuardian={() => setAuthStep('guardian-signup')}
                onSwitchToLogin={() => setAuthStep('login')}
              />
            )}

            {authStep === 'student-signup' && (
              <StudentSignup
                lang={lang}
                onBack={() => setAuthStep('signup-choice')}
                onSwitchToLogin={() => setAuthStep('login')}
                onSignupSuccess={handleSignupSuccess}
                onGoogleAuthComplete={handleAuthComplete}
              />
            )}

            {authStep === 'guardian-signup' && (
              <GuardianSignup
                lang={lang}
                onBack={() => setAuthStep('signup-choice')}
                onSwitchToLogin={() => setAuthStep('login')}
                onSignupSuccess={handleSignupSuccess}
                onGoogleAuthComplete={handleAuthComplete}
              />
            )}

            {authStep === 'teacher-signup' && (
              <TeacherSignup
                lang={lang}
                onBack={() => setAuthStep('signup-choice')}
                onSwitchToLogin={() => setAuthStep('login')}
                onSignupSuccess={handleSignupSuccess}
                onGoogleAuthComplete={handleAuthComplete}
              />
            )}

            {authStep === 'complete-profile' && firebaseUser && (
              <CompleteProfile
                lang={lang}
                user={firebaseUser}
                onComplete={handleSignupSuccess}
                onSignedOut={() => {
                  setAuthStep('login');
                }}
              />
            )}
          </AuthModalShell>
        </div>
      </MotionConfig>
    </ErrorBoundary>
  );
}
