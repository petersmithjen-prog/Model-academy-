export type Language = 'en' | 'bn';

export interface LocalizedText {
  en: string;
  bn: string;
}

export interface NavItem {
  id: string;
  href: string;
  label: LocalizedText;
}

export interface HeroSlide {
  id: string;
  /** Add real image path here later (e.g. "/images/hero-1.jpg"). Leave empty for dark gradient placeholder. */
  src: string;
  alt: LocalizedText;
  caption: LocalizedText;
  /** CSS object-position value (e.g. "center 35%") so buildings are not cropped badly on mobile */
  objectPosition?: string;
  /** CSS gradient used when src is empty */
  placeholderGradient: string;
}

export interface StatItem {
  id: string;
  /** Numeric target for animated counter. Set null if text-only (e.g. class range). */
  numericValue: number | null;
  /** Optional suffix after animated number (e.g. "+") */
  suffix?: string;
  /** Fallback or text display when numericValue is null, or formatted display note */
  displayText?: LocalizedText;
  label: LocalizedText;
  note: LocalizedText;
}

export interface AccordionDetailItem {
  title: LocalizedText;
  summary: LocalizedText;
  meta: LocalizedText;
}

export interface ExpandableRow {
  id: 'admissions' | 'academics' | 'results' | 'notices';
  title: LocalizedText;
  subtitle: LocalizedText;
  /** Add real thumbnail path here later. Leave empty for placeholder thumbnail. */
  thumbnailSrc: string;
  thumbnailAlt: LocalizedText;
  placeholderTone: string;
  details: AccordionDetailItem[];
  emptyMessage: LocalizedText;
}

export interface CampusSlide {
  id: string;
  label: LocalizedText;
  caption: LocalizedText;
  /** Add real campus photo path here later. Leave empty for placeholder frame. */
  src: string;
  alt: LocalizedText;
  /** CSS object-position value (e.g. "center 35%") */
  objectPosition?: string;
  placeholderGradient: string;
}

export interface TeacherProfile {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  department: LocalizedText;
  /** Add real portrait photo path here later. Automatically rendered in black-and-white. */
  portraitSrc: string;
  portraitAlt: LocalizedText;
  isHeadTeacher?: boolean;
}

export interface SiteContent {
  school: {
    chipLetters: string;
    logoSrc: string;
    logoAlt: LocalizedText;
    shortName: LocalizedText;
    fullName: LocalizedText;
    location: LocalizedText;
    estdYear: number;
    estdLabel: LocalizedText;
  };
  navigation: NavItem[];
  actions: {
    login: LocalizedText;
    signup: LocalizedText;
    portalTab: LocalizedText;
    languageLabel: LocalizedText;
    menuOpen: LocalizedText;
    menuClose: LocalizedText;
  };
  portalModal: {
    title: LocalizedText;
    heading: LocalizedText;
    message: LocalizedText;
    note: LocalizedText;
    close: LocalizedText;
  };
  hero: {
    headlinePrefix: LocalizedText;
    headlineDot: string;
    subtitle: LocalizedText;
    establishedTag: LocalizedText;
    slideDurationMs: number;
    slides: HeroSlide[];
  };
  about: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    paragraph: LocalizedText;
    secondaryParagraph: LocalizedText;
    welcomeBubble: {
      badgeLabel: LocalizedText;
      title: LocalizedText;
      duration: LocalizedText;
      dismissLabel: LocalizedText;
      modalTitle: LocalizedText;
      modalDescription: LocalizedText;
      videoSrc: string;
    };
  };
  stats: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    items: StatItem[];
  };
  explore: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    expandLabel: LocalizedText;
    collapseLabel: LocalizedText;
    rows: ExpandableRow[];
  };
  campus: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    prevLabel: LocalizedText;
    nextLabel: LocalizedText;
    slides: CampusSlide[];
  };
  teachers: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    subtitle: LocalizedText;
    items: TeacherProfile[];
  };
  contact: {
    sectionLabel: LocalizedText;
    headline: LocalizedText;
    addressLabel: LocalizedText;
    addressValue: LocalizedText;
    phoneLabel: LocalizedText;
    phoneValue: LocalizedText;
    emailLabel: LocalizedText;
    emailValue: LocalizedText;
    officeHoursLabel: LocalizedText;
    officeHoursValue: LocalizedText;
    map: {
      latitude: number;
      longitude: number;
      zoom: number;
      embedSrc: string;
      googleMapsUrl: string;
      directionsUrl: string;
      iframeTitle: LocalizedText;
      cardTitle: LocalizedText;
      cardAddress: LocalizedText;
      getDirectionsLabel: LocalizedText;
      openInMapsLabel: LocalizedText;
      fallbackTitle: LocalizedText;
      fallbackMessage: LocalizedText;
      loadingLabel: LocalizedText;
    };
  };
  footer: {
    tagline: LocalizedText;
    copyright: LocalizedText;
    wordmark: string;
  };
  auth: AuthContent;
}

