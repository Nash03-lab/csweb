(function () {
  "use strict";

  const MOTIVATIONAL_QUOTES = [
    {
      text: "The title 'CS' before your name is earned in the quiet hours when you keep writing answers even when you feel tired.",
      author: "Future CS Mindset · NASH CS Executive"
    },
    {
      text: "Every section of the Companies Act you master today is a pillar of your authority in the boardroom tomorrow.",
      author: "Corporate Governance Desk · NASLA"
    },
    {
      text: "Success in CS Executive is not about luck on exam day; it is built one written case study and one guideline comparison at a time.",
      author: "NASH CS Executive"
    },
    {
      text: "Governance, compliance, and courage: remember why you started, Future CS. Stay consistent.",
      author: "CS Aspirant Circle"
    },
    {
      text: "Do not just read the question — pick up your pen, structure your provisions, facts, and conclusion, and watch your confidence multiply.",
      author: "Answer Writing Discipline"
    },
    {
      text: "Hard attempts create strong professionals. Every past paper you solve brings you one step closer to clearing Group 1.",
      author: "NASLA Exam Prep"
    },
    {
      text: "Small daily improvements in Company Law, Setting Up of Business, and CAFM create extraordinary results on result day.",
      author: "NASH CS Executive"
    }
  ];

  const STORAGE_KEYS = {
    name: "nash_student_name_v1",
    drafts: "nash_written_answers_v1",
    practiced: "nash_practiced_questions_v1",
    customAttempts: "nash_custom_attempts_v1",
    theme: "nash_theme_v1"
  };

  const state = {
    view: "home", // home | attempts | subjects | questions | section-subjects | summary-categories | summary-chapters | chapter-sections
    selectedAttemptId: null,
    selectedSubjectSlug: null,
    partFilter: "ALL",
    questionSearch: "",
    selectedSummaryCategory: "sections", // sections | forms | caseLaws
    selectedChapterId: null,
    sectionSearch: "",
    selectedCafmChapterId: null,
    cafmSearch: "",
    selectedCafmTheoryChapterId: null,
    cafmTheoryPartFilter: "ALL",
    cafmTheorySearch: "",
    cafmTheoryExpandedIds: new Set(),
    selectedPyqSubjectKey: "jigl",
    selectedJiglChapterId: null,
    jiglAttemptFilter: "ALL",
    jiglSearch: "",
    jiglExpandedIds: new Set(),
    quoteIdx: 0,
    studentName: localStorage.getItem(STORAGE_KEYS.name) || "",
    drafts: loadJson(STORAGE_KEYS.drafts, {}),
    practiced: loadJson(STORAGE_KEYS.practiced, {}),
    customAttempts: loadJson(STORAGE_KEYS.customAttempts, []),
    timerSeconds: 3 * 60 * 60,
    timerInterval: null,
    certGeneratedThisOpen: false,
    chatOpen: false,
    chatBusy: false,
    chatMessages: []
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function getAllAttempts() {
    const base = (window.NASH_QUESTION_BANK && window.NASH_QUESTION_BANK.attempts) || [];
    return [...base, ...state.customAttempts];
  }

  function findAttempt(attemptId) {
    return getAllAttempts().find((a) => a.id === attemptId) || null;
  }

  function findSubject(attempt, slug) {
    if (!attempt) return null;
    return attempt.subjects.find((s) => s.slug === slug) || null;
  }

  function draftKey(attemptId, subjectSlug, qId) {
    return `${attemptId}::${subjectSlug}::${qId}`;
  }

  // DOM References
  const el = {
    cornerBrandBtn: document.getElementById("corner-brand-btn"),
    brandSubtitle: document.getElementById("brand-subtitle"),
    themeToggleBtn: document.getElementById("theme-toggle-btn"),
    themeToggleIcon: document.getElementById("theme-toggle-icon"),
    themeToggleLabel: document.getElementById("theme-toggle-label"),
    cornerNaslaBtn: document.getElementById("corner-nasla-btn"),
    navHomeBtn: document.getElementById("nav-home-btn"),
    navAttemptsBtn: document.getElementById("nav-attempts-btn"),
    navSectionsBtn: document.getElementById("nav-sections-btn"),
    homeGreeting: document.getElementById("home-greeting"),
    homeOpenCertBtn: document.getElementById("home-open-certificate-btn"),
    homeNaslaClickHereBtn: document.getElementById("home-nasla-click-here-btn"),
    homeSectionsClickHereBtn: document.getElementById("home-sections-click-here-btn"),
    featuredQuoteText: document.getElementById("featured-quote-text"),
    featuredQuoteAuthor: document.getElementById("featured-quote-author"),
    shuffleQuoteBtn: document.getElementById("shuffle-quote-btn"),
    quotesGrid: document.getElementById("quotes-grid"),
    exitQuoteBanner: document.getElementById("exit-quote-banner"),
    exitQuoteText: document.getElementById("exit-quote-text"),
    exitQuoteAuthor: document.getElementById("exit-quote-author"),
    exitQuoteClose: document.getElementById("exit-quote-close"),
    views: {
      home: document.getElementById("view-home"),
      "pyq-hub": document.getElementById("view-pyq-hub"),
      "pyq-chapter-subjects": document.getElementById("view-pyq-chapter-subjects"),
      "jigl-pyq-chapters": document.getElementById("view-jigl-pyq-chapters"),
      "jigl-pyq-detail": document.getElementById("view-jigl-pyq-detail"),
      attempts: document.getElementById("view-attempts"),
      subjects: document.getElementById("view-subjects"),
      questions: document.getElementById("view-questions"),
      "section-subjects": document.getElementById("view-section-subjects"),
      "summary-categories": document.getElementById("view-summary-categories"),
      "summary-chapters": document.getElementById("view-summary-chapters"),
      "chapter-sections": document.getElementById("view-chapter-sections"),
      "cafm-categories": document.getElementById("view-cafm-categories"),
      "cafm-chapters": document.getElementById("view-cafm-chapters"),
      "cafm-chapter-detail": document.getElementById("view-cafm-chapter-detail"),
      "cafm-theory-chapters": document.getElementById("view-cafm-theory-chapters"),
      "cafm-theory-detail": document.getElementById("view-cafm-theory-detail")
    },
    pyqHubGrid: document.getElementById("pyq-hub-grid"),
    pyqChapterSubjectsBackBtn: document.getElementById("pyq-chapter-subjects-back-btn"),
    pyqChapterSubjectsGrid: document.getElementById("pyq-chapter-subjects-grid"),
    jiglPyqChaptersBackBtn: document.getElementById("jigl-pyq-chapters-back-btn"),
    jiglChaptersCrumbSubject: document.getElementById("jigl-chapters-crumb-subject"),
    jiglChaptersTitle: document.getElementById("jigl-chapters-title"),
    jiglChaptersSubtitle: document.getElementById("jigl-chapters-subtitle"),
    jiglChaptersDisclaimerWrap: document.getElementById("jigl-chapters-disclaimer-wrap"),
    jiglChaptersDisclaimerBody: document.getElementById("jigl-chapters-disclaimer-body"),
    jiglPyqChaptersGrid: document.getElementById("jigl-pyq-chapters-grid"),
    jiglPyqDetailBackBtn: document.getElementById("jigl-pyq-detail-back-btn"),
    jiglDetailCrumbSubject: document.getElementById("jigl-detail-crumb-subject"),
    jiglPyqCrumbChapter: document.getElementById("jigl-pyq-crumb-chapter"),
    jiglPyqDetailBadge: document.getElementById("jigl-pyq-detail-badge"),
    jiglPyqDetailTitle: document.getElementById("jigl-pyq-detail-title"),
    jiglPyqDetailDesc: document.getElementById("jigl-pyq-detail-desc"),
    jiglPyqSummaryPill: document.getElementById("jigl-pyq-summary-pill"),
    jiglDetailDisclaimerWrap: document.getElementById("jigl-detail-disclaimer-wrap"),
    jiglDetailDisclaimerBody: document.getElementById("jigl-detail-disclaimer-body"),
    jiglPyqSearchInput: document.getElementById("jigl-pyq-search-input"),
    jiglPyqExpandAllBtn: document.getElementById("jigl-pyq-expand-all-btn"),
    jiglPyqCollapseAllBtn: document.getElementById("jigl-pyq-collapse-all-btn"),
    jiglAttemptFilters: document.getElementById("jigl-attempt-filters"),
    jiglPyqQuestionsList: document.getElementById("jigl-pyq-questions-list"),
    sectionSubjectsGrid: document.getElementById("section-subjects-grid"),
    summaryCategoriesGrid: document.getElementById("summary-categories-grid"),
    summaryChaptersCrumbCat: document.getElementById("summary-chapters-crumb-cat"),
    summaryChaptersBackBtn: document.getElementById("summary-chapters-back-btn"),
    summaryChaptersTitle: document.getElementById("summary-chapters-title"),
    summaryChaptersSubtitle: document.getElementById("summary-chapters-subtitle"),
    summaryChaptersGrid: document.getElementById("summary-chapters-grid"),
    detailCrumbCategory: document.getElementById("detail-crumb-category"),
    detailBackChaptersBtn: document.getElementById("detail-back-chapters-btn"),
    detailCategoryBadge: document.getElementById("detail-category-badge"),
    sectionsCrumbSubject: document.getElementById("sections-crumb-subject"),
    sectionsPageTitle: document.getElementById("sections-page-title"),
    sectionsPageDesc: document.getElementById("sections-page-desc"),
    sectionsSummaryPill: document.getElementById("sections-summary-pill"),
    sectionSearchInput: document.getElementById("section-search-input"),
    chapterSectionsList: document.getElementById("chapter-sections-list"),
    cafmCategoriesBackBtn: document.getElementById("cafm-categories-back-btn"),
    cafmCategoriesGrid: document.getElementById("cafm-categories-grid"),
    cafmChaptersBackBtn: document.getElementById("cafm-chapters-back-btn"),
    cafmChaptersGrid: document.getElementById("cafm-chapters-grid"),
    cafmDetailBackBtn: document.getElementById("cafm-detail-back-btn"),
    cafmCrumbChapter: document.getElementById("cafm-crumb-chapter"),
    cafmDetailBadge: document.getElementById("cafm-detail-badge"),
    cafmDetailTitle: document.getElementById("cafm-detail-title"),
    cafmDetailDesc: document.getElementById("cafm-detail-desc"),
    cafmSummaryPill: document.getElementById("cafm-summary-pill"),
    cafmSearchInput: document.getElementById("cafm-search-input"),
    cafmFormulasList: document.getElementById("cafm-formulas-list"),
    cafmTheoryChaptersBackBtn: document.getElementById("cafm-theory-chapters-back-btn"),
    cafmTheoryChaptersGrid: document.getElementById("cafm-theory-chapters-grid"),
    cafmTheoryDetailBackBtn: document.getElementById("cafm-theory-detail-back-btn"),
    cafmTheoryCrumbChapter: document.getElementById("cafm-theory-crumb-chapter"),
    cafmTheoryDetailBadge: document.getElementById("cafm-theory-detail-badge"),
    cafmTheoryDetailTitle: document.getElementById("cafm-theory-detail-title"),
    cafmTheoryDetailDesc: document.getElementById("cafm-theory-detail-desc"),
    cafmTheorySummaryPill: document.getElementById("cafm-theory-summary-pill"),
    cafmTheorySearchInput: document.getElementById("cafm-theory-search-input"),
    cafmTheoryExpandAllBtn: document.getElementById("cafm-theory-expand-all-btn"),
    cafmTheoryCollapseAllBtn: document.getElementById("cafm-theory-collapse-all-btn"),
    cafmTheoryQuestionsList: document.getElementById("cafm-theory-questions-list"),
    attemptsGrid: document.getElementById("attempts-grid"),
    attemptSearchInput: document.getElementById("attempt-search-input"),
    globalSearchResults: document.getElementById("global-search-results"),
    subjectsCrumbAttempt: document.getElementById("subjects-crumb-attempt"),
    subjectsPageTitle: document.getElementById("subjects-page-title"),
    subjectsPageSubtitle: document.getElementById("subjects-page-subtitle"),
    subjectsGrid: document.getElementById("subjects-grid"),
    attemptGuidelinePdfLink: document.getElementById("attempt-guideline-pdf-link"),
    questionsCrumbAttempt: document.getElementById("questions-crumb-attempt"),
    questionsCrumbSubject: document.getElementById("questions-crumb-subject"),
    subjectQpPdfLink: document.getElementById("subject-qp-pdf-link"),
    subjectGaPdfLink: document.getElementById("subject-ga-pdf-link"),
    workspaceAttemptBadge: document.getElementById("workspace-attempt-badge"),
    workspaceSubjectTitle: document.getElementById("workspace-subject-title"),
    workspaceSubjectDesc: document.getElementById("workspace-subject-desc"),
    questionJumpPills: document.getElementById("question-jump-pills"),
    questionFilterInput: document.getElementById("question-filter-input"),
    questionsList: document.getElementById("questions-list"),
    timerDisplay: document.getElementById("timer-display"),
    timerToggleBtn: document.getElementById("timer-toggle-btn"),
    timerResetBtn: document.getElementById("timer-reset-btn"),
    // Certificate Modal
    certModal: document.getElementById("certificate-modal"),
    certModalCloseX: document.getElementById("cert-modal-close-x"),
    certStepInput: document.getElementById("cert-step-input"),
    certStepDisplay: document.getElementById("cert-step-display"),
    nameEntryForm: document.getElementById("name-entry-form"),
    studentNameInput: document.getElementById("student-name-input"),
    certFutureCsName: document.getElementById("cert-future-cs-name"),
    certDateValue: document.getElementById("cert-date-value"),
    certPrintBtn: document.getElementById("cert-print-btn"),
    certEditNameBtn: document.getElementById("cert-edit-name-btn"),
    certComeOutBtn: document.getElementById("cert-come-out-btn"),
    // Upload Modal
    openUploadModalBtn: document.getElementById("open-upload-modal-btn"),
    uploadModal: document.getElementById("upload-modal"),
    uploadModalCloseX: document.getElementById("upload-modal-close-x"),
    uploadAttemptForm: document.getElementById("upload-attempt-form"),
    uploadAttemptName: document.getElementById("upload-attempt-name"),
    uploadSubjectSelect: document.getElementById("upload-subject-select"),
    uploadFileInput: document.getElementById("upload-file-input"),
    uploadStatusMsg: document.getElementById("upload-status-msg"),
    uploadSubmitBtn: document.getElementById("upload-submit-btn"),
    // Chatbot
    chatbotFab: document.getElementById("chatbot-fab"),
    chatbotDrawer: document.getElementById("chatbot-drawer"),
    chatbotCloseBtn: document.getElementById("chatbot-close-btn"),
    chatbotClearBtn: document.getElementById("chatbot-clear-btn"),
    chatbotMessages: document.getElementById("chatbot-messages"),
    chatbotForm: document.getElementById("chatbot-form"),
    chatbotInput: document.getElementById("chatbot-input"),
    chatbotSendBtn: document.getElementById("chatbot-send-btn")
  };

  // Navigation
  function navigateTo(view, opts = {}) {
    state.view = view;
    if (opts.attemptId !== undefined) state.selectedAttemptId = opts.attemptId;
    if (opts.subjectSlug !== undefined) state.selectedSubjectSlug = opts.subjectSlug;

    if (opts.category !== undefined) state.selectedSummaryCategory = opts.category;
    if (opts.chapterId !== undefined) state.selectedChapterId = opts.chapterId;
    if (opts.cafmChapterId !== undefined) state.selectedCafmChapterId = opts.cafmChapterId;
    if (opts.cafmTheoryChapterId !== undefined) state.selectedCafmTheoryChapterId = opts.cafmTheoryChapterId;
    if (opts.pyqSubjectKey !== undefined) state.selectedPyqSubjectKey = opts.pyqSubjectKey;
    if (opts.jiglChapterId !== undefined) state.selectedJiglChapterId = opts.jiglChapterId;

    Object.entries(el.views).forEach(([key, section]) => {
      if (!section) return;
      if (key === view) {
        section.classList.remove("hidden");
        section.classList.add("active");
      } else {
        section.classList.add("hidden");
        section.classList.remove("active");
      }
    });

    el.navHomeBtn.classList.toggle("active", view === "home");
    el.navAttemptsBtn.classList.toggle(
      "active",
      view === "pyq-hub" ||
        view === "pyq-chapter-subjects" ||
        view === "jigl-pyq-chapters" ||
        view === "jigl-pyq-detail" ||
        view === "attempts" ||
        view === "subjects" ||
        view === "questions"
    );
    el.navSectionsBtn.classList.toggle(
      "active",
      view === "section-subjects" ||
        view === "summary-categories" ||
        view === "summary-chapters" ||
        view === "chapter-sections" ||
        view === "cafm-categories" ||
        view === "cafm-chapters" ||
        view === "cafm-chapter-detail" ||
        view === "cafm-theory-chapters" ||
        view === "cafm-theory-detail"
    );

    if (view === "pyq-hub") renderPyqHub();
    if (view === "pyq-chapter-subjects") renderPyqChapterSubjects();
    if (view === "jigl-pyq-chapters") renderJiglPyqChapters();
    if (view === "jigl-pyq-detail") renderJiglPyqDetail();
    if (view === "attempts") renderAttempts();
    if (view === "subjects") renderSubjects();
    if (view === "questions") renderQuestions();
    if (view === "section-subjects") renderSectionSubjects();
    if (view === "summary-categories") renderSummaryCategories();
    if (view === "summary-chapters") renderSummaryChapters();
    if (view === "chapter-sections") renderChapterSections();
    if (view === "cafm-categories") renderCafmCategories();
    if (view === "cafm-chapters") renderCafmChapters();
    if (view === "cafm-chapter-detail") renderCafmChapterDetail();
    if (view === "cafm-theory-chapters") renderCafmTheoryChapters();
    if (view === "cafm-theory-detail") renderCafmTheoryDetail();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Quotes & Student Name UI
  function renderQuotes() {
    const q = MOTIVATIONAL_QUOTES[state.quoteIdx % MOTIVATIONAL_QUOTES.length];
    el.featuredQuoteText.textContent = q.text;
    el.featuredQuoteAuthor.textContent = `— ${q.author}`;

    el.quotesGrid.innerHTML = "";
    const rest = MOTIVATIONAL_QUOTES.filter((_, idx) => idx !== state.quoteIdx).slice(0, 4);
    rest.forEach((item) => {
      const card = document.createElement("article");
      card.className = "quote-mini-card";
      card.innerHTML = `
        <p class="quote-mini-text">&ldquo;${escapeHtml(item.text)}&rdquo;</p>
        <div class="quote-mini-author">${escapeHtml(item.author)}</div>
      `;
      el.quotesGrid.appendChild(card);
    });
  }

  function showExitQuoteBanner() {
    state.quoteIdx = (state.quoteIdx + 1) % MOTIVATIONAL_QUOTES.length;
    const q = MOTIVATIONAL_QUOTES[state.quoteIdx];
    el.exitQuoteText.textContent = `"${q.text}"`;
    el.exitQuoteAuthor.textContent = `— ${q.author}`;
    el.exitQuoteBanner.classList.remove("hidden");
    renderQuotes();
  }

  function syncStudentIdentity() {
    if (state.studentName) {
      el.brandSubtitle.textContent = `Future CS ${state.studentName} · View Certificate`;
      el.homeGreeting.innerHTML = `Welcome, <strong>Future CS ${escapeHtml(state.studentName)}</strong>. Stay consistent, practice writing every question, and compare with official ICSI Guideline Answers.`;
      el.homeOpenCertBtn.textContent = `View Future CS ${state.studentName} Certificate`;
    } else {
      el.brandSubtitle.textContent = "Click corner to enter your name";
      el.homeGreeting.textContent =
        "Your dedicated space to read past attempt question papers, practice writing answers, and verify them against official ICSI Guideline Answers.";
      el.homeOpenCertBtn.textContent = "Enter Name & Claim Future CS Certificate";
    }
  }

  function applyTheme(theme) {
    const normalized = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", normalized);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, normalized);
    } catch (_) {
      // Ignore storage errors
    }

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", normalized === "dark" ? "#1b050b" : "#6D0F21");
    }

    const isDark = normalized === "dark";
    if (el.themeToggleBtn) {
      el.themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      el.themeToggleBtn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      if (el.themeToggleIcon) el.themeToggleIcon.innerHTML = isDark ? "&#9728;" : "&#9790;";
      if (el.themeToggleLabel) el.themeToggleLabel.textContent = isDark ? "Light" : "Dark";
    }
  }

  // Certificate Modal
  function openCertificateModal(forceInput = false) {
    state.certGeneratedThisOpen = false;
    el.certModal.classList.remove("hidden");
    if (state.studentName && !forceInput) {
      showCertificateView(state.studentName);
    } else {
      el.certStepInput.classList.remove("hidden");
      el.certStepDisplay.classList.add("hidden");
      el.studentNameInput.value = state.studentName || "";
      setTimeout(() => el.studentNameInput.focus(), 40);
    }
  }

  function showCertificateView(name) {
    state.certGeneratedThisOpen = true;
    el.certStepInput.classList.add("hidden");
    el.certStepDisplay.classList.remove("hidden");
    el.certFutureCsName.textContent = `Future CS ${name}`;
    const today = new Date();
    el.certDateValue.textContent = today.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  function closeCertificateModal(cameOut = false) {
    el.certModal.classList.add("hidden");
    if (cameOut || state.certGeneratedThisOpen) {
      showExitQuoteBanner();
    }
  }

  // PYQ Hub -> Chapter Wise PYQ -> Subject -> Respective Chapters
  const PYQ_CHAPTER_SUBJECTS = [
    {
      key: "jigl",
      dataVar: "NASH_JIGL_CHAPTER_PYQ",
      displayTitle: "JIGL",
      paperCode: "521",
      fullTitle: "Jurisprudence, Interpretation & General Laws",
      coverage: "Covered up to June 2026"
    },
    {
      key: "claw",
      dataVar: "NASH_CLAW_CHAPTER_PYQ",
      displayTitle: "Company Law & Practice",
      paperCode: "522",
      fullTitle: "Company Law & Practice",
      coverage: "Covered up to June 2026"
    },
    {
      key: "sbill",
      dataVar: "NASH_SBILL_CHAPTER_PYQ",
      displayTitle: "Setting Up of Business, Industrial & Labour Laws",
      paperCode: "523",
      fullTitle: "Setting Up of Business, Industrial & Labour Laws (SBILL)",
      coverage: "Covered up to June 2026"
    }
  ];

  function getSelectedPyqSubjectMeta() {
    return PYQ_CHAPTER_SUBJECTS.find((s) => s.key === state.selectedPyqSubjectKey) || PYQ_CHAPTER_SUBJECTS[0];
  }

  function getPyqSubjectDataByMeta(meta) {
    return (meta && window[meta.dataVar]) || null;
  }

  function getSelectedPyqSubjectData() {
    return getPyqSubjectDataByMeta(getSelectedPyqSubjectMeta());
  }

  function getJiglPyqStats(subjectData) {
    const chapters = (subjectData && subjectData.chapters) || [];
    const totalQuestions = chapters.reduce((sum, ch) => sum + (ch.questions ? ch.questions.length : 0), 0);
    return { totalChapters: chapters.length, totalQuestions };
  }

  function renderJiglDisclaimer(wrapEl, bodyEl, subjectData) {
    if (!bodyEl) return;
    const disc = subjectData && subjectData.weightageDisclaimer;
    if (!disc) {
      bodyEl.innerHTML = "";
      if (wrapEl) wrapEl.classList.add("hidden");
      return;
    }
    if (wrapEl) wrapEl.classList.remove("hidden");
    bodyEl.innerHTML = `
      <p><strong>Why This Matters:</strong> ${escapeHtml(disc.whyThisMatters)}</p>
      <p><strong>The Catch:</strong> ${escapeHtml(disc.theCatch)}</p>
      <p><strong>Smart Strategy:</strong> ${escapeHtml(disc.smartStrategy)}</p>
    `;
  }

  function renderPyqHub() {
    if (!el.pyqHubGrid) return;
    el.pyqHubGrid.innerHTML = "";

    const attempts = getAllAttempts();
    const totalAttemptQuestions = attempts.reduce(
      (sum, att) => sum + att.subjects.reduce((sSum, sub) => sSum + sub.questions.length, 0),
      0
    );

    const loadedSubjects = PYQ_CHAPTER_SUBJECTS.filter((s) => {
      const data = getPyqSubjectDataByMeta(s);
      return data && data.chapters && data.chapters.length;
    });
    const totalChaptersAll = loadedSubjects.reduce((sum, s) => sum + getJiglPyqStats(getPyqSubjectDataByMeta(s)).totalChapters, 0);
    const totalQuestionsAll = loadedSubjects.reduce((sum, s) => sum + getJiglPyqStats(getPyqSubjectDataByMeta(s)).totalQuestions, 0);

    const cards = [
      {
        badgeLeft: `${attempts.length} Attempts`,
        badgeRight: `${totalAttemptQuestions} Questions`,
        title: "Attempt-Wise PYQ",
        desc: "Browse full CS Executive exam attempts (June 2024 – June 2026), write practice answers, and verify against Guideline Answers.",
        footer: "Open Exam Attempts",
        badgeClass: "",
        onOpen: () => navigateTo("attempts")
      },
      {
        badgeLeft: `${loadedSubjects.length} Subjects`,
        badgeRight: `${totalChaptersAll} Chapters · ${totalQuestionsAll} Qs`,
        title: "Chapter Wise PYQ",
        desc: "Practice segregated past exam questions chapter by chapter across JIGL, Company Law & Practice, and Setting Up of Business, Industrial & Labour Laws (covered up to June 2026).",
        footer: "Open Chapter Wise PYQ",
        badgeClass: "summary-category-card--gold",
        onOpen: () => navigateTo("pyq-chapter-subjects")
      }
    ];

    cards.forEach((item) => {
      const card = document.createElement("article");
      card.className = `summary-category-card ${item.badgeClass}`.trim();
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">${escapeHtml(item.badgeLeft)}</span>
            <span class="pill-tag">${escapeHtml(item.badgeRight)}</span>
          </div>
          <h2 class="card-title">${escapeHtml(item.title)}</h2>
          <p class="card-meta">${escapeHtml(item.desc)}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>${escapeHtml(item.footer)}</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;
      card.addEventListener("click", item.onOpen);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.onOpen();
        }
      });
      el.pyqHubGrid.appendChild(card);
    });
  }

  function renderPyqChapterSubjects() {
    if (!el.pyqChapterSubjectsGrid) return;
    el.pyqChapterSubjectsGrid.innerHTML = "";

    const available = PYQ_CHAPTER_SUBJECTS.filter((meta) => {
      const data = getPyqSubjectDataByMeta(meta);
      return data && data.chapters && data.chapters.length;
    });

    if (!available.length) {
      el.pyqChapterSubjectsGrid.innerHTML = `<div class="hero-card">No chapter-wise PYQ data loaded.</div>`;
      return;
    }

    available.forEach((meta) => {
      const subjectData = getPyqSubjectDataByMeta(meta);
      const stats = getJiglPyqStats(subjectData);
      const card = document.createElement("article");
      card.className = "subject-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Paper ${escapeHtml(subjectData.subjectCode || meta.paperCode)}</span>
            <span class="pill-tag">${stats.totalChapters} Chapters &middot; ${stats.totalQuestions} Qs</span>
          </div>
          <h3 class="card-title">${escapeHtml(meta.displayTitle)}</h3>
          <p class="card-meta">${escapeHtml(subjectData.subjectName || meta.fullTitle)} &mdash; ${escapeHtml(subjectData.subtitle || meta.coverage)}</p>
        </div>
        <div class="subject-pills-preview">
          <span class="mini-sub-chip">${stats.totalChapters} Lessons</span>
          <span class="mini-sub-chip">${stats.totalQuestions} Past Exam Questions</span>
          <span class="mini-sub-chip">Till June 2026</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Open Respective Chapters</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openSubjectChapters = () => {
        state.selectedJiglChapterId = null;
        navigateTo("jigl-pyq-chapters", { pyqSubjectKey: meta.key });
      };
      card.addEventListener("click", openSubjectChapters);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openSubjectChapters();
        }
      });
      el.pyqChapterSubjectsGrid.appendChild(card);
    });
  }

  function renderJiglPyqChapters() {
    const meta = getSelectedPyqSubjectMeta();
    const subjectData = getPyqSubjectDataByMeta(meta);
    renderJiglDisclaimer(el.jiglChaptersDisclaimerWrap, el.jiglChaptersDisclaimerBody, subjectData);

    if (el.jiglChaptersCrumbSubject) el.jiglChaptersCrumbSubject.textContent = meta.displayTitle;
    if (el.jiglChaptersTitle) el.jiglChaptersTitle.textContent = `${meta.displayTitle} — Chapter Wise PYQ`;
    if (el.jiglChaptersSubtitle) {
      const code = (subjectData && subjectData.subjectCode) || meta.paperCode;
      el.jiglChaptersSubtitle.textContent = `${meta.fullTitle} (Paper ${code}) · ${meta.coverage}. Select a chapter to view its questions and click any question to reveal its answer.`;
    }

    if (!el.jiglPyqChaptersGrid) return;
    el.jiglPyqChaptersGrid.innerHTML = "";

    if (!subjectData || !subjectData.chapters || !subjectData.chapters.length) {
      el.jiglPyqChaptersGrid.innerHTML = `<div class="hero-card">No chapters available for ${escapeHtml(meta.displayTitle)}.</div>`;
      return;
    }

    subjectData.chapters.forEach((ch) => {
      const lessonNum = ch.lessonNumber || ch.number;
      const qCount = ch.questions ? ch.questions.length : 0;
      const attemptChips = (ch.attempts || [])
        .slice(0, 4)
        .map((att) => `<span class="mini-sub-chip">${escapeHtml(att)}</span>`)
        .join("");
      const extraAttempts = (ch.attempts || []).length > 4 ? `<span class="mini-sub-chip">+${ch.attempts.length - 4} more</span>` : "";
      const rightPill = ch.avgMarks
        ? `Avg: ${escapeHtml(ch.avgMarks)} &middot; ${qCount} ${qCount === 1 ? "Question" : "Questions"}`
        : `${qCount} ${qCount === 1 ? "Question" : "Questions"}`;

      const card = document.createElement("article");
      card.className = "attempt-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Lesson ${escapeHtml(lessonNum)}</span>
            <span class="pill-tag">${rightPill}</span>
          </div>
          <h3 class="card-title">${escapeHtml(ch.title)}</h3>
          <p class="card-meta">${escapeHtml(ch.subtitle || "")}</p>
        </div>
        <div class="subject-pills-preview">
          ${attemptChips}${extraAttempts}
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>View Questions (Click Q for Answer)</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openChapter = () => {
        state.jiglAttemptFilter = "ALL";
        state.jiglSearch = "";
        state.jiglExpandedIds = new Set();
        if (el.jiglPyqSearchInput) el.jiglPyqSearchInput.value = "";
        navigateTo("jigl-pyq-detail", { pyqSubjectKey: meta.key, jiglChapterId: ch.id });
      };

      card.addEventListener("click", openChapter);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openChapter();
        }
      });

      el.jiglPyqChaptersGrid.appendChild(card);
    });
  }

  function getFilteredJiglQuestions(chapter) {
    if (!chapter || !chapter.questions) return [];
    const query = state.jiglSearch.trim().toLowerCase();
    return chapter.questions.filter((q) => {
      if (state.jiglAttemptFilter !== "ALL" && q.attempt !== state.jiglAttemptFilter) return false;
      if (query) {
        const hay = `${q.number} ${q.questionLabel || ""} ${q.attempt || ""} ${q.context || ""} ${q.question || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function renderJiglPyqDetail() {
    const meta = getSelectedPyqSubjectMeta();
    const subjectData = getPyqSubjectDataByMeta(meta);
    const chapters = (subjectData && subjectData.chapters) || [];
    const chapter = chapters.find((ch) => ch.id === state.selectedJiglChapterId);
    if (!chapter) {
      navigateTo("jigl-pyq-chapters");
      return;
    }

    const lessonNum = chapter.lessonNumber || chapter.number;
    const code = (subjectData && subjectData.subjectCode) || meta.paperCode;

    renderJiglDisclaimer(el.jiglDetailDisclaimerWrap, el.jiglDetailDisclaimerBody, subjectData);

    if (el.jiglDetailCrumbSubject) el.jiglDetailCrumbSubject.textContent = meta.displayTitle;
    if (el.jiglPyqDetailBackBtn) el.jiglPyqDetailBackBtn.innerHTML = `&larr; Back to ${escapeHtml(meta.displayTitle)} Chapters`;
    el.jiglPyqCrumbChapter.textContent = `Lesson ${lessonNum}: ${chapter.title}`;
    el.jiglPyqDetailBadge.textContent = chapter.avgMarks
      ? `Paper ${code} · ${meta.displayTitle} · Lesson ${lessonNum} · Avg Weightage: ${chapter.avgMarks}`
      : `Paper ${code} · ${meta.displayTitle} · Lesson ${lessonNum}`;
    el.jiglPyqDetailTitle.textContent = chapter.title;
    el.jiglPyqDetailDesc.textContent = `${chapter.subtitle || meta.fullTitle} — Click any question below to display its answer.`;

    const totalQ = chapter.questions.length;
    el.jiglPyqSummaryPill.innerHTML = `
      <div class="sections-summary-num">${totalQ}</div>
      <div class="sections-summary-label">${totalQ === 1 ? "Question" : "Questions"}${chapter.avgMarks ? ` &middot; ${escapeHtml(chapter.avgMarks)}` : ""}</div>
    `;
    el.jiglPyqSearchInput.placeholder = `Search questions inside Lesson ${lessonNum} (${chapter.title})...`;

    // Render attempt filter pills dynamically for this chapter
    if (el.jiglAttemptFilters) {
      el.jiglAttemptFilters.innerHTML = "";
      const attemptsList = ["ALL", ...(chapter.attempts || [])];
      attemptsList.forEach((att) => {
        const pill = document.createElement("button");
        pill.type = "button";
        pill.className = `filter-pill${state.jiglAttemptFilter === att ? " active" : ""}`;
        pill.dataset.jiglAttempt = att;
        if (att === "ALL") {
          pill.textContent = `All Attempts (${totalQ})`;
        } else {
          const count = chapter.questions.filter((q) => q.attempt === att).length;
          pill.textContent = `${att} (${count})`;
        }
        pill.addEventListener("click", () => {
          state.jiglAttemptFilter = att;
          renderJiglPyqDetail();
        });
        el.jiglAttemptFilters.appendChild(pill);
      });
    }

    const filteredQuestions = getFilteredJiglQuestions(chapter);
    el.jiglPyqQuestionsList.innerHTML = "";

    if (!filteredQuestions.length) {
      const empty = document.createElement("div");
      empty.className = "hero-card";
      empty.textContent = `No ${meta.displayTitle} questions matched your filter in Lesson ${lessonNum}.`;
      el.jiglPyqQuestionsList.appendChild(empty);
      return;
    }

    filteredQuestions.forEach((q) => {
      const isExpanded = state.jiglExpandedIds.has(q.id);

      const card = document.createElement("article");
      card.className = `theory-question-card${isExpanded ? " is-expanded" : ""}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theory-question-btn";
      btn.setAttribute("aria-expanded", String(isExpanded));

      const left = document.createElement("span");
      left.className = "theory-question-left pyq-question-left";

      const numBadge = document.createElement("span");
      numBadge.className = "theory-q-num";
      numBadge.textContent = `Q${q.number}`;

      const qContentWrap = document.createElement("span");
      qContentWrap.className = "pyq-q-content-wrap";

      const metaRow = document.createElement("span");
      metaRow.className = "pyq-q-meta";

      const attemptPill = document.createElement("span");
      attemptPill.className = "pyq-attempt-pill";
      attemptPill.textContent = q.attempt;
      metaRow.appendChild(attemptPill);

      if (q.questionLabel) {
        const labelSpan = document.createElement("span");
        labelSpan.className = "pyq-label-meta";
        labelSpan.textContent = q.questionLabel;
        metaRow.appendChild(labelSpan);
      }

      if (q.marks) {
        const marksPill = document.createElement("span");
        marksPill.className = "pyq-marks-pill";
        marksPill.textContent = q.marks;
        metaRow.appendChild(marksPill);
      }

      qContentWrap.appendChild(metaRow);

      if (q.context) {
        const ctxBox = document.createElement("span");
        ctxBox.className = "pyq-context-box";
        ctxBox.textContent = `Case Context: ${q.context}`;
        qContentWrap.appendChild(ctxBox);
      }

      const qText = document.createElement("span");
      qText.className = "theory-q-text";
      qText.textContent = q.question;
      qContentWrap.appendChild(qText);

      left.appendChild(numBadge);
      left.appendChild(qContentWrap);

      const right = document.createElement("span");
      right.className = "theory-q-toggle-hint";
      right.textContent = isExpanded ? "Hide Answer ▲" : "View Answer ▼";

      btn.appendChild(left);
      btn.appendChild(right);

      const answerPanel = document.createElement("div");
      answerPanel.className = `theory-answer-panel${isExpanded ? "" : " hidden"}`;

      const ansHeader = document.createElement("div");
      ansHeader.className = "theory-answer-label";
      ansHeader.textContent = "Answer";
      answerPanel.appendChild(ansHeader);

      const ansBody = document.createElement("div");
      ansBody.className = "theory-answer-body";
      (q.blocks || []).forEach((blk) => {
        const node = renderTheoryAnswerBlock(blk);
        if (node) ansBody.appendChild(node);
      });
      answerPanel.appendChild(ansBody);

      btn.addEventListener("click", () => {
        const willOpen = answerPanel.classList.contains("hidden");
        if (willOpen) {
          state.jiglExpandedIds.add(q.id);
          answerPanel.classList.remove("hidden");
          card.classList.add("is-expanded");
          btn.setAttribute("aria-expanded", "true");
          right.textContent = "Hide Answer ▲";
        } else {
          state.jiglExpandedIds.delete(q.id);
          answerPanel.classList.add("hidden");
          card.classList.remove("is-expanded");
          btn.setAttribute("aria-expanded", "false");
          right.textContent = "View Answer ▼";
        }
      });

      card.appendChild(btn);
      card.appendChild(answerPanel);
      el.jiglPyqQuestionsList.appendChild(card);
    });
  }

  // Render Attempts
  function renderAttempts() {
    const attempts = getAllAttempts();
    el.attemptsGrid.innerHTML = "";

    attempts.forEach((att) => {
      const totalQ = att.subjects.reduce((sum, s) => sum + s.questions.length, 0);
      const practicedCount = att.subjects.reduce((sum, s) => {
        return sum + s.questions.filter((q) => state.practiced[draftKey(att.id, s.slug, q.id)]).length;
      }, 0);
      const pct = totalQ ? Math.round((practicedCount / totalQ) * 100) : 0;

      const card = document.createElement("article");
      card.className = "attempt-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">${escapeHtml(att.shortName || att.name)}</span>
            <span class="pill-tag">${att.subjects.length} Subjects · ${totalQ} Questions</span>
          </div>
          <h3 class="card-title">${escapeHtml(att.name)}</h3>
          <div class="card-meta">ICSI Executive Programme · Group 1 Question Bank &amp; Guideline Answers</div>
        </div>
        <div class="subject-pills-preview">
          ${att.subjects
            .map((s) => `<span class="mini-sub-chip">${escapeHtml(s.shortName)}</span>`)
            .join("")}
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Answer Writing Progress</span>
            <span>${practicedCount}/${totalQ} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;

      const openAttempt = () => navigateTo("subjects", { attemptId: att.id });
      card.addEventListener("click", openAttempt);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openAttempt();
        }
      });

      el.attemptsGrid.appendChild(card);
    });
  }

  function handleGlobalSearch(query) {
    const q = query.trim().toLowerCase();
    if (q.length < 2) {
      el.globalSearchResults.classList.add("hidden");
      el.globalSearchResults.innerHTML = "";
      return;
    }

    const matches = [];
    getAllAttempts().forEach((att) => {
      att.subjects.forEach((sub) => {
        sub.questions.forEach((item) => {
          const hay = `${att.name} ${sub.name} ${item.title} ${item.questionText}`.toLowerCase();
          if (hay.includes(q)) {
            matches.push({ att, sub, item });
          }
        });
      });
    });

    el.globalSearchResults.classList.remove("hidden");
    if (!matches.length) {
      el.globalSearchResults.innerHTML = `<div class="card-meta">No questions matched "${escapeHtml(query)}".</div>`;
      return;
    }

    const top = matches.slice(0, 12);
    el.globalSearchResults.innerHTML = `
      <div class="pane-label">Found ${matches.length} matching question(s)${matches.length > 12 ? " (showing top 12)" : ""}</div>
    `;
    top.forEach(({ att, sub, item }) => {
      const row = document.createElement("div");
      row.className = "search-result-item";
      const snippet = item.questionText.replace(/\s+/g, " ").slice(0, 140);
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(att.name)} · ${escapeHtml(sub.shortName)} · ${escapeHtml(item.title)}</strong>
          <div class="card-meta">${escapeHtml(snippet)}...</div>
        </div>
        <span class="pill-tag">Open &rarr;</span>
      `;
      row.addEventListener("click", () => {
        state.partFilter = "ALL";
        state.questionSearch = "";
        navigateTo("questions", { attemptId: att.id, subjectSlug: sub.slug });
        setTimeout(() => {
          const target = document.getElementById(`card-${item.id}`);
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 80);
      });
      el.globalSearchResults.appendChild(row);
    });
  }

  // Render Subjects inside Attempt
  function renderSubjects() {
    const attempt = findAttempt(state.selectedAttemptId);
    if (!attempt) {
      navigateTo("attempts");
      return;
    }

    el.subjectsCrumbAttempt.textContent = attempt.name;
    el.subjectsPageTitle.textContent = `${attempt.name} — Subject-Wise Question Bank`;
    el.subjectsPageSubtitle.textContent =
      "Select a subject below to view all questions, write your answers, and refer to the official Guideline Answers.";

    if (attempt.guidelinePdf) {
      el.attemptGuidelinePdfLink.href = `pdfs/${attempt.guidelinePdf}`;
      el.attemptGuidelinePdfLink.classList.remove("hidden");
    } else {
      el.attemptGuidelinePdfLink.classList.add("hidden");
    }

    el.subjectsGrid.innerHTML = "";
    attempt.subjects.forEach((sub) => {
      const totalQ = sub.questions.length;
      const practicedCount = sub.questions.filter((q) => state.practiced[draftKey(attempt.id, sub.slug, q.id)]).length;
      const pct = totalQ ? Math.round((practicedCount / totalQ) * 100) : 0;

      const card = document.createElement("article");
      card.className = "subject-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Paper ${escapeHtml(sub.code)}</span>
            <span class="pill-tag">${totalQ} Questions</span>
          </div>
          <h3 class="card-title">${escapeHtml(sub.name)}</h3>
          <p class="card-meta">${escapeHtml(sub.description || "")}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Practiced</span>
            <span>${practicedCount}/${totalQ} (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;

      const openSub = () => {
        state.partFilter = "ALL";
        state.questionSearch = "";
        el.questionFilterInput.value = "";
        navigateTo("questions", { attemptId: attempt.id, subjectSlug: sub.slug });
      };
      card.addEventListener("click", openSub);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openSub();
        }
      });

      el.subjectsGrid.appendChild(card);
    });
  }

  // Render Questions & Writing Workspace
  function renderQuestions() {
    const attempt = findAttempt(state.selectedAttemptId);
    const subject = findSubject(attempt, state.selectedSubjectSlug);
    if (!attempt || !subject) {
      navigateTo("attempts");
      return;
    }

    el.questionsCrumbAttempt.textContent = attempt.name;
    el.questionsCrumbSubject.textContent = subject.shortName;
    el.workspaceAttemptBadge.textContent = `${attempt.name} · Paper ${subject.code}`;
    el.workspaceSubjectTitle.textContent = subject.name;
    el.workspaceSubjectDesc.textContent = subject.description || "";

    if (subject.questionPdf) {
      el.subjectQpPdfLink.href = `pdfs/${subject.questionPdf}`;
      el.subjectQpPdfLink.classList.remove("hidden");
    } else {
      el.subjectQpPdfLink.classList.add("hidden");
    }

    if (subject.guidelinePdf) {
      el.subjectGaPdfLink.href = `pdfs/${subject.guidelinePdf}`;
      el.subjectGaPdfLink.classList.remove("hidden");
    } else {
      el.subjectGaPdfLink.classList.add("hidden");
    }

    // Filter pills active state
    document.querySelectorAll(".part-filters .filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.part === state.partFilter);
    });

    const filtered = subject.questions.filter((q) => {
      if (state.partFilter !== "ALL" && q.part !== state.partFilter) return false;
      if (state.questionSearch.trim()) {
        const needle = state.questionSearch.trim().toLowerCase();
        const hay = `${q.title} ${q.questionText} ${q.answers.map((a) => a.text).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    // Quick jump pills
    el.questionJumpPills.innerHTML = "";
    filtered.forEach((q) => {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "jump-pill";
      pill.textContent = q.id;
      pill.addEventListener("click", () => {
        const target = document.getElementById(`card-${q.id}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      el.questionJumpPills.appendChild(pill);
    });

    el.questionsList.innerHTML = "";
    if (!filtered.length) {
      el.questionsList.innerHTML = `<div class="hero-card">No questions matched the selected filter.</div>`;
      return;
    }

    filtered.forEach((q) => {
      const key = draftKey(attempt.id, subject.slug, q.id);
      const savedDraft = state.drafts[key] || "";
      const isPracticed = Boolean(state.practiced[key]);

      const card = document.createElement("article");
      card.id = `card-${q.id}`;
      card.className = `question-card${isPracticed ? " is-practiced" : ""}`;

      const partTag = q.part ? `<span class="pill-tag">${escapeHtml(q.part)}</span>` : "";
      const altTag = q.isAlternate ? `<span class="pill-tag pill-tag-gold">Alternate Choice</span>` : "";

      card.innerHTML = `
        <div class="question-card-header">
          <div class="question-title-group">
            ${partTag}
            <h2 class="question-heading">${escapeHtml(q.title)}</h2>
            ${altTag}
          </div>
          <div class="question-header-actions">
            <button type="button" class="practiced-btn${isPracticed ? " active" : ""}">
              ${isPracticed ? "✓ Practiced" : "Mark as Practiced"}
            </button>
          </div>
        </div>

        <div class="question-workspace-grid">
          <div class="question-pane">
            <div class="pane-label">Question</div>
            <div class="question-body-text">${escapeHtml(q.questionText)}</div>
          </div>

          <div class="write-pane">
            <div class="write-pane-top">
              <div class="pane-label">Write Your Answer</div>
              <span class="write-meta">${countWords(savedDraft)} words · Auto-saved</span>
            </div>
            <textarea
              class="answer-notepad"
              placeholder="Write your structured CS Executive answer here (Provisions · Facts of the Case · Analysis · Conclusion)..."
            ></textarea>
            <div class="write-pane-footer">
              <button type="button" class="btn btn-xs btn-subtle clear-draft-btn">Clear Draft</button>
              <button type="button" class="btn btn-green view-answer-btn">
                View Answer (${q.answers.length})
              </button>
            </div>
          </div>
        </div>

        <div class="guideline-answer-drawer hidden">
          <div class="answer-drawer-header">
            <h3 class="answer-drawer-title">Official ICSI Guideline Answer · ${escapeHtml(q.title)}</h3>
            <button type="button" class="btn btn-xs btn-subtle hide-answer-btn">Hide Answer</button>
          </div>
          <div class="subanswer-tabs"></div>
          <div class="answer-blocks-container"></div>
        </div>
      `;

      const textarea = card.querySelector(".answer-notepad");
      const writeMeta = card.querySelector(".write-meta");
      const clearBtn = card.querySelector(".clear-draft-btn");
      const practicedBtn = card.querySelector(".practiced-btn");
      const viewAnswerBtn = card.querySelector(".view-answer-btn");
      const hideAnswerBtn = card.querySelector(".hide-answer-btn");
      const drawer = card.querySelector(".guideline-answer-drawer");
      const subTabsEl = card.querySelector(".subanswer-tabs");
      const blocksContainer = card.querySelector(".answer-blocks-container");

      textarea.value = savedDraft;
      textarea.addEventListener("input", () => {
        state.drafts[key] = textarea.value;
        saveJson(STORAGE_KEYS.drafts, state.drafts);
        writeMeta.textContent = `${countWords(textarea.value)} words · Auto-saved`;
      });

      clearBtn.addEventListener("click", () => {
        textarea.value = "";
        delete state.drafts[key];
        saveJson(STORAGE_KEYS.drafts, state.drafts);
        writeMeta.textContent = "0 words · Auto-saved";
      });

      practicedBtn.addEventListener("click", () => {
        if (state.practiced[key]) {
          delete state.practiced[key];
        } else {
          state.practiced[key] = true;
        }
        saveJson(STORAGE_KEYS.practiced, state.practiced);
        const nowActive = Boolean(state.practiced[key]);
        practicedBtn.classList.toggle("active", nowActive);
        practicedBtn.textContent = nowActive ? "✓ Practiced" : "Mark as Practiced";
        card.classList.toggle("is-practiced", nowActive);
      });

      let activeAnswerFilter = "ALL";
      function renderAnswerBlocks() {
        subTabsEl.innerHTML = "";
        if (q.answers.length > 1) {
          const allTab = document.createElement("button");
          allTab.type = "button";
          allTab.className = `subanswer-tab${activeAnswerFilter === "ALL" ? " active" : ""}`;
          allTab.textContent = `All (${q.answers.length})`;
          allTab.addEventListener("click", () => {
            activeAnswerFilter = "ALL";
            renderAnswerBlocks();
          });
          subTabsEl.appendChild(allTab);

          q.answers.forEach((ans, idx) => {
            const tab = document.createElement("button");
            tab.type = "button";
            tab.className = `subanswer-tab${activeAnswerFilter === idx ? " active" : ""}`;
            tab.textContent = ans.label.replace(/^Answer\s+/i, "");
            tab.addEventListener("click", () => {
              activeAnswerFilter = idx;
              renderAnswerBlocks();
            });
            subTabsEl.appendChild(tab);
          });
        }

        blocksContainer.innerHTML = "";
        const toShow = activeAnswerFilter === "ALL" ? q.answers : [q.answers[activeAnswerFilter]];
        toShow.forEach((ans) => {
          const block = document.createElement("div");
          block.className = "answer-block";
          block.innerHTML = `
            <div class="answer-block-label">${escapeHtml(ans.label)}</div>
            <div class="answer-block-text">${escapeHtml(ans.text)}</div>
          `;
          blocksContainer.appendChild(block);
        });
      }

      function toggleAnswerDrawer(forceOpen) {
        const willOpen = forceOpen !== undefined ? forceOpen : drawer.classList.contains("hidden");
        if (willOpen) {
          renderAnswerBlocks();
          drawer.classList.remove("hidden");
          viewAnswerBtn.textContent = "Hide Answer";
        } else {
          drawer.classList.add("hidden");
          viewAnswerBtn.textContent = `View Answer (${q.answers.length})`;
        }
      }

      viewAnswerBtn.addEventListener("click", () => toggleAnswerDrawer());
      hideAnswerBtn.addEventListener("click", () => toggleAnswerDrawer(false));

      el.questionsList.appendChild(card);
    });
  }

  // Summary Reference (Company Law & Practice -> Sections / Forms / Case Laws -> Chapters -> Chapter Detail)
  function getCompanyLawSectionStats(data) {
    const chapters = (data && data.chapters) || [];
    const totalSections = chapters.reduce(
      (sum, ch) => sum + ch.groups.reduce((gSum, g) => gSum + g.items.length, 0),
      0
    );
    return { totalChapters: chapters.length, totalSections };
  }

  function getCompendiumStats(catObj) {
    const chapters = (catObj && catObj.chapters) || [];
    const totalItems = chapters.reduce((sum, ch) => sum + (ch.items ? ch.items.length : 0), 0);
    return { totalChapters: chapters.length, totalItems };
  }

  function getCategoryMeta(catKey) {
    const secData = window.NASH_COMPANY_LAW_SECTIONS;
    const compData = window.NASH_COMPANY_LAW_COMPENDIUM;
    if (catKey === "forms") {
      const cat = compData && compData.forms;
      const stats = getCompendiumStats(cat);
      return {
        key: "forms",
        label: "Forms",
        singular: "Form",
        plural: "Forms",
        badgeClass: "summary-category-card--gold",
        desc: "Lesson-by-lesson statutory e-Forms, web services, registers, and filing timelines.",
        chapters: (cat && cat.chapters) || [],
        totalChapters: stats.totalChapters,
        totalItems: stats.totalItems
      };
    }
    if (catKey === "caseLaws") {
      const cat = compData && compData.caseLaws;
      const stats = getCompendiumStats(cat);
      return {
        key: "caseLaws",
        label: "Case Laws",
        singular: "Case Law",
        plural: "Case Laws",
        badgeClass: "summary-category-card--green",
        desc: "Lesson-by-lesson judicial precedents, citations, and core ratio decidendi.",
        chapters: (cat && cat.chapters) || [],
        totalChapters: stats.totalChapters,
        totalItems: stats.totalItems
      };
    }
    const stats = getCompanyLawSectionStats(secData);
    return {
      key: "sections",
      label: "Sections",
      singular: "Section",
      plural: "Sections",
      badgeClass: "",
      desc: "Lesson-by-lesson statutory Sections, Sub-sections, Rules, Regulations, and Schedules.",
      chapters: (secData && secData.chapters) || [],
      totalChapters: stats.totalChapters,
      totalItems: stats.totalSections
    };
  }

  function getCafmStats(cafmData) {
    const chapters = (cafmData && cafmData.chapters) || [];
    let totalFormulas = 0;
    let totalJournalEntries = 0;
    chapters.forEach((ch) => {
      const count = ch.groups.reduce((gSum, g) => gSum + g.items.length, 0);
      if (ch.kind === "journal") {
        totalJournalEntries += count;
      } else {
        totalFormulas += count;
      }
    });
    return { totalChapters: chapters.length, totalFormulas, totalJournalEntries };
  }

  function getCafmTheoryStats(theoryData) {
    const chapters = (theoryData && theoryData.chapters) || [];
    const totalQuestions = chapters.reduce((sum, ch) => sum + (ch.questions ? ch.questions.length : 0), 0);
    return { totalChapters: chapters.length, totalQuestions };
  }

  function renderSectionSubjects() {
    const data = window.NASH_COMPANY_LAW_SECTIONS;
    const cafmData = window.NASH_CAFM_FORMULAS;
    const cafmTheoryData = window.NASH_CAFM_THEORY;
    el.sectionSubjectsGrid.innerHTML = "";
    if (!data && !cafmData && !cafmTheoryData) {
      el.sectionSubjectsGrid.innerHTML = `<div class="hero-card">No summary data loaded.</div>`;
      return;
    }

    if (data) {
      const secStats = getCategoryMeta("sections");
      const formStats = getCategoryMeta("forms");
      const caseStats = getCategoryMeta("caseLaws");

      const card = document.createElement("article");
      card.className = "subject-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Paper ${escapeHtml(data.subjectCode)}</span>
            <span class="pill-tag">3 Categories</span>
          </div>
          <h3 class="card-title">${escapeHtml(data.subjectName)}</h3>
          <p class="card-meta">${escapeHtml(data.description)}</p>
        </div>
        <div class="subject-pills-preview">
          <span class="mini-sub-chip">${secStats.totalItems} Sections</span>
          <span class="mini-sub-chip">${formStats.totalItems} Forms</span>
          <span class="mini-sub-chip">${caseStats.totalItems} Case Laws</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Open Sections, Forms &amp; Case Laws</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openCategories = () => navigateTo("summary-categories");
      card.addEventListener("click", openCategories);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCategories();
        }
      });

      el.sectionSubjectsGrid.appendChild(card);
    }

    if (cafmData || cafmTheoryData) {
      const cafmStats = getCafmStats(cafmData);
      const theoryStats = getCafmTheoryStats(cafmTheoryData);
      const cafmCard = document.createElement("article");
      cafmCard.className = "subject-card";
      cafmCard.tabIndex = 0;
      cafmCard.setAttribute("role", "button");
      const subjectCode = (cafmData && cafmData.subjectCode) || (cafmTheoryData && cafmTheoryData.subjectCode) || "524";
      cafmCard.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Paper ${escapeHtml(subjectCode)}</span>
            <span class="pill-tag">Formulas &amp; Theory</span>
          </div>
          <h3 class="card-title">CAFM</h3>
          <p class="card-meta">Corporate Accounting &amp; Financial Management &mdash; Formulas, Journal Entries, and Chapter-wise Theory Q&amp;As.</p>
        </div>
        <div class="subject-pills-preview">
          <span class="mini-sub-chip">${cafmStats.totalFormulas} Formulas</span>
          <span class="mini-sub-chip">${cafmStats.totalJournalEntries} Journal Entries</span>
          <span class="mini-sub-chip">${theoryStats.totalChapters} Theory Chapters</span>
          <span class="mini-sub-chip">${theoryStats.totalQuestions} Theory Q&amp;As</span>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Open Formulas &amp; Theory</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openCafmCategories = () => navigateTo("cafm-categories");
      cafmCard.addEventListener("click", openCafmCategories);
      cafmCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCafmCategories();
        }
      });

      el.sectionSubjectsGrid.appendChild(cafmCard);
    }
  }

  function renderSummaryCategories() {
    el.summaryCategoriesGrid.innerHTML = "";
    const categories = ["sections", "forms", "caseLaws"];

    categories.forEach((catKey) => {
      const meta = getCategoryMeta(catKey);
      const card = document.createElement("article");
      card.className = `summary-category-card ${meta.badgeClass}`.trim();
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">${meta.totalChapters} Chapters</span>
            <span class="pill-tag">${meta.totalItems} ${escapeHtml(meta.plural)}</span>
          </div>
          <h2 class="card-title">${escapeHtml(meta.label)}</h2>
          <p class="card-meta">${escapeHtml(meta.desc)}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>View lesson-by-lesson chapters</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openCategoryChapters = () => {
        navigateTo("summary-chapters", { category: catKey, chapterId: null });
      };

      card.addEventListener("click", openCategoryChapters);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openCategoryChapters();
        }
      });

      el.summaryCategoriesGrid.appendChild(card);
    });
  }

  function renderSummaryChapters() {
    const meta = getCategoryMeta(state.selectedSummaryCategory);
    el.summaryChaptersCrumbCat.textContent = meta.label;
    el.summaryChaptersTitle.textContent = `Company Law & Practice — ${meta.label}`;
    el.summaryChaptersSubtitle.textContent = `Select a chapter (Lesson) below to view its ${meta.plural.toLowerCase()}.`;

    el.summaryChaptersGrid.innerHTML = "";
    if (!meta.chapters.length) {
      el.summaryChaptersGrid.innerHTML = `<div class="hero-card">No chapters available under ${escapeHtml(meta.label)}.</div>`;
      return;
    }

    meta.chapters.forEach((ch) => {
      const count = ch.groups
        ? ch.groups.reduce((s, g) => s + g.items.length, 0)
        : (ch.items ? ch.items.length : 0);

      const card = document.createElement("article");
      card.className = "attempt-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Lesson ${escapeHtml(ch.lessonNumber)}</span>
            <span class="pill-tag">${count} ${count === 1 ? escapeHtml(meta.singular) : escapeHtml(meta.plural)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(ch.title)}</h3>
          <p class="card-meta">${escapeHtml(ch.subtitle || "")}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Enter chapter</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openChapterDetail = () => {
        state.sectionSearch = "";
        el.sectionSearchInput.value = "";
        navigateTo("chapter-sections", { category: meta.key, chapterId: ch.id });
      };

      card.addEventListener("click", openChapterDetail);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openChapterDetail();
        }
      });

      el.summaryChaptersGrid.appendChild(card);
    });
  }

  function renderChapterSections() {
    const meta = getCategoryMeta(state.selectedSummaryCategory);
    const chapter = meta.chapters.find((ch) => ch.id === state.selectedChapterId);
    if (!chapter) {
      navigateTo("summary-chapters", { category: meta.key });
      return;
    }

    el.detailCrumbCategory.textContent = meta.label;
    el.sectionsCrumbSubject.textContent = `Lesson ${chapter.lessonNumber}`;
    el.detailCategoryBadge.textContent = `Paper 522 · ${meta.label} · Lesson ${chapter.lessonNumber}`;
    el.sectionsPageTitle.textContent = chapter.title;
    el.sectionsPageDesc.textContent = chapter.subtitle || "";

    const totalInChapter = chapter.groups
      ? chapter.groups.reduce((s, g) => s + g.items.length, 0)
      : (chapter.items ? chapter.items.length : 0);

    el.sectionsSummaryPill.innerHTML = `
      <div class="sections-summary-num">${totalInChapter}</div>
      <div class="sections-summary-label">${escapeHtml(totalInChapter === 1 ? meta.singular : meta.plural)}</div>
    `;

    el.sectionSearchInput.placeholder = `Search ${meta.plural.toLowerCase()} inside Lesson ${chapter.lessonNumber}...`;

    const query = state.sectionSearch.trim().toLowerCase();
    el.chapterSectionsList.innerHTML = "";

    if (meta.key === "sections") {
      const filteredGroups = chapter.groups
        .map((group) => {
          const items = query
            ? group.items.filter((item) => {
                const hay = `${group.title} ${item.section} ${item.subjectMatter}`.toLowerCase();
                return hay.includes(query);
              })
            : group.items;
          return { ...group, items };
        })
        .filter((group) => group.items.length > 0);

      if (!filteredGroups.length) {
        el.chapterSectionsList.innerHTML = `<div class="hero-card">No sections matched "${escapeHtml(state.sectionSearch)}" in this chapter.</div>`;
        return;
      }

      const card = document.createElement("article");
      card.className = "chapter-section-card";
      card.innerHTML = filteredGroups
        .map((group) => {
          const rowsHtml = group.items
            .map(
              (item) => `
                <tr>
                  <td class="col-num">${escapeHtml(item.num)}</td>
                  <td class="col-sec">${escapeHtml(item.section)}</td>
                  <td class="col-desc">${escapeHtml(item.subjectMatter)}</td>
                </tr>
              `
            )
            .join("");
          return `
            <div class="chapter-group-block">
              <h3 class="chapter-group-heading">${escapeHtml(group.title)} (${group.items.length})</h3>
              <div class="sections-table-wrap">
                <table class="sections-table">
                  <thead>
                    <tr>
                      <th style="width: 48px; text-align: center;">#</th>
                      <th>Section / Provision</th>
                      <th>Subject Matter / Context</th>
                    </tr>
                  </thead>
                  <tbody>${rowsHtml}</tbody>
                </table>
              </div>
            </div>
          `;
        })
        .join("");
      el.chapterSectionsList.appendChild(card);
      return;
    }

    const items = query
      ? (chapter.items || []).filter((item) => {
          const col1 = meta.key === "forms" ? item.form : item.caseName;
          const col2 = meta.key === "forms" ? item.purpose : item.principle;
          return `${col1} ${col2}`.toLowerCase().includes(query);
        })
      : (chapter.items || []);

    if (!items.length) {
      el.chapterSectionsList.innerHTML = `<div class="hero-card">No ${escapeHtml(meta.plural.toLowerCase())} matched "${escapeHtml(state.sectionSearch)}" in this chapter.</div>`;
      return;
    }

    const col1Header = meta.key === "forms" ? "Form / Web Service" : "Case Title & Citation";
    const col2Header = meta.key === "forms" ? "Statutory Purpose & Filing Context" : "Legal Principle / Ratio Decidendi";

    const rowsHtml = items
      .map((item) => {
        const col1 = meta.key === "forms" ? item.form : item.caseName;
        const col2 = meta.key === "forms" ? item.purpose : item.principle;
        return `
          <tr>
            <td class="col-num">${escapeHtml(item.num)}</td>
            <td class="col-sec">${escapeHtml(col1)}</td>
            <td class="col-desc">${escapeHtml(col2)}</td>
          </tr>
        `;
      })
      .join("");

    const noteHtml = chapter.note
      ? `<div class="chapter-note-callout"><strong>Note:</strong> ${escapeHtml(chapter.note)}</div>`
      : "";

    const card = document.createElement("article");
    card.className = "chapter-section-card";
    card.innerHTML = `
      <div class="chapter-group-block">
        <h3 class="chapter-group-heading">${escapeHtml(meta.label)} (${items.length})</h3>
        <div class="sections-table-wrap">
          <table class="sections-table">
            <thead>
              <tr>
                <th style="width: 48px; text-align: center;">#</th>
                <th>${escapeHtml(col1Header)}</th>
                <th>${escapeHtml(col2Header)}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
      ${noteHtml}
    `;
    el.chapterSectionsList.appendChild(card);
  }

  // CAFM Categories (Summary -> CAFM -> Formulas & Journal Entries / Theory)
  function renderCafmCategories() {
    const cafmData = window.NASH_CAFM_FORMULAS;
    const theoryData = window.NASH_CAFM_THEORY;
    const cafmStats = getCafmStats(cafmData);
    const theoryStats = getCafmTheoryStats(theoryData);

    el.cafmCategoriesGrid.innerHTML = "";

    const categories = [
      {
        title: "Formulas & Journal Entries",
        badge1: `${cafmStats.totalChapters} Chapters`,
        badge2: `${cafmStats.totalFormulas} Formulas · ${cafmStats.totalJournalEntries} Entries`,
        desc: "Chapter-wise financial management formula sheets and Accounting for Share Capital journal entries.",
        cta: "Open Formulas & Journal Entries",
        cls: "summary-category-card summary-category-card--gold",
        onOpen: () => navigateTo("cafm-chapters", { cafmChapterId: null })
      },
      {
        title: "Theory",
        badge1: `${theoryStats.totalChapters} Chapters`,
        badge2: `${theoryStats.totalQuestions} Theory Q&As`,
        desc: "Complete chapter-wise CAFM theory question bank across Corporate Accounting & Financial Management. Click any question inside a chapter to reveal its answer.",
        cta: "Open Theory Chapters",
        cls: "summary-category-card",
        onOpen: () => {
          state.cafmTheoryPartFilter = "ALL";
          navigateTo("cafm-theory-chapters", { cafmTheoryChapterId: null });
        }
      }
    ];

    categories.forEach((item) => {
      const card = document.createElement("article");
      card.className = item.cls;
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">${escapeHtml(item.badge1)}</span>
            <span class="pill-tag">${escapeHtml(item.badge2)}</span>
          </div>
          <h2 class="card-title">${escapeHtml(item.title)}</h2>
          <p class="card-meta">${escapeHtml(item.desc)}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>${escapeHtml(item.cta)}</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;
      card.addEventListener("click", item.onOpen);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          item.onOpen();
        }
      });
      el.cafmCategoriesGrid.appendChild(card);
    });
  }

  // CAFM Chapter-wise Formulas (Summary -> CAFM -> Formulas & Journal Entries -> Chapters)
  function renderCafmChapters() {
    const cafmData = window.NASH_CAFM_FORMULAS;
    el.cafmChaptersGrid.innerHTML = "";
    if (!cafmData || !cafmData.chapters || !cafmData.chapters.length) {
      el.cafmChaptersGrid.innerHTML = `<div class="hero-card">No CAFM formula chapters loaded.</div>`;
      return;
    }

    cafmData.chapters.forEach((ch) => {
      const itemCount = ch.groups.reduce((sum, g) => sum + g.items.length, 0);
      const isJournal = ch.kind === "journal";
      const countLabel = isJournal
        ? `${itemCount} ${itemCount === 1 ? "Journal Entry" : "Journal Entries"}`
        : `${itemCount} ${itemCount === 1 ? "Formula" : "Formulas"}`;
      const card = document.createElement("article");
      card.className = "attempt-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Chapter ${escapeHtml(ch.chapterNumber)} &middot; ${escapeHtml(ch.sectionRef)}</span>
            <span class="pill-tag">${escapeHtml(countLabel)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(ch.title)}</h3>
          <p class="card-meta">${escapeHtml(ch.subtitle || "")}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Enter chapter</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openChapter = () => {
        state.cafmSearch = "";
        if (el.cafmSearchInput) el.cafmSearchInput.value = "";
        navigateTo("cafm-chapter-detail", { cafmChapterId: ch.id });
      };
      card.addEventListener("click", openChapter);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openChapter();
        }
      });

      el.cafmChaptersGrid.appendChild(card);
    });
  }

  function buildMathParts(parts) {
    const frag = document.createDocumentFragment();
    (parts || []).forEach((part) => {
      if (!part) return;
      if (part.type === "text") {
        const span = document.createElement("span");
        span.className = "math-text";
        span.textContent = part.value;
        frag.appendChild(span);
      } else if (part.type === "frac") {
        const frac = document.createElement("span");
        frac.className = "math-frac";

        const num = document.createElement("span");
        num.className = "math-num";
        num.appendChild(buildMathParts(part.num));

        const den = document.createElement("span");
        den.className = "math-den";
        den.appendChild(buildMathParts(part.den));

        frac.appendChild(num);
        frac.appendChild(den);
        frag.appendChild(frac);
      }
    });
    return frag;
  }

  function renderFormulaCellContent(item) {
    const wrapper = document.createElement("div");
    wrapper.className = "formula-cell";

    (item.expr || []).forEach((node) => {
      if (!node) return;
      if (node.type === "or") {
        const div = document.createElement("div");
        div.className = "formula-or-divider";
        div.textContent = node.label || "OR";
        wrapper.appendChild(div);
      } else if (node.type === "tagged") {
        const block = document.createElement("div");
        block.className = "formula-tagged";

        const label = document.createElement("div");
        label.className = "formula-method-tag";
        label.textContent = node.label || "";
        block.appendChild(label);

        const line = document.createElement("div");
        line.className = "formula-line";
        line.appendChild(buildMathParts(node.parts));
        block.appendChild(line);

        wrapper.appendChild(block);
      } else if (node.type === "line") {
        const line = document.createElement("div");
        line.className = "formula-line";
        line.appendChild(buildMathParts(node.parts));
        wrapper.appendChild(line);
      }
    });

    if (item.notes && item.notes.length) {
      const notesList = document.createElement("ul");
      notesList.className = "formula-notes-list";
      item.notes.forEach((n) => {
        const li = document.createElement("li");
        li.textContent = n;
        notesList.appendChild(li);
      });
      wrapper.appendChild(notesList);
    }

    return wrapper;
  }

  function renderJournalCellContent(item) {
    const wrapper = document.createElement("div");
    wrapper.className = "journal-entry-box";

    (item.journalLines || []).forEach((line) => {
      if (!line) return;
      const row = document.createElement("div");
      const isCredit = line.side === "Cr";
      row.className = `journal-line ${isCredit ? "journal-credit" : "journal-debit"}`;
      row.textContent = line.text || "";
      wrapper.appendChild(row);
    });

    if (item.notes && item.notes.length) {
      const notesList = document.createElement("ul");
      notesList.className = "formula-notes-list";
      item.notes.forEach((n) => {
        const li = document.createElement("li");
        li.textContent = n;
        notesList.appendChild(li);
      });
      wrapper.appendChild(notesList);
    }

    return wrapper;
  }

  function renderCafmChapterDetail() {
    const cafmData = window.NASH_CAFM_FORMULAS;
    const chapters = (cafmData && cafmData.chapters) || [];
    const chapter = chapters.find((ch) => ch.id === state.selectedCafmChapterId);
    if (!chapter) {
      navigateTo("cafm-chapters");
      return;
    }

    const isJournal = chapter.kind === "journal";

    el.cafmCrumbChapter.textContent = chapter.title;
    el.cafmDetailBadge.textContent = `Paper 524 · CAFM · Chapter ${chapter.chapterNumber} (${chapter.sectionRef})`;
    el.cafmDetailTitle.textContent = chapter.title;
    el.cafmDetailDesc.textContent = chapter.subtitle || "";

    const totalItems = chapter.groups.reduce((s, g) => s + g.items.length, 0);
    el.cafmSummaryPill.innerHTML = `
      <div class="sections-summary-num">${totalItems}</div>
      <div class="sections-summary-label">${isJournal ? (totalItems === 1 ? "Journal Entry" : "Journal Entries") : (totalItems === 1 ? "Formula" : "Formulas")}</div>
    `;
    el.cafmSearchInput.placeholder = isJournal
      ? `Search journal entries or quick revision points inside ${chapter.title}...`
      : `Search formulas inside ${chapter.title}...`;

    const query = state.cafmSearch.trim().toLowerCase();
    const filteredGroups = chapter.groups
      .map((group) => {
        const items = query
          ? group.items.filter((item) => {
              const journalHay = (item.journalLines || []).map((l) => l.text).join(" ");
              const hay = `${group.title} ${item.name} ${item.searchText || ""} ${journalHay} ${(item.notes || []).join(" ")}`.toLowerCase();
              return hay.includes(query);
            })
          : group.items;
        return { ...group, items };
      })
      .filter((group) => group.items.length > 0);

    const rawPoints = chapter.quickRevisionPoints || [];
    const filteredPoints = rawPoints
      .map((text, idx) => ({ num: idx + 1, text }))
      .filter((pt) => !query || pt.text.toLowerCase().includes(query) || "quick revision points".includes(query));

    el.cafmFormulasList.innerHTML = "";
    if (!filteredGroups.length && !filteredPoints.length) {
      const empty = document.createElement("div");
      empty.className = "hero-card";
      empty.textContent = `No ${isJournal ? "journal entries or revision points" : "formulas"} matched "${state.cafmSearch}" in ${chapter.title}.`;
      el.cafmFormulasList.appendChild(empty);
      return;
    }

    if (filteredGroups.length) {
      const card = document.createElement("article");
      card.className = "chapter-section-card";

      filteredGroups.forEach((group) => {
        const block = document.createElement("div");
        block.className = "chapter-group-block";

        const heading = document.createElement("h3");
        heading.className = "chapter-group-heading";
        heading.textContent = `${group.title} (${group.items.length})`;
        block.appendChild(heading);

        const tableWrap = document.createElement("div");
        tableWrap.className = "sections-table-wrap";

        const table = document.createElement("table");
        table.className = "sections-table cafm-formulas-table";

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        const thNum = document.createElement("th");
        thNum.style.width = "52px";
        thNum.style.textAlign = "center";
        thNum.textContent = "#";
        const thName = document.createElement("th");
        thName.textContent = isJournal ? "Transaction / Topic Case" : "Formula / Ratio";
        const thExpr = document.createElement("th");
        thExpr.textContent = isJournal ? "Journal Entry (Dr. / Cr.)" : "Expression & Key Variables";
        headRow.appendChild(thNum);
        headRow.appendChild(thName);
        headRow.appendChild(thExpr);
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        group.items.forEach((item) => {
          const tr = document.createElement("tr");

          const tdNum = document.createElement("td");
          tdNum.className = "col-num";
          tdNum.textContent = String(item.num);

          const tdName = document.createElement("td");
          tdName.className = "col-sec";
          tdName.textContent = item.name;

          const tdExpr = document.createElement("td");
          tdExpr.className = isJournal ? "col-desc col-journal" : "col-desc col-formula";
          tdExpr.appendChild(isJournal ? renderJournalCellContent(item) : renderFormulaCellContent(item));

          tr.appendChild(tdNum);
          tr.appendChild(tdName);
          tr.appendChild(tdExpr);
          tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        tableWrap.appendChild(table);
        block.appendChild(tableWrap);
        card.appendChild(block);
      });

      el.cafmFormulasList.appendChild(card);
    }

    if (filteredPoints.length) {
      const revCard = document.createElement("article");
      revCard.className = "chapter-section-card revision-points-card";

      const revBlock = document.createElement("div");
      revBlock.className = "chapter-group-block";

      const revHeading = document.createElement("h3");
      revHeading.className = "chapter-group-heading";
      revHeading.textContent = `Quick Revision Points (${filteredPoints.length})`;
      revBlock.appendChild(revHeading);

      const revList = document.createElement("ol");
      revList.className = "revision-points-list";

      filteredPoints.forEach((pt) => {
        const li = document.createElement("li");
        li.className = "revision-point-item";

        const badge = document.createElement("span");
        badge.className = "revision-point-num";
        badge.textContent = String(pt.num);

        const body = document.createElement("span");
        body.className = "revision-point-text";
        body.textContent = pt.text;

        li.appendChild(badge);
        li.appendChild(body);
        revList.appendChild(li);
      });

      revBlock.appendChild(revList);
      revCard.appendChild(revBlock);
      el.cafmFormulasList.appendChild(revCard);
    }
  }

  // CAFM Theory (Summary -> CAFM -> Theory -> Respective Chapters -> Click Question for Answer)
  function renderCafmTheoryChapters() {
    const theoryData = window.NASH_CAFM_THEORY;
    el.cafmTheoryChaptersGrid.innerHTML = "";
    if (!theoryData || !theoryData.chapters || !theoryData.chapters.length) {
      el.cafmTheoryChaptersGrid.innerHTML = `<div class="hero-card">No CAFM theory chapters loaded.</div>`;
      return;
    }

    document.querySelectorAll("[data-theory-part]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theoryPart === state.cafmTheoryPartFilter);
    });

    const chapters = theoryData.chapters.filter(
      (ch) => state.cafmTheoryPartFilter === "ALL" || ch.part === state.cafmTheoryPartFilter
    );

    chapters.forEach((ch) => {
      const qCount = ch.questions ? ch.questions.length : 0;
      const card = document.createElement("article");
      card.className = "attempt-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `
        <div>
          <div class="card-badge-row">
            <span class="pill-tag pill-tag-gold">Chapter ${escapeHtml(ch.chapterNumber)}</span>
            <span class="pill-tag">${qCount} ${qCount === 1 ? "Question" : "Questions"}</span>
          </div>
          <h3 class="card-title">${escapeHtml(ch.title)}</h3>
          <p class="card-meta">${escapeHtml(ch.part)} &middot; ${escapeHtml(ch.subtitle || "")}</p>
        </div>
        <div class="progress-wrap">
          <div class="progress-label">
            <span>Enter chapter</span>
            <span>Open &rarr;</span>
          </div>
        </div>
      `;

      const openChapter = () => {
        state.cafmTheorySearch = "";
        state.cafmTheoryExpandedIds = new Set();
        if (el.cafmTheorySearchInput) el.cafmTheorySearchInput.value = "";
        navigateTo("cafm-theory-detail", { cafmTheoryChapterId: ch.id });
      };
      card.addEventListener("click", openChapter);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openChapter();
        }
      });

      el.cafmTheoryChaptersGrid.appendChild(card);
    });
  }

  function renderTheoryAnswerBlock(blk) {
    if (!blk) return null;

    if (blk.type === "h") {
      const h = document.createElement("h4");
      h.className = "theory-answer-subheading";
      h.textContent = blk.text || "";
      return h;
    }

    if (blk.type === "p") {
      const p = document.createElement("p");
      p.className = "theory-answer-para";
      p.textContent = blk.text || "";
      return p;
    }

    if (blk.type === "ul") {
      const ul = document.createElement("ul");
      ul.className = "theory-answer-list";
      (blk.items || []).forEach((itemText) => {
        const li = document.createElement("li");
        li.textContent = itemText;
        ul.appendChild(li);
      });
      return ul;
    }

    if (blk.type === "ol") {
      const ol = document.createElement("ol");
      ol.className = "theory-answer-list theory-answer-ol";
      (blk.items || []).forEach((itemText) => {
        const li = document.createElement("li");
        li.textContent = itemText;
        ol.appendChild(li);
      });
      return ol;
    }

    if (blk.type === "formula") {
      const box = document.createElement("div");
      box.className = "theory-formula-box";
      box.textContent = blk.text || "";
      return box;
    }

    if (blk.type === "journal") {
      const box = document.createElement("div");
      box.className = "journal-entry-box theory-journal-box";
      (blk.lines || []).forEach((lineText) => {
        const row = document.createElement("div");
        const isCredit = /^To\s+/i.test(lineText.trim());
        row.className = `journal-line ${isCredit ? "journal-credit" : "journal-debit"}`;
        row.textContent = lineText;
        box.appendChild(row);
      });
      return box;
    }

    if (blk.type === "table") {
      const wrap = document.createElement("div");
      wrap.className = "sections-table-wrap theory-table-wrap";
      const table = document.createElement("table");
      table.className = "sections-table theory-table";

      if (blk.headers && blk.headers.length) {
        const thead = document.createElement("thead");
        const tr = document.createElement("tr");
        blk.headers.forEach((headText) => {
          const th = document.createElement("th");
          th.textContent = headText;
          tr.appendChild(th);
        });
        thead.appendChild(tr);
        table.appendChild(thead);
      }

      const tbody = document.createElement("tbody");
      (blk.rows || []).forEach((rowCells) => {
        const tr = document.createElement("tr");
        rowCells.forEach((cellText, colIdx) => {
          const td = document.createElement("td");
          if (colIdx === 0 && rowCells.length > 2) td.className = "col-sec";
          td.textContent = cellText;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      wrap.appendChild(table);
      return wrap;
    }

    return null;
  }

  function renderCafmTheoryDetail() {
    const theoryData = window.NASH_CAFM_THEORY;
    const chapters = (theoryData && theoryData.chapters) || [];
    const chapter = chapters.find((ch) => ch.id === state.selectedCafmTheoryChapterId);
    if (!chapter) {
      navigateTo("cafm-theory-chapters");
      return;
    }

    el.cafmTheoryCrumbChapter.textContent = `Ch. ${chapter.chapterNumber}: ${chapter.title}`;
    el.cafmTheoryDetailBadge.textContent = `Paper 524 · CAFM Theory · Chapter ${chapter.chapterNumber} · ${chapter.part}`;
    el.cafmTheoryDetailTitle.textContent = chapter.title;
    el.cafmTheoryDetailDesc.textContent = `${chapter.subtitle} — Click any question below to view its answer.`;

    const totalQ = chapter.questions.length;
    el.cafmTheorySummaryPill.innerHTML = `
      <div class="sections-summary-num">${totalQ}</div>
      <div class="sections-summary-label">${totalQ === 1 ? "Question" : "Questions"}</div>
    `;
    el.cafmTheorySearchInput.placeholder = `Search questions inside Chapter ${chapter.chapterNumber} (${chapter.title})...`;

    const query = state.cafmTheorySearch.trim().toLowerCase();
    const filteredQuestions = query
      ? chapter.questions.filter((q) => `question ${q.number} q${q.number} ${q.question}`.toLowerCase().includes(query))
      : chapter.questions;

    el.cafmTheoryQuestionsList.innerHTML = "";
    if (!filteredQuestions.length) {
      const empty = document.createElement("div");
      empty.className = "hero-card";
      empty.textContent = `No theory questions matched "${state.cafmTheorySearch}" in Chapter ${chapter.chapterNumber}.`;
      el.cafmTheoryQuestionsList.appendChild(empty);
      return;
    }

    filteredQuestions.forEach((q) => {
      const isExpanded = state.cafmTheoryExpandedIds.has(q.id);

      const card = document.createElement("article");
      card.className = `theory-question-card${isExpanded ? " is-expanded" : ""}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "theory-question-btn";
      btn.setAttribute("aria-expanded", String(isExpanded));

      const left = document.createElement("span");
      left.className = "theory-question-left";

      const numBadge = document.createElement("span");
      numBadge.className = "theory-q-num";
      numBadge.textContent = `Q${q.number}`;

      const qText = document.createElement("span");
      qText.className = "theory-q-text";
      qText.textContent = q.question;

      left.appendChild(numBadge);
      left.appendChild(qText);

      const right = document.createElement("span");
      right.className = "theory-q-toggle-hint";
      right.textContent = isExpanded ? "Hide Answer ▲" : "View Answer ▼";

      btn.appendChild(left);
      btn.appendChild(right);

      const answerPanel = document.createElement("div");
      answerPanel.className = `theory-answer-panel${isExpanded ? "" : " hidden"}`;

      const ansHeader = document.createElement("div");
      ansHeader.className = "theory-answer-label";
      ansHeader.textContent = "Answer";
      answerPanel.appendChild(ansHeader);

      const ansBody = document.createElement("div");
      ansBody.className = "theory-answer-body";
      (q.blocks || []).forEach((blk) => {
        const node = renderTheoryAnswerBlock(blk);
        if (node) ansBody.appendChild(node);
      });
      answerPanel.appendChild(ansBody);

      btn.addEventListener("click", () => {
        const willOpen = answerPanel.classList.contains("hidden");
        if (willOpen) {
          state.cafmTheoryExpandedIds.add(q.id);
          answerPanel.classList.remove("hidden");
          card.classList.add("is-expanded");
          btn.setAttribute("aria-expanded", "true");
          right.textContent = "Hide Answer ▲";
        } else {
          state.cafmTheoryExpandedIds.delete(q.id);
          answerPanel.classList.add("hidden");
          card.classList.remove("is-expanded");
          btn.setAttribute("aria-expanded", "false");
          right.textContent = "View Answer ▼";
        }
      });

      card.appendChild(btn);
      card.appendChild(answerPanel);
      el.cafmTheoryQuestionsList.appendChild(card);
    });
  }

  // Practice Timer
  function updateTimerDisplay() {
    const h = Math.floor(state.timerSeconds / 3600);
    const m = Math.floor((state.timerSeconds % 3600) / 60);
    const s = state.timerSeconds % 60;
    el.timerDisplay.textContent = [h, m, s].map((v) => String(v).padStart(2, "0")).join(":");
  }

  function toggleTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      el.timerToggleBtn.textContent = "Start";
      return;
    }
    el.timerToggleBtn.textContent = "Pause";
    state.timerInterval = setInterval(() => {
      if (state.timerSeconds > 0) {
        state.timerSeconds -= 1;
        updateTimerDisplay();
      } else {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
        el.timerToggleBtn.textContent = "Start";
      }
    }, 1000);
  }

  function resetTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
      el.timerToggleBtn.textContent = "Start";
    }
    state.timerSeconds = 3 * 60 * 60;
    updateTimerDisplay();
  }

  // Document Upload & Client-Side Parser Fallback
  function parsePlainTextDocument(text, attemptName, subjectCode) {
    const SUBJECT_INFO = {
      "521": { code: "521", slug: "jigl", name: "Jurisprudence, Interpretation & General Laws", shortName: "JIGL", displayOrder: 4 },
      "522": { code: "522", slug: "company-law", name: "Company Law & Practice", shortName: "Company Law", displayOrder: 1 },
      "523": { code: "523", slug: "setting-up-of-business", name: "Setting Up of Business, Industrial & Labour Laws", shortName: "Setting Up of Business", displayOrder: 2 },
      "524": { code: "524", slug: "cafm", name: "Corporate Accounting & Financial Management (CAFM / CIFM)", shortName: "CAFM (CIFM)", displayOrder: 3 }
    };

    const lines = text.split(/\r?\n/);
    const questions = [];
    let currentQ = null;
    let currentAns = null;

    lines.forEach((rawLine) => {
      const s = rawLine.trim();
      const qMatch = s.match(/^(?:Question\s*(?:No\.?\s*)?(\d+\s*A?)|(\d+)\.)\s*(.*)$/i);
      const aMatch = s.match(/^(Answer\s*(?:to\s*Question\s*No\.?\s*|No\.?\s*)?\d+\s*A?(?:\s*\([a-z0-9]+\))*)\s*:?\s*(.*)$/i);
      if (qMatch && /^Question/i.test(s)) {
        const qNum = (qMatch[1] || qMatch[2]).replace(/\s+/g, "").toUpperCase();
        currentQ = {
          id: `Q${qNum}`,
          number: qNum,
          title: `Question ${qNum}`,
          isAlternate: qNum.endsWith("A"),
          alternateOf: qNum.endsWith("A") ? `Q${qNum.slice(0, -1)}` : null,
          part: "",
          questionText: qMatch[3] || "",
          answers: []
        };
        questions.push(currentQ);
        currentAns = null;
      } else if (aMatch && currentQ) {
        currentAns = { label: aMatch[1], text: aMatch[2] || "" };
        currentQ.answers.push(currentAns);
      } else if (currentAns) {
        currentAns.text += (currentAns.text ? "\n" : "") + rawLine;
      } else if (currentQ) {
        currentQ.questionText += (currentQ.questionText ? "\n" : "") + rawLine;
      }
    });

    if (!questions.length) {
      questions.push({
        id: "Q1",
        number: "1",
        title: "Uploaded Document Questions",
        isAlternate: false,
        alternateOf: null,
        part: "",
        questionText: text.trim(),
        answers: [{ label: "Reference Note", text: "Upload a Guideline Answer document or append Answer 1(a)... sections to view model answers here." }]
      });
    }

    const code = subjectCode === "auto" ? "522" : subjectCode;
    const meta = SUBJECT_INFO[code] || SUBJECT_INFO["522"];
    return {
      id: `custom-${attemptName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      name: attemptName,
      shortName: attemptName,
      sessionOrder: 99,
      subjects: [
        {
          ...meta,
          paperNumber: Number(meta.code) - 520,
          description: `Uploaded Attempt · ${attemptName}`,
          questions
        }
      ]
    };
  }

  async function handleUploadSubmit(e) {
    e.preventDefault();
    const attemptName = el.uploadAttemptName.value.trim();
    const subjectChoice = el.uploadSubjectSelect.value;
    const file = el.uploadFileInput.files && el.uploadFileInput.files[0];
    if (!attemptName || !file) return;

    el.uploadStatusMsg.classList.remove("hidden", "error");
    el.uploadStatusMsg.textContent = "Processing document and building subject-wise question bank...";
    el.uploadSubmitBtn.disabled = true;

    try {
      let newAttempt = null;
      if (file.name.toLowerCase().endsWith(".json")) {
        const jsonData = JSON.parse(await file.text());
        newAttempt = jsonData.attempts ? jsonData.attempts[0] : jsonData;
        newAttempt.name = attemptName;
        newAttempt.shortName = attemptName;
      } else if (file.name.toLowerCase().endsWith(".pdf")) {
        const fd = new FormData();
        fd.append("attemptName", attemptName);
        fd.append("subjectCode", subjectChoice);
        fd.append("file", file);
        const resp = await fetch("/api/upload-pdf", {
          method: "POST",
          body: fd
        });
        if (!resp.ok) throw new Error(await resp.text());
        newAttempt = await resp.json();
      } else {
        const txt = await file.text();
        newAttempt = parsePlainTextDocument(txt, attemptName, subjectChoice);
      }

      state.customAttempts.unshift(newAttempt);
      saveJson(STORAGE_KEYS.customAttempts, state.customAttempts);
      el.uploadModal.classList.add("hidden");
      el.uploadAttemptForm.reset();
      el.uploadStatusMsg.classList.add("hidden");
      navigateTo("subjects", { attemptId: newAttempt.id });
    } catch (err) {
      el.uploadStatusMsg.classList.add("error");
      el.uploadStatusMsg.textContent =
        "Could not parse the uploaded PDF automatically. Please verify the PDF contains selectable text, or upload a .txt / .json file.";
    } finally {
      el.uploadSubmitBtn.disabled = false;
    }
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function countWords(str) {
    const trimmed = str.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  // Event Bindings
  function init() {
    const initialTheme = document.documentElement.getAttribute("data-theme") || localStorage.getItem(STORAGE_KEYS.theme) || "light";
    applyTheme(initialTheme);
    syncStudentIdentity();
    renderQuotes();
    updateTimerDisplay();

    const toggleTheme = () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
    };

    if (el.themeToggleBtn) el.themeToggleBtn.addEventListener("click", toggleTheme);

    // Top-left corner: NASH CS Executive -> Enter Name -> CS Begin & Future CS Certificate
    el.cornerBrandBtn.addEventListener("click", () => openCertificateModal(false));
    el.homeOpenCertBtn.addEventListener("click", () => openCertificateModal(false));

    // Top-right corner: NASLA -> Click Here -> PYQ Hub
    el.cornerNaslaBtn.addEventListener("click", () => navigateTo("pyq-hub"));
    // Home below motivational quotes: NASLA Click Here -> PYQ Hub, Summary -> Section Subjects
    el.homeNaslaClickHereBtn.addEventListener("click", () => navigateTo("pyq-hub"));
    el.homeSectionsClickHereBtn.addEventListener("click", () => navigateTo("section-subjects"));

    // Header nav & breadcrumbs
    el.navHomeBtn.addEventListener("click", () => navigateTo("home"));
    el.navAttemptsBtn.addEventListener("click", () => navigateTo("pyq-hub"));
    el.navSectionsBtn.addEventListener("click", () => navigateTo("section-subjects"));
    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.nav));
    });
    if (el.pyqChapterSubjectsBackBtn) {
      el.pyqChapterSubjectsBackBtn.addEventListener("click", () => navigateTo("pyq-hub"));
    }
    if (el.jiglPyqChaptersBackBtn) {
      el.jiglPyqChaptersBackBtn.addEventListener("click", () => navigateTo("pyq-chapter-subjects"));
    }
    if (el.jiglPyqDetailBackBtn) {
      el.jiglPyqDetailBackBtn.addEventListener("click", () => navigateTo("jigl-pyq-chapters"));
    }
    el.questionsCrumbAttempt.addEventListener("click", () => {
      navigateTo("subjects", { attemptId: state.selectedAttemptId });
    });
    el.summaryChaptersBackBtn.addEventListener("click", () => {
      navigateTo("summary-categories");
    });
    el.detailCrumbCategory.addEventListener("click", () => {
      navigateTo("summary-chapters", { category: state.selectedSummaryCategory });
    });
    el.detailBackChaptersBtn.addEventListener("click", () => {
      navigateTo("summary-chapters", { category: state.selectedSummaryCategory });
    });
    el.cafmCategoriesBackBtn.addEventListener("click", () => {
      navigateTo("section-subjects");
    });
    el.cafmChaptersBackBtn.addEventListener("click", () => {
      navigateTo("cafm-categories");
    });
    el.cafmDetailBackBtn.addEventListener("click", () => {
      navigateTo("cafm-chapters");
    });
    el.cafmTheoryChaptersBackBtn.addEventListener("click", () => {
      navigateTo("cafm-categories");
    });
    el.cafmTheoryDetailBackBtn.addEventListener("click", () => {
      navigateTo("cafm-theory-chapters");
    });

    // Quotes shuffle & exit banner close
    el.shuffleQuoteBtn.addEventListener("click", () => {
      state.quoteIdx = (state.quoteIdx + 1) % MOTIVATIONAL_QUOTES.length;
      renderQuotes();
    });
    el.exitQuoteClose.addEventListener("click", () => {
      el.exitQuoteBanner.classList.add("hidden");
    });

    // Certificate Modal events
    el.nameEntryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = el.studentNameInput.value.trim();
      if (!entered) return;
      state.studentName = entered;
      localStorage.setItem(STORAGE_KEYS.name, entered);
      syncStudentIdentity();
      showCertificateView(entered);
    });

    el.certEditNameBtn.addEventListener("click", () => openCertificateModal(true));
    el.certPrintBtn.addEventListener("click", () => window.print());
    el.certComeOutBtn.addEventListener("click", () => closeCertificateModal(true));
    el.certModalCloseX.addEventListener("click", () => closeCertificateModal(true));
    el.certModal.addEventListener("click", (e) => {
      if (e.target === el.certModal) closeCertificateModal(true);
    });

    // Search & Filters
    el.attemptSearchInput.addEventListener("input", (e) => handleGlobalSearch(e.target.value));
    el.sectionSearchInput.addEventListener("input", (e) => {
      state.sectionSearch = e.target.value;
      renderChapterSections();
    });
    el.cafmSearchInput.addEventListener("input", (e) => {
      state.cafmSearch = e.target.value;
      renderCafmChapterDetail();
    });
    el.cafmTheorySearchInput.addEventListener("input", (e) => {
      state.cafmTheorySearch = e.target.value;
      renderCafmTheoryDetail();
    });
    el.cafmTheoryExpandAllBtn.addEventListener("click", () => {
      const theoryData = window.NASH_CAFM_THEORY;
      const chapters = (theoryData && theoryData.chapters) || [];
      const chapter = chapters.find((ch) => ch.id === state.selectedCafmTheoryChapterId);
      if (!chapter) return;
      chapter.questions.forEach((q) => state.cafmTheoryExpandedIds.add(q.id));
      renderCafmTheoryDetail();
    });
    el.cafmTheoryCollapseAllBtn.addEventListener("click", () => {
      state.cafmTheoryExpandedIds.clear();
      renderCafmTheoryDetail();
    });
    if (el.jiglPyqSearchInput) {
      el.jiglPyqSearchInput.addEventListener("input", (e) => {
        state.jiglSearch = e.target.value;
        renderJiglPyqDetail();
      });
    }
    if (el.jiglPyqExpandAllBtn) {
      el.jiglPyqExpandAllBtn.addEventListener("click", () => {
        const subjectData = getSelectedPyqSubjectData();
        const chapters = (subjectData && subjectData.chapters) || [];
        const chapter = chapters.find((ch) => ch.id === state.selectedJiglChapterId);
        if (!chapter) return;
        getFilteredJiglQuestions(chapter).forEach((q) => state.jiglExpandedIds.add(q.id));
        renderJiglPyqDetail();
      });
    }
    if (el.jiglPyqCollapseAllBtn) {
      el.jiglPyqCollapseAllBtn.addEventListener("click", () => {
        state.jiglExpandedIds.clear();
        renderJiglPyqDetail();
      });
    }
    document.querySelectorAll("[data-theory-part]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.cafmTheoryPartFilter = btn.dataset.theoryPart;
        renderCafmTheoryChapters();
      });
    });
    el.questionFilterInput.addEventListener("input", (e) => {
      state.questionSearch = e.target.value;
      renderQuestions();
    });
    document.querySelectorAll(".part-filters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.partFilter = btn.dataset.part;
        renderQuestions();
      });
    });

    // Timer
    el.timerToggleBtn.addEventListener("click", toggleTimer);
    el.timerResetBtn.addEventListener("click", resetTimer);

    // Upload modal
    el.openUploadModalBtn.addEventListener("click", () => {
      el.uploadModal.classList.remove("hidden");
      el.uploadStatusMsg.classList.add("hidden");
    });
    el.uploadModalCloseX.addEventListener("click", () => el.uploadModal.classList.add("hidden"));
    el.uploadModal.addEventListener("click", (e) => {
      if (e.target === el.uploadModal) el.uploadModal.classList.add("hidden");
    });
    el.uploadAttemptForm.addEventListener("submit", handleUploadSubmit);

    // Study Assistant Chatbot
    initChatbot();
  }

  function appendInlineFormattedText(parent, text) {
    const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
    let lastIdx = 0;
    let match;
    while ((match = tokenRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        parent.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        const strong = document.createElement("strong");
        strong.textContent = token.slice(2, -2);
        parent.appendChild(strong);
      } else if (token.startsWith("`") && token.endsWith("`")) {
        const code = document.createElement("code");
        code.textContent = token.slice(1, -1);
        parent.appendChild(code);
      }
      lastIdx = match.index + token.length;
    }
    if (lastIdx < text.length) {
      parent.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function renderChatFormattedText(container, rawText) {
    container.textContent = "";
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    let currentList = null;

    lines.forEach((rawLine) => {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        currentList = null;
        return;
      }
      const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
      const numMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
      if (bulletMatch || numMatch) {
        if (!currentList) {
          currentList = document.createElement("ul");
          container.appendChild(currentList);
        }
        const li = document.createElement("li");
        appendInlineFormattedText(li, bulletMatch ? bulletMatch[1] : numMatch[1]);
        currentList.appendChild(li);
      } else {
        currentList = null;
        const p = document.createElement("p");
        const cleanHeading = trimmed.replace(/^#{1,6}\s+/, "");
        appendInlineFormattedText(p, cleanHeading);
        container.appendChild(p);
      }
    });
  }

  function getCurrentStudyContext() {
    if (state.view === "jigl-pyq-detail") {
      const meta = getSelectedPyqSubjectMeta();
      const data = getPyqSubjectDataByMeta(meta);
      const ch = data && data.chapters ? data.chapters.find((c) => c.id === state.selectedJiglChapterId) : null;
      if (ch) return `Chapter-Wise PYQ — ${meta.displayTitle} (Paper ${meta.paperCode}), Lesson ${ch.lessonNumber || ch.number}: ${ch.title}`;
    }
    if (state.view === "questions" && state.selectedAttemptId && state.selectedSubjectSlug) {
      const att = findAttempt(state.selectedAttemptId);
      const sub = findSubject(att, state.selectedSubjectSlug);
      if (att && sub) return `Attempt-Wise PYQ — ${att.name}, ${sub.name} (Paper ${sub.code})`;
    }
    if (state.view === "chapter-sections" && state.selectedChapterId) {
      return `Summary — Company Law & Practice (${state.selectedSummaryCategory})`;
    }
    if (state.view === "cafm-chapter-detail" || state.view === "cafm-theory-detail") {
      return "Summary — Corporate Accounting & Financial Management (CAFM)";
    }
    return `Current screen: ${state.view}`;
  }

  function renderChatMessages() {
    if (!el.chatbotMessages) return;
    el.chatbotMessages.textContent = "";

    if (!state.chatMessages.length) {
      const welcome = document.createElement("div");
      welcome.className = "chatbot-welcome";

      const title = document.createElement("h3");
      title.className = "chatbot-welcome-title";
      title.textContent = "Ask anything in CS Executive Group 1";

      const desc = document.createElement("p");
      desc.className = "chatbot-welcome-text";
      desc.textContent = "Get instant explanations of Companies Act sections, case laws, SBILL labour laws, JIGL statutes, and CAFM formulas.";

      const sugWrap = document.createElement("div");
      sugWrap.className = "chatbot-suggestions";
      [
        "Explain Section 185 (Loans to Directors) with exceptions",
        "Summarize quorum and 21 clear days' notice for General Meetings",
        "Explain Debt-Equity Ratio and Capital Gearing formulas in CAFM"
      ].forEach((promptText) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chatbot-suggestion-btn";
        btn.textContent = promptText;
        btn.addEventListener("click", () => sendChatMessage(promptText));
        sugWrap.appendChild(btn);
      });

      welcome.appendChild(title);
      welcome.appendChild(desc);
      welcome.appendChild(sugWrap);
      el.chatbotMessages.appendChild(welcome);
      return;
    }

    state.chatMessages.forEach((msg) => {
      const bubble = document.createElement("div");
      bubble.className = `chatbot-msg chatbot-msg--${msg.role}${msg.isError ? " chatbot-msg--error" : ""}`;
      if (msg.role === "assistant" && !msg.text && msg.streaming) {
        const dots = document.createElement("span");
        dots.className = "chatbot-typing-dots";
        dots.appendChild(document.createElement("span"));
        dots.appendChild(document.createElement("span"));
        dots.appendChild(document.createElement("span"));
        bubble.appendChild(dots);
      } else if (msg.role === "assistant" && !msg.isError) {
        renderChatFormattedText(bubble, msg.text);
      } else {
        bubble.textContent = msg.text;
      }
      el.chatbotMessages.appendChild(bubble);
    });

    el.chatbotMessages.scrollTop = el.chatbotMessages.scrollHeight;
  }

  function toggleChatbot(forceOpen) {
    state.chatOpen = typeof forceOpen === "boolean" ? forceOpen : !state.chatOpen;
    if (el.chatbotDrawer) {
      el.chatbotDrawer.classList.toggle("hidden", !state.chatOpen);
    }
    if (el.chatbotFab) {
      el.chatbotFab.setAttribute("aria-expanded", String(state.chatOpen));
    }
    if (state.chatOpen) {
      renderChatMessages();
      if (el.chatbotInput) setTimeout(() => el.chatbotInput.focus(), 40);
    }
  }

  async function sendChatMessage(rawText) {
    if (state.chatBusy) return;
    const text = String(rawText || "").trim();
    if (!text) return;

    const priorHistory = state.chatMessages
      .filter((m) => !m.isError && m.text)
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text }));

    state.chatMessages.push({ role: "user", text });
    const assistantMsg = { role: "assistant", text: "", streaming: true, isError: false };
    state.chatMessages.push(assistantMsg);
    state.chatBusy = true;

    if (el.chatbotInput) {
      el.chatbotInput.value = "";
      el.chatbotInput.style.height = "auto";
    }
    if (el.chatbotSendBtn) el.chatbotSendBtn.disabled = true;
    renderChatMessages();

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: priorHistory,
          context: getCurrentStudyContext()
        })
      });

      const contentType = resp.headers.get("content-type") || "";
      if (!resp.ok || !contentType.includes("text/event-stream")) {
        const errPayload = await resp.json().catch(() => ({}));
        throw new Error(errPayload.error || `Request failed (${resp.status})`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (value) {
          buffer += decoder.decode(value, { stream: !done });
        }
        const events = buffer.split("\n\n");
        buffer = done ? "" : (events.pop() || "");

        for (const evt of events) {
          if (!evt.trim()) continue;
          const line = evt.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          const payload = JSON.parse(line.slice(6));
          if (payload.type === "delta" && payload.text) {
            assistantMsg.text += payload.text;
            renderChatMessages();
          } else if (payload.type === "error") {
            throw new Error(payload.error || "Chat response failed");
          }
        }
        if (done) break;
      }

      if (!assistantMsg.text.trim()) {
        throw new Error("No response received from Gemini.");
      }
    } catch (err) {
      assistantMsg.isError = true;
      assistantMsg.text = err && err.message ? err.message : "Unable to get a response right now.";
    } finally {
      assistantMsg.streaming = false;
      state.chatBusy = false;
      if (el.chatbotSendBtn) el.chatbotSendBtn.disabled = false;
      renderChatMessages();
    }
  }

  function initChatbot() {
    if (!el.chatbotFab || !el.chatbotDrawer) return;

    el.chatbotFab.addEventListener("click", () => toggleChatbot());
    if (el.chatbotCloseBtn) {
      el.chatbotCloseBtn.addEventListener("click", () => toggleChatbot(false));
    }
    if (el.chatbotClearBtn) {
      el.chatbotClearBtn.addEventListener("click", () => {
        if (state.chatBusy) return;
        state.chatMessages = [];
        renderChatMessages();
      });
    }
    if (el.chatbotForm) {
      el.chatbotForm.addEventListener("submit", (e) => {
        e.preventDefault();
        sendChatMessage(el.chatbotInput ? el.chatbotInput.value : "");
      });
    }
    if (el.chatbotInput) {
      el.chatbotInput.addEventListener("input", () => {
        el.chatbotInput.style.height = "auto";
        el.chatbotInput.style.height = `${Math.min(el.chatbotInput.scrollHeight, 110)}px`;
      });
      el.chatbotInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendChatMessage(el.chatbotInput.value);
        }
      });
    }
    renderChatMessages();
  }

  init();
})();