export type UserRole = 'student' | 'teacher' | 'guardian' | 'admin';

export interface GuardianChild {
  name: string;
  roll: string;
  studentId: string;
  class: string;
  section: string;
  linkStatus: 'pending';
}

export interface StudentUserProfile {
  role: 'student';
  name: string;
  roll: string;
  studentId: string;
  class: string;
  section: string;
  phone: string;
  email: string;
  studentKey?: string;
  createdAt?: unknown;
}

export type LinkRequestStatus = 'pending' | 'approved' | 'rejected' | 'revoked';

export interface LinkRequestRecord {
  id: string;
  guardianUid: string;
  guardianName: string;
  guardianPhone: string;
  studentKey: string;
  status: LinkRequestStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface GradeRule {
  minPercentage: number;
  grade: string;
  gpa: string;
  label: LocalizedText;
}

export interface StudentRosterEntry {
  studentKey: string;
  uid: string;
  name: string;
  roll: string;
  studentId: string;
  class: string;
  section: string;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  studentKey: string;
  studentClass: string;
  studentSection: string;
  date: string;
  status: AttendanceStatus;
  teacherUid: string;
  teacherName: string;
  updatedAt?: unknown;
}

export interface ResultRecord {
  id: string;
  studentKey: string;
  studentClass: string;
  studentSection: string;
  examName: string;
  subject: string;
  marks: number;
  fullMarks: number;
  grade: string;
  teacherUid: string;
  teacherName: string;
  updatedAt?: unknown;
}

export interface TeacherNoteRecord {
  id: string;
  studentKey: string;
  studentClass: string;
  studentSection: string;
  text: string;
  date: string;
  category: string;
  teacherUid: string;
  teacherName: string;
  createdAt?: unknown;
}

export interface HomeworkRecord {
  id: string;
  studentKey: string;
  studentClass: string;
  studentSection: string;
  subject: string;
  text: string;
  dueDate: string;
  teacherUid: string;
  teacherName: string;
  createdAt?: unknown;
}

export interface SchoolNoticeRecord {
  id: string;
  title: string;
  text: string;
  date: string;
  authorUid: string;
  createdAt?: unknown;
}

export interface AdminTeacherItem {
  uid: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  subjects: string;
  classes: string[];
  employeeId: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface GuardianUserProfile {
  role: 'guardian';
  name: string;
  phone: string;
  email: string;
  children: GuardianChild[];
  createdAt?: unknown;
}

export interface TeacherUserProfile {
  role: 'teacher';
  approved: boolean;
  name: string;
  phone: string;
  email: string;
  designation: string;
  subjects: string;
  classes: string[];
  employeeId: string;
  createdAt?: unknown;
}

export interface AdminUserProfile {
  role: 'admin';
  name?: string;
  email?: string;
  createdAt?: unknown;
}

export type UserProfile =
  | StudentUserProfile
  | GuardianUserProfile
  | TeacherUserProfile
  | AdminUserProfile;

export interface SelectOption {
  value: string;
  label: LocalizedText;
}

export interface AuthContent {
  classOptions: SelectOption[];
  sectionOptions: SelectOption[];
  designationOptions: SelectOption[];
  examOptions: SelectOption[];
  noteCategoryOptions: SelectOption[];
  gradingTable: GradeRule[];
  roles: {
    student: {
      title: LocalizedText;
      description: LocalizedText;
    };
    teacher: {
      title: LocalizedText;
      description: LocalizedText;
    };
    guardian: {
      title: LocalizedText;
      description: LocalizedText;
    };
    admin: {
      title: LocalizedText;
    };
  };
  login: {
    title: LocalizedText;
    subtitle: LocalizedText;
    emailLabel: LocalizedText;
    emailPlaceholder: LocalizedText;
    passwordLabel: LocalizedText;
    passwordPlaceholder: LocalizedText;
    submit: LocalizedText;
    submitting: LocalizedText;
    continueWithGoogle: LocalizedText;
    googleLoading: LocalizedText;
    orDivider: LocalizedText;
    forgotPassword: LocalizedText;
    newHere: LocalizedText;
    signupLink: LocalizedText;
    resetTitle: LocalizedText;
    resetSubtitle: LocalizedText;
    resetSubmit: LocalizedText;
    resetSuccess: LocalizedText;
    backToLogin: LocalizedText;
    showPassword: LocalizedText;
    hidePassword: LocalizedText;
  };
  signupChoice: {
    title: LocalizedText;
    subtitle: LocalizedText;
    alreadyHaveAccount: LocalizedText;
    loginLink: LocalizedText;
    backToChoices: LocalizedText;
  };
  studentSignup: {
    title: LocalizedText;
    subtitle: LocalizedText;
    backLabel: LocalizedText;
    nameLabel: LocalizedText;
    namePlaceholder: LocalizedText;
    rollLabel: LocalizedText;
    rollPlaceholder: LocalizedText;
    studentIdLabel: LocalizedText;
    studentIdPlaceholder: LocalizedText;
    classLabel: LocalizedText;
    classPlaceholder: LocalizedText;
    sectionLabel: LocalizedText;
    sectionPlaceholder: LocalizedText;
    phoneLabel: LocalizedText;
    phonePlaceholder: LocalizedText;
    phoneHint: LocalizedText;
    emailLabel: LocalizedText;
    emailPlaceholder: LocalizedText;
    passwordLabel: LocalizedText;
    passwordPlaceholder: LocalizedText;
    confirmPasswordLabel: LocalizedText;
    confirmPasswordPlaceholder: LocalizedText;
    submit: LocalizedText;
    submitting: LocalizedText;
    success: LocalizedText;
    alreadyHaveAccount: LocalizedText;
    loginLink: LocalizedText;
  };
  guardianSignup: {
    title: LocalizedText;
    subtitle: LocalizedText;
    backLabel: LocalizedText;
    nameLabel: LocalizedText;
    namePlaceholder: LocalizedText;
    phoneLabel: LocalizedText;
    phonePlaceholder: LocalizedText;
    emailLabel: LocalizedText;
    emailPlaceholder: LocalizedText;
    passwordLabel: LocalizedText;
    passwordPlaceholder: LocalizedText;
    confirmPasswordLabel: LocalizedText;
    confirmPasswordPlaceholder: LocalizedText;
    childrenCountLabel: LocalizedText;
    childHeadingPrefix: LocalizedText;
    singleStudentLabel: LocalizedText;
    childNameLabel: LocalizedText;
    childNamePlaceholder: LocalizedText;
    submit: LocalizedText;
    submitting: LocalizedText;
    success: LocalizedText;
    alreadyHaveAccount: LocalizedText;
    loginLink: LocalizedText;
  };
  teacherSignup: {
    title: LocalizedText;
    subtitle: LocalizedText;
    backLabel: LocalizedText;
    nameLabel: LocalizedText;
    namePlaceholder: LocalizedText;
    phoneLabel: LocalizedText;
    phonePlaceholder: LocalizedText;
    emailLabel: LocalizedText;
    emailPlaceholder: LocalizedText;
    passwordLabel: LocalizedText;
    passwordPlaceholder: LocalizedText;
    confirmPasswordLabel: LocalizedText;
    confirmPasswordPlaceholder: LocalizedText;
    designationLabel: LocalizedText;
    designationPlaceholder: LocalizedText;
    subjectsLabel: LocalizedText;
    subjectsPlaceholder: LocalizedText;
    classesLabel: LocalizedText;
    classesHint: LocalizedText;
    employeeIdLabel: LocalizedText;
    employeeIdPlaceholder: LocalizedText;
    submit: LocalizedText;
    submitting: LocalizedText;
    success: LocalizedText;
    alreadyHaveAccount: LocalizedText;
    loginLink: LocalizedText;
  };
  completeProfile: {
    title: LocalizedText;
    subtitle: LocalizedText;
    chooseRoleLabel: LocalizedText;
    submit: LocalizedText;
    submitting: LocalizedText;
    cancelSignOut: LocalizedText;
    signedInAs: LocalizedText;
  };
  welcome: {
    greetingPrefix: LocalizedText;
    roleLabel: LocalizedText;
    comingSoonNote: LocalizedText;
    pendingApprovalTitle: LocalizedText;
    pendingApprovalMessage: LocalizedText;
    classLabel: LocalizedText;
    sectionLabel: LocalizedText;
    rollLabel: LocalizedText;
    studentIdLabel: LocalizedText;
    phoneLabel: LocalizedText;
    emailLabel: LocalizedText;
    designationLabel: LocalizedText;
    subjectsLabel: LocalizedText;
    classesLabel: LocalizedText;
    employeeIdLabel: LocalizedText;
    childrenLabel: LocalizedText;
    linkStatusPending: LocalizedText;
    overviewTab: LocalizedText;
    profileTab: LocalizedText;
    logout: LocalizedText;
    loggingOut: LocalizedText;
    backToSite: LocalizedText;
    portalButtonLabel: LocalizedText;
  };
  profile: {
    title: LocalizedText;
    subtitle: LocalizedText;
    emailReadOnlyNote: LocalizedText;
    addChild: LocalizedText;
    removeChild: LocalizedText;
    maxChildrenNote: LocalizedText;
    saveButton: LocalizedText;
    savingButton: LocalizedText;
    savedMessage: LocalizedText;
  };
  linkFlow: {
    myChildrenTitle: LocalizedText;
    myChildrenSubtitle: LocalizedText;
    statusNotSent: LocalizedText;
    statusPending: LocalizedText;
    statusApproved: LocalizedText;
    statusRejected: LocalizedText;
    statusRevoked: LocalizedText;
    sendRequestButton: LocalizedText;
    resendRequestButton: LocalizedText;
    sendingRequest: LocalizedText;
    requestSentMessage: LocalizedText;
    rejectedCooldownNote: LocalizedText;
    dailyLimitReached: LocalizedText;
    alreadyOpenRequest: LocalizedText;
    dailyQuotaLabel: LocalizedText;
    requestsTab: LocalizedText;
    bellAriaLabel: LocalizedText;
    requestsTitle: LocalizedText;
    requestsSubtitle: LocalizedText;
    noRequestsMessage: LocalizedText;
    requestConsentTemplate: LocalizedText;
    phoneLabel: LocalizedText;
    dateLabel: LocalizedText;
    acceptButton: LocalizedText;
    rejectButton: LocalizedText;
    processingButton: LocalizedText;
    myGuardiansTitle: LocalizedText;
    myGuardiansSubtitle: LocalizedText;
    noGuardiansMessage: LocalizedText;
    removeAccessButton: LocalizedText;
    removingAccessButton: LocalizedText;
    approvedSinceLabel: LocalizedText;
  };
  adminPanel: {
    title: LocalizedText;
    subtitle: LocalizedText;
    openButton: LocalizedText;
    teachersTab: LocalizedText;
    linkRequestsTab: LocalizedText;
    noticesTab: LocalizedText;
    pendingHeading: LocalizedText;
    approvedHeading: LocalizedText;
    noPendingTeachers: LocalizedText;
    noApprovedTeachers: LocalizedText;
    approveButton: LocalizedText;
    rejectButton: LocalizedText;
    approvedBadge: LocalizedText;
    pendingBadge: LocalizedText;
    linksHeading: LocalizedText;
    noLinkRequests: LocalizedText;
    studentKeyLabel: LocalizedText;
    overrideApprove: LocalizedText;
    overrideReject: LocalizedText;
    noticesHeading: LocalizedText;
    noticeTitleLabel: LocalizedText;
    noticeTitlePlaceholder: LocalizedText;
    noticeTextLabel: LocalizedText;
    noticeTextPlaceholder: LocalizedText;
    noticeDateLabel: LocalizedText;
    postNoticeButton: LocalizedText;
    postingNotice: LocalizedText;
    deleteNoticeButton: LocalizedText;
    noNotices: LocalizedText;
    savedMessage: LocalizedText;
    loadingMessage: LocalizedText;
  };
  teacherPanel: {
    title: LocalizedText;
    subtitle: LocalizedText;
    openButton: LocalizedText;
    selectClassLabel: LocalizedText;
    selectSectionLabel: LocalizedText;
    studentsCountLabel: LocalizedText;
    noClassesAssigned: LocalizedText;
    noStudentsInSection: LocalizedText;
    attendanceTab: LocalizedText;
    resultsTab: LocalizedText;
    notesTab: LocalizedText;
    homeworkTab: LocalizedText;
    dateLabel: LocalizedText;
    markAllPresent: LocalizedText;
    presentLabel: LocalizedText;
    absentLabel: LocalizedText;
    lateLabel: LocalizedText;
    saveAttendance: LocalizedText;
    examLabel: LocalizedText;
    subjectLabel: LocalizedText;
    subjectPlaceholder: LocalizedText;
    defaultFullMarksLabel: LocalizedText;
    marksLabel: LocalizedText;
    fullMarksLabel: LocalizedText;
    gradeLabel: LocalizedText;
    saveResults: LocalizedText;
    invalidMarksError: LocalizedText;
    selectStudentLabel: LocalizedText;
    noteCategoryLabel: LocalizedText;
    noteTextLabel: LocalizedText;
    noteTextPlaceholder: LocalizedText;
    saveNote: LocalizedText;
    recentNotesHeading: LocalizedText;
    noNotesYet: LocalizedText;
    homeworkSubjectLabel: LocalizedText;
    homeworkTextLabel: LocalizedText;
    homeworkTextPlaceholder: LocalizedText;
    dueDateLabel: LocalizedText;
    postHomework: LocalizedText;
    recentHomeworkHeading: LocalizedText;
    noHomeworkYet: LocalizedText;
    savingButton: LocalizedText;
    savedMessage: LocalizedText;
    loadingStudents: LocalizedText;
  };
  portalNotices: {
    heading: LocalizedText;
    empty: LocalizedText;
    accessDeniedTitle: LocalizedText;
    accessDeniedMessage: LocalizedText;
  };
  dashboard: {
    backToChildren: LocalizedText;
    viewChildDashboard: LocalizedText;
    accessRemovedTitle: LocalizedText;
    accessRemovedMessage: LocalizedText;
    tabs: {
      overview: LocalizedText;
      results: LocalizedText;
      attendance: LocalizedText;
      notes: LocalizedText;
      homework: LocalizedText;
      notices: LocalizedText;
    };
    overview: {
      todayAttendanceLabel: LocalizedText;
      notMarkedToday: LocalizedText;
      monthAttendanceLabel: LocalizedText;
      monthAttendanceEmpty: LocalizedText;
      attendedSummary: LocalizedText;
      latestResultLabel: LocalizedText;
      latestNoteLabel: LocalizedText;
      viewAllResults: LocalizedText;
    };
    results: {
      selectExamLabel: LocalizedText;
      subjectHeader: LocalizedText;
      marksHeader: LocalizedText;
      fullMarksHeader: LocalizedText;
      gradeHeader: LocalizedText;
      totalLabel: LocalizedText;
      overallGradeLabel: LocalizedText;
      empty: LocalizedText;
    };
    attendance: {
      selectMonthLabel: LocalizedText;
      prevMonth: LocalizedText;
      nextMonth: LocalizedText;
      presentCountLabel: LocalizedText;
      absentCountLabel: LocalizedText;
      lateCountLabel: LocalizedText;
      totalDaysLabel: LocalizedText;
      rateLabel: LocalizedText;
      emptyMonth: LocalizedText;
      weekdaysShort: {
        en: string[];
        bn: string[];
      };
    };
    notes: {
      empty: LocalizedText;
      byTeacherPrefix: LocalizedText;
    };
    homework: {
      duePrefix: LocalizedText;
      empty: LocalizedText;
    };
    notices: {
      empty: LocalizedText;
    };
    loading: LocalizedText;
  };
  errors: {
    required: LocalizedText;
    invalidEmail: LocalizedText;
    passwordMin: LocalizedText;
    passwordsMismatch: LocalizedText;
    invalidBdPhone: LocalizedText;
    nameTooShort: LocalizedText;
    selectAtLeastOneClass: LocalizedText;
    duplicateStudent: LocalizedText;
    emailInUse: LocalizedText;
    wrongPassword: LocalizedText;
    userNotFound: LocalizedText;
    popupClosed: LocalizedText;
    popupBlocked: LocalizedText;
    tooManyRequests: LocalizedText;
    networkError: LocalizedText;
    emailPasswordDisabled: LocalizedText;
    generic: LocalizedText;
  };
}


