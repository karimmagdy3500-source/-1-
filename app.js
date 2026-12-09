/* ============================================================
   js/app.js — منصة البرمجة (الصف الأول الثانوي)
   ============================================================ */

// 1. إعداد Supabase (استبدل القيم ببيانات مشروعك من Supabase Dashboard -> Settings -> API)
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

const sb = (window.supabase && SUPABASE_URL.startsWith('http'))
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// 2. شارات الطلاب (STUDENT_BADGES)
const STUDENT_BADGES = [
  { minAvg: 90, label: '🏆 بطل البرمجة', cls: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700' },
  { minAvg: 75, label: '⭐ مبرمج متميز', cls: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700' },
  { minAvg: 50, label: '⚡ متدرب واعد', cls: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' },
  { minAvg: 0,  label: '🌱 مبتدئ نشيط', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700' }
];

// 3. أسئلة افتراضية في حالة عدم اتصال Supabase أو خلو الجدول
const FALLBACK_QUESTIONS = [
  {
    id: 'local-1',
    title: 'ما هي الدالة المستخدمة لطباعة مخرجات في Console بلغة JavaScript؟',
    code: 'let greeting = "Hello";\nconsole.log(greeting);',
    option_a: 'print()',
    option_b: 'console.log()',
    option_c: 'echo()',
    option_d: 'write.out()',
    correct_option: 'B',
    explanation: 'الدالة console.log() هي الطريقة القياسية في JavaScript لطباعة القيم والرسائل في وحدة التحكم (Console).'
  },
  {
    id: 'local-2',
    title: 'ما ناتج تنفيذ الكود التالي؟',
    code: 'let x = 10;\nlet y = 5;\nconsole.log(x + y * 2);',
    option_a: '30',
    option_b: '25',
    option_c: '20',
    option_d: '15',
    correct_option: 'C',
    explanation: 'الضرب يسبق الجمع؛ لذلك 5 * 2 = 10 ثم 10 + 10 = 20.'
  },
  {
    id: 'local-3',
    title: 'أي كلمة مفتاحية تُستخدم لتعريف ثابت لا تتغير قيمته بعد إسنادها؟',
    code: 'const PI = 3.14;',
    option_a: 'var',
    option_b: 'let',
    option_c: 'const',
    option_d: 'static',
    correct_option: 'C',
    explanation: 'الكلمة المفتاحية const تُعرّف ثابتاً لا يمكن إعادة إسناد قيمة جديدة له.'
  }
];

// 4. أمثلة وتحديات معمل JavaScript
const JS_PRESETS = {
  vars: `// المتغيرات والعمليات الحسابية
let price = 120;
let discount = 20;
let finalPrice = price - discount;
console.log("السعر النهائي: " + finalPrice);`,

  cond: `// الجمل الشرطية if / else
let degree = 88;
if (degree >= 85) {
  console.log("ممتاز 🌟");
} else if (degree >= 50) {
  console.log("ناجح 👍");
} else {
  console.log("يحتاج مراجعة");
}`,

  loop: `// الحلقة التكرارية for
for (let i = 1; i <= 4; i++) {
  console.log("خطوة رقم " + i);
}`,

  func: `// تعريف واستدعاء دالة function
function square(num) {
  return num * num;
}
console.log("مربع العدد 6 هو: " + square(6));`
};

const JS_CHALLENGES = [
  {
    title: 'التحدي 1: مجموع عددين',
    desc: 'عرّف متغيرين a = 7 و b = 8 ثم اطبع مجموعهما في سطر واحد باستخدام console.log.',
    expected: '15'
  },
  {
    title: 'التحدي 2: الترحيب بالطالب',
    desc: 'عرّف متغير name = "أحمد" واطبع الجملة: مرحباً أحمد',
    expected: 'مرحباً أحمد'
  },
  {
    title: 'التحدي 3: عدّ تصاعدي بسيط',
    desc: 'اطبع الأرقام 1 ثم 2 ثم 3 كل رقم في سطر باستخدام console.log.',
    expected: '1\n2\n3'
  }
];

const BANNER_SLIDES = [
  'جرّب كتابة الكود وتشغيله في معمل JavaScript بنفسك، وبعدين اختبر فهمك في قسم الاختبارات.',
  'احفظ درجاتك وتابع تطور مستواك وشاراتك التفاعلية من خلال حسابك الشخصي.',
  'راجع مذكرات وكتب PDF باستمرار وطبّق كل قاعدة بمثال عملي صغير.'
];

// 5. حالة التطبيق
let currentUser = null;
let currentProfile = null;
let isSignupMode = false;
let questions = [];
let currentQIndex = 0;
let score = 0;
let answeredCurrent = false;
let activeChallengeIndex = 0;
let tickerIndex = 0;

// ---------- الوضع الداكن / الفاتح ----------
function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.classList.toggle('dark', isDark);
  localStorage.setItem('platform_theme', isDark ? 'dark' : 'light');

  const icon = document.getElementById('themeIcon');
  const label = document.getElementById('themeLabel');
  if (icon) icon.textContent = isDark ? '☀️' : '🌙';
  if (label) label.textContent = isDark ? 'فاتح' : 'داكن';
}

function initTheme() {
  const saved = localStorage.getItem('platform_theme');
  if (saved === 'dark' || saved === 'light') {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(prefersDark ? 'dark' : 'light');
  }

  const btn = document.getElementById('themeToggleBtn');
  if (btn) {
    btn.addEventListener('click', () => {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(next);
    });
  }
}

// ---------- رسائل البانر والأكورديون ----------
function initBannerAndAccordions() {
  const textEl = document.getElementById('animatedBannerText');
  const dotsEl = document.getElementById('tickerDots');

  function setSlide(idx) {
    tickerIndex = (idx + BANNER_SLIDES.length) % BANNER_SLIDES.length;
    if (textEl) {
      textEl.classList.remove('animate-text-drop');
      void textEl.offsetWidth;
      textEl.textContent = BANNER_SLIDES[tickerIndex];
      textEl.classList.add('animate-text-drop');
    }
    if (dotsEl) {
      dotsEl.querySelectorAll('.ticker-btn').forEach((btn, i) => {
        const active = i === tickerIndex;
        btn.className = active
          ? 'ticker-btn px-2.5 py-0.5 rounded-md text-xs font-bold bg-indigo-600 text-white transition'
          : 'ticker-btn px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 transition';
      });
    }
  }

  if (dotsEl) {
    dotsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.ticker-btn');
      if (!btn) return;
      setSlide(Number(btn.dataset.slide || 0));
    });
  }

  setInterval(() => setSlide(tickerIndex + 1), 6000);

  document.querySelectorAll('.accordion-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      if (item) item.classList.toggle('is-open');
    });
  });
}

// ---------- المصادقة والملف الشخصي ----------
function renderAuthArea() {
  const authArea = document.getElementById('authArea');
  const userStatus = document.getElementById('userStatus');
  const toggleAdminBtn = document.getElementById('toggleAdminBtn');
  const togglePdfAdminBtn = document.getElementById('togglePdfAdminBtn');
  const isAdmin = currentProfile?.role === 'admin';

  if (toggleAdminBtn) toggleAdminBtn.classList.toggle('hidden', !isAdmin);
  if (togglePdfAdminBtn) togglePdfAdminBtn.classList.toggle('hidden', !isAdmin);

  if (!isAdmin) {
    document.getElementById('adminSection')?.classList.add('hidden');
    document.getElementById('pdfAdminBox')?.classList.add('hidden');
  }

  if (!authArea) return;

  if (!currentUser) {
    if (userStatus) {
      userStatus.textContent = 'وضع التجربة المباشرة — يمكنك تصفح المنصة أو تسجيل الدخول لحفظ درجاتك';
    }
    authArea.innerHTML = `
      <button id="openLoginBtn" type="button" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition active:scale-95 shadow-sm">
        دخول / إنشاء حساب
      </button>
    `;
    document.getElementById('openLoginBtn')?.addEventListener('click', () => openAuthModal(false));
    return;
  }

  const displayName = currentProfile?.full_name || currentUser.email?.split('@')[0] || 'طالب';
  const avatarUrl = currentProfile?.avatar_url || '';
  if (userStatus) {
    userStatus.textContent = `مرحباً ${displayName}${isAdmin ? ' (مدير المنصة)' : ''}`;
  }

  const avatarHtml = avatarUrl
    ? `<img src="${avatarUrl}" alt="${displayName}" class="w-7 h-7 rounded-full object-cover" />`
    : `<span class="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">${displayName.slice(0, 1)}</span>`;

  authArea.innerHTML = `
    <button id="profileMenuBtn" type="button" class="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-95">
      ${avatarHtml}
      <span class="max-w-[120px] truncate">${displayName}</span>
      <span>▾</span>
    </button>
    <div id="profileDropdown" class="hidden absolute left-0 top-12 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-1.5 z-40 space-y-1">
      <button id="openProfileSettingsBtn" type="button" class="w-full text-right px-3 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition">
        👤 الملف الشخصي والدرجات
      </button>
      <button id="logoutBtn" type="button" class="w-full text-right px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition">
        تسجيل الخروج
      </button>
    </div>
  `;

  const menuBtn = document.getElementById('profileMenuBtn');
  const dropdown = document.getElementById('profileDropdown');
  menuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown?.classList.toggle('hidden');
  });
  document.addEventListener('click', () => dropdown?.classList.add('hidden'), { once: true });

  document.getElementById('openProfileSettingsBtn')?.addEventListener('click', () => {
    dropdown?.classList.add('hidden');
    openProfileSettings();
  });

  document.getElementById('logoutBtn')?.addEventListener('click', async () => {
    if (sb) await sb.auth.signOut();
    currentUser = null;
    currentProfile = null;
    document.getElementById('profileSettingsSection')?.classList.add('hidden');
    renderAuthArea();
  });
}

function openAuthModal(signup = false) {
  isSignupMode = signup;
  const modal = document.getElementById('authModal');
  const title = document.getElementById('authModalTitle');
  const nameField = document.getElementById('fullNameField');
  const submitBtn = document.getElementById('authSubmitBtn');
  const switchBtn = document.getElementById('switchAuthModeBtn');
  const msg = document.getElementById('authMsg');

  if (msg) msg.textContent = '';
  if (title) title.textContent = signup ? 'إنشاء حساب جديد' : 'تسجيل الدخول';
  if (nameField) nameField.classList.toggle('hidden', !signup);
  if (submitBtn) submitBtn.textContent = signup ? 'إنشاء الحساب' : 'دخول';
  if (switchBtn) {
    switchBtn.textContent = signup
      ? 'لديك حساب بالفعل؟ سجل دخولك'
      : 'ليس لديك حساب؟ أنشئ حساباً جديداً';
  }

  modal?.classList.remove('hidden');
  modal?.classList.add('flex');
}

function closeAuthModal() {
  const modal = document.getElementById('authModal');
  modal?.classList.add('hidden');
  modal?.classList.remove('flex');
}

async function loadUserProfile() {
  if (!sb || !currentUser) return;
  const { data } = await sb
    .from('profiles')
    .select('id, full_name, role, avatar_url')
    .eq('id', currentUser.id)
    .single();
  currentProfile = data || { id: currentUser.id, full_name: currentUser.user_metadata?.full_name || '', role: 'student', avatar_url: '' };
}

function updateBadgeFromScores(rows = []) {
  const badgeEl = document.getElementById('studentBadgePill');
  if (!badgeEl) return;

  if (!rows.length) {
    const base = STUDENT_BADGES[STUDENT_BADGES.length - 1];
    badgeEl.className = `text-xs font-extrabold px-3 py-1.5 rounded-xl border ${base.cls}`;
    badgeEl.textContent = base.label;
    return;
  }

  const avg = rows.reduce((acc, r) => {
    const pct = r.total ? (Number(r.score || 0) / Number(r.total)) * 100 : 0;
    return acc + pct;
  }, 0) / rows.length;

  const matched = STUDENT_BADGES.find((b) => avg >= b.minAvg) || STUDENT_BADGES[STUDENT_BADGES.length - 1];
  badgeEl.className = `text-xs font-extrabold px-3 py-1.5 rounded-xl border ${matched.cls}`;
  badgeEl.textContent = `${matched.label} (${Math.round(avg)}%)`;
}

async function loadQuizHistory() {
  const container = document.getElementById('quizHistoryContainer');
  if (!container) return;

  if (!sb || !currentUser) {
    container.innerHTML = '<p class="text-xs text-slate-500 dark:text-slate-400">سجّل الدخول لعرض سجل درجاتك المحفوظة.</p>';
    updateBadgeFromScores([]);
    return;
  }

  container.innerHTML = '<p class="text-xs text-slate-500 dark:text-slate-400">جاري تحميل سجل الدرجات...</p>';
  const { data, error } = await sb
    .from('quiz_results')
    .select('id, score, total, created_at')
    .eq('user_id', currentUser.id)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error || !data || !data.length) {
    container.innerHTML = '<p class="text-xs text-slate-500 dark:text-slate-400">لا توجد محاولات مسجلة بعد.</p>';
    updateBadgeFromScores([]);
    return;
  }

  updateBadgeFromScores(data);

  const rowsHtml = data.map((row, idx) => {
    const dateStr = row.created_at ? new Date(row.created_at).toLocaleDateString('ar-EG') : '-';
    return `
      <tr class="border-t border-slate-200/70 dark:border-slate-700/70">
        <td class="text-xs font-bold">${idx + 1}</td>
        <td class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">${row.score} / ${row.total}</td>
        <td class="text-xs text-slate-500 dark:text-slate-400">${dateStr}</td>
      </tr>
    `;
  }).join('');

  container.innerHTML = `
    <div class="overflow-x-auto">
      <table class="w-full text-right">
        <thead>
          <tr>
            <th>#</th>
            <th>الدرجة</th>
            <th>التاريخ</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;
}

function openProfileSettings() {
  if (!currentUser) {
    openAuthModal(false);
    return;
  }
  const section = document.getElementById('profileSettingsSection');
  section?.classList.remove('hidden');

  const nameInput = document.getElementById('profileFullNameInput');
  const emailDisplay = document.getElementById('profileEmailDisplay');
  const preview = document.getElementById('settingsAvatarPreview');

  if (nameInput) nameInput.value = currentProfile?.full_name || '';
  if (emailDisplay) emailDisplay.value = currentUser.email || '';

  if (preview) {
    preview.innerHTML = currentProfile?.avatar_url
      ? `<img src="${currentProfile.avatar_url}" alt="Avatar" class="w-full h-full object-cover" />`
      : `<span class="text-2xl font-extrabold text-indigo-600">${(currentProfile?.full_name || currentUser.email || 'U').slice(0, 1).toUpperCase()}</span>`;
  }

  loadQuizHistory();
  section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initAuthAndProfileEvents() {
  document.getElementById('closeAuthModal')?.addEventListener('click', closeAuthModal);
  document.getElementById('switchAuthModeBtn')?.addEventListener('click', () => openAuthModal(!isSignupMode));

  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('authMsg');
    if (!sb) {
      if (msg) msg.textContent = 'يرجى ضبط بيانات Supabase في js/app.js أولاً.';
      return;
    }

    const email = document.getElementById('authEmail')?.value.trim();
    const password = document.getElementById('authPassword')?.value || '';
    const fullName = document.getElementById('authFullName')?.value.trim() || '';

    if (msg) msg.textContent = 'جاري المعالجة...';

    if (isSignupMode) {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });
      if (error) {
        if (msg) msg.textContent = error.message;
        return;
      }
      if (data.user) {
        await sb.from('profiles').upsert({
          id: data.user.id,
          full_name: fullName,
          role: 'student'
        });
      }
      if (msg) msg.textContent = 'تم إنشاء الحساب! راجع بريدك لتأكيد الحساب إذا لزم الأمر.';
    } else {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        if (msg) msg.textContent = error.message;
        return;
      }
      currentUser = data.user;
      await loadUserProfile();
      renderAuthArea();
      closeAuthModal();
    }
  });

  document.getElementById('closeProfileSettingsBtn')?.addEventListener('click', () => {
    document.getElementById('profileSettingsSection')?.classList.add('hidden');
  });

  document.getElementById('refreshScoresBtn')?.addEventListener('click', loadQuizHistory);

  document.getElementById('profileNameForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('profileMsg');
    const fullName = document.getElementById('profileFullNameInput')?.value.trim() || '';
    if (!sb || !currentUser) return;

    const { error } = await sb.from('profiles').update({ full_name: fullName }).eq('id', currentUser.id);
    if (error) {
      if (msg) msg.textContent = 'تعذر حفظ الاسم: ' + error.message;
      return;
    }
    currentProfile = { ...(currentProfile || {}), full_name: fullName };
    renderAuthArea();
    if (msg) msg.textContent = 'تم حفظ الاسم بنجاح ✅';
  });

  document.getElementById('avatarFileInput')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    const msg = document.getElementById('profileMsg');
    if (!file || !sb || !currentUser) return;

    if (file.size > 2 * 1024 * 1024) {
      if (msg) msg.textContent = 'حجم الصورة أكبر من 2 ميجابايت.';
      return;
    }

    const ext = file.name.split('.').pop() || 'png';
    const filePath = `${currentUser.id}/avatar-${Date.now()}.${ext}`;

    const { error: uploadError } = await sb.storage.from('avatars').upload(filePath, file, { upsert: true });
    if (uploadError) {
      if (msg) msg.textContent = 'خطأ أثناء رفع الصورة: ' + uploadError.message;
      return;
    }

    const { data: pub } = sb.storage.from('avatars').getPublicUrl(filePath);
    const avatarUrl = pub?.publicUrl || '';

    await sb.from('profiles').update({ avatar_url: avatarUrl }).eq('id', currentUser.id);
    currentProfile = { ...(currentProfile || {}), avatar_url: avatarUrl };
    renderAuthArea();
    openProfileSettings();
    if (msg) msg.textContent = 'تم تحديث الصورة الشخصية ✅';
  });

  document.getElementById('removeAvatarBtn')?.addEventListener('click', async () => {
    const msg = document.getElementById('profileMsg');
    if (!sb || !currentUser) return;
    await sb.from('profiles').update({ avatar_url: '' }).eq('id', currentUser.id);
    currentProfile = { ...(currentProfile || {}), avatar_url: '' };
    renderAuthArea();
    openProfileSettings();
    if (msg) msg.textContent = 'تم حذف الصورة الشخصية.';
  });
}

// ---------- نظام الاختبارات ----------
function updateQuizProgress() {
  const bar = document.getElementById('quizProgressBar');
  const pctEl = document.getElementById('quizProgressPct');
  const labelEl = document.getElementById('quizProgressLabel');
  if (!questions.length) {
    if (bar) bar.style.width = '0%';
    if (pctEl) pctEl.textContent = '0%';
    return;
  }
  const pct = Math.round(((currentQIndex + (answeredCurrent ? 1 : 0)) / questions.length) * 100);
  if (bar) bar.style.width = `${pct}%`;
  if (pctEl) pctEl.textContent = `${pct}%`;
  if (labelEl) labelEl.textContent = `السؤال ${Math.min(currentQIndex + 1, questions.length)} من ${questions.length}`;
}

function renderQuestion() {
  const container = document.getElementById('quizContent');
  const badge = document.getElementById('scoreBadge');
  if (badge) badge.textContent = `النقاط: ${score}`;
  updateQuizProgress();

  if (!container) return;

  if (!questions.length) {
    container.innerHTML = '<p class="text-sm text-slate-500 dark:text-slate-400">لا توجد أسئلة متاحة حالياً.</p>';
    return;
  }

  if (currentQIndex >= questions.length) {
    saveScoreToSupabase();
    container.innerHTML = `
      <div class="space-y-4 py-4 animate-fade-in">
        <h3 class="text-xl font-extrabold text-indigo-700 dark:text-indigo-400">أنهيت الاختبار بنجاح! 🎉</h3>
        <p class="text-base font-bold">نتيجتك: ${score} من ${questions.length}</p>
        <button id="restartQuizBtn" type="button" class="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition">
          إعادة المحاولة
        </button>
      </div>
    `;
    document.getElementById('restartQuizBtn')?.addEventListener('click', () => {
      currentQIndex = 0;
      score = 0;
      answeredCurrent = false;
      renderQuestion();
    });
    return;
  }

  const q = questions[currentQIndex];
  const opts = [
    { key: 'A', val: q.option_a },
    { key: 'B', val: q.option_b },
    { key: 'C', val: q.option_c },
    { key: 'D', val: q.option_d }
  ].filter((o) => o.val);

  const codeBlock = q.code
    ? `<pre dir="ltr" class="p-3.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs text-left overflow-x-auto">${q.code}</pre>`
    : '';

  container.innerHTML = `
    <div class="space-y-4 text-right animate-fade-in">
      <h3 class="text-base sm:text-lg font-extrabold">${currentQIndex + 1}. ${q.title}</h3>
      ${codeBlock}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        ${opts.map((o) => `
          <button type="button" data-opt="${o.key}" class="opt-btn flex items-center gap-3 text-right transition cursor-pointer">
            <span class="font-bold">${o.key}</span>
            <span>${o.val}</span>
          </button>
        `).join('')}
      </div>
      <div id="qFeedback" class="hidden text-xs sm:text-sm leading-relaxed"></div>
      <div class="flex justify-end">
        <button id="qNext" type="button" class="hidden bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition">
          ${currentQIndex + 1 === questions.length ? 'عرض النتيجة النهائية' : 'السؤال التالي ←'}
        </button>
      </div>
    </div>
  `;

  container.querySelectorAll('.opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (answeredCurrent) return;
      answeredCurrent = true;
      const chosen = btn.dataset.opt;
      const isCorrect = chosen === q.correct_option;
      if (isCorrect) score += 1;

      container.querySelectorAll('.opt-btn').forEach((b) => {
        b.disabled = true;
        if (b.dataset.opt === q.correct_option) {
          b.classList.add('border-emerald-500', 'animate-pop');
        } else if (b.dataset.opt === chosen && !isCorrect) {
          b.classList.add('border-rose-400', 'animate-shake');
        }
      });

      const feedback = document.getElementById('qFeedback');
      if (feedback) {
        feedback.classList.remove('hidden');
        feedback.innerHTML = isCorrect
          ? `<span class="font-bold text-emerald-600 dark:text-emerald-400">إجابة صحيحة! 👏</span> ${q.explanation || ''}`
          : `<span class="font-bold text-rose-600 dark:text-rose-400">إجابة غير صحيحة — الصحيح هو (${q.correct_option}).</span> ${q.explanation || ''}`;
      }

      document.getElementById('qNext')?.classList.remove('hidden');
      if (badge) badge.textContent = `النقاط: ${score}`;
      updateQuizProgress();
    });
  });

  document.getElementById('qNext')?.addEventListener('click', () => {
    currentQIndex += 1;
    answeredCurrent = false;
    renderQuestion();
  });
}

async function saveScoreToSupabase() {
  if (!sb || !currentUser || !questions.length) return;
  await sb.from('quiz_results').insert({
    user_id: currentUser.id,
    score,
    total: questions.length
  });
}

async function loadQuestions() {
  if (sb) {
    const { data, error } = await sb.from('questions').select('*').order('id', { ascending: true });
    if (!error && data && data.length) {
      questions = data;
      renderQuestion();
      renderAdminQuestions();
      return;
    }
  }
  questions = FALLBACK_QUESTIONS;
  renderQuestion();
  renderAdminQuestions();
}

// ---------- لوحة الأدمن للأسئلة ----------
function resetQuestionForm() {
  document.getElementById('qEditId').value = '';
  document.getElementById('addQuestionForm')?.reset();
  document.getElementById('questionFormHeading').textContent = 'لوحة إدارة الأسئلة (Admin)';
  document.getElementById('saveQuestionBtn').textContent = '+ حفظ وإضافة السؤال لبنك الأسئلة';
  document.getElementById('cancelQuestionEditBtn')?.classList.add('hidden');
}

function renderAdminQuestions() {
  const list = document.getElementById('adminQuestionsList');
  if (!list) return;

  if (!questions.length) {
    list.innerHTML = '<p class="text-xs text-slate-500">لا توجد أسئلة حالياً.</p>';
    return;
  }

  list.innerHTML = questions.map((q) => `
    <div class="p-4 rounded-2xl flex flex-wrap justify-between items-start gap-3">
      <div class="space-y-1 text-right">
        <p class="text-sm font-bold">${q.title}</p>
        <p class="text-xs text-slate-500">الإجابة الصحيحة: <strong>${q.correct_option}</strong></p>
        ${q.code ? `<pre dir="ltr" class="text-xs overflow-x-auto mt-2">${q.code}</pre>` : ''}
      </div>
      <div class="flex gap-2">
        <button type="button" data-edit-q="${q.id}" class="edit-q-btn text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-3 py-1.5 rounded-lg font-bold">تعديل</button>
        <button type="button" data-del-q="${q.id}" class="del-q-btn text-xs bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-3 py-1.5 rounded-lg font-bold">حذف</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('.edit-q-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = questions.find((item) => String(item.id) === String(btn.dataset.editQ));
      if (!target) return;
      document.getElementById('qEditId').value = target.id;
      document.getElementById('qTitle').value = target.title || '';
      document.getElementById('qCode').value = target.code || '';
      document.getElementById('optA').value = target.option_a || '';
      document.getElementById('optB').value = target.option_b || '';
      document.getElementById('optC').value = target.option_c || '';
      document.getElementById('optD').value = target.option_d || '';
      document.getElementById('correctOpt').value = target.correct_option || 'A';
      document.getElementById('qExplanation').value = target.explanation || '';
      document.getElementById('questionFormHeading').textContent = 'تعديل سؤال موجود';
      document.getElementById('saveQuestionBtn').textContent = 'حفظ التعديلات';
      document.getElementById('cancelQuestionEditBtn')?.classList.remove('hidden');
      document.getElementById('adminSection')?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  list.querySelectorAll('.del-q-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.delQ;
      const msg = document.getElementById('adminMsg');
      if (!sb) {
        if (msg) msg.textContent = 'الحذف الفعلي يتطلب اتصال Supabase.';
        return;
      }
      const { error } = await sb.from('questions').delete().eq('id', id);
      if (error) {
        if (msg) msg.textContent = 'خطأ أثناء الحذف: ' + error.message;
        return;
      }
      if (msg) msg.textContent = 'تم حذف السؤال ✅';
      await loadQuestions();
    });
  });
}

function initAdminEvents() {
  document.getElementById('toggleAdminBtn')?.addEventListener('click', () => {
    document.getElementById('adminSection')?.classList.toggle('hidden');
  });
  document.getElementById('closeAdminBtn')?.addEventListener('click', () => {
    document.getElementById('adminSection')?.classList.add('hidden');
  });
  document.getElementById('cancelQuestionEditBtn')?.addEventListener('click', resetQuestionForm);

  document.getElementById('addQuestionForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('adminMsg');
    if (!sb) {
      if (msg) msg.textContent = 'يرجى ربط Supabase لحفظ الأسئلة في قاعدة البيانات.';
      return;
    }

    const editId = document.getElementById('qEditId').value;
    const payload = {
      title: document.getElementById('qTitle').value.trim(),
      code: document.getElementById('qCode').value.trim() || null,
      option_a: document.getElementById('optA').value.trim(),
      option_b: document.getElementById('optB').value.trim(),
      option_c: document.getElementById('optC').value.trim(),
      option_d: document.getElementById('optD').value.trim(),
      correct_option: document.getElementById('correctOpt').value,
      explanation: document.getElementById('qExplanation').value.trim() || null
    };

    const res = editId
      ? await sb.from('questions').update(payload).eq('id', editId)
      : await sb.from('questions').insert(payload);

    if (res.error) {
      if (msg) msg.textContent = 'خطأ أثناء الحفظ: ' + res.error.message;
      return;
    }

    if (msg) msg.textContent = editId ? 'تم تحديث السؤال بنجاح ✅' : 'تمت إضافة السؤال بنجاح ✅';
    resetQuestionForm();
    await loadQuestions();
  });
}

// ---------- مذكرات وكتب PDF ----------
async function loadPdfResources() {
  const container = document.getElementById('pdfListContainer');
  if (!container) return;

  if (!sb) {
    container.innerHTML = '<div class="col-span-full text-xs text-slate-500 dark:text-slate-400 py-2">اربط Supabase لعرض المذكرات المحفوظة من قاعدة البيانات.</div>';
    return;
  }

  const { data, error } = await sb.from('pdf_resources').select('*').order('id', { ascending: false });
  if (error || !data || !data.length) {
    container.innerHTML = '<div class="col-span-full text-xs text-slate-500 dark:text-slate-400 py-2">لا توجد مذكرات PDF مضافة حالياً.</div>';
    return;
  }

  const isAdmin = currentProfile?.role === 'admin';
  container.innerHTML = data.map((item) => `
    <div class="space-y-3 text-right">
      <div class="flex items-center justify-between gap-2">
        <span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">${item.category || 'مذكرة'}</span>
        ${isAdmin ? `
          <div class="flex gap-1.5">
            <button type="button" data-edit-pdf="${item.id}" class="edit-pdf-btn text-xs text-indigo-600 dark:text-indigo-400 font-bold">تعديل</button>
            <button type="button" data-del-pdf="${item.id}" class="del-pdf-btn text-xs text-rose-600 dark:text-rose-400 font-bold">حذف</button>
          </div>
        ` : ''}
      </div>
      <h3>${item.title}</h3>
      ${item.description ? `<p class="text-xs text-slate-500 dark:text-slate-400">${item.description}</p>` : ''}
      <div>
        <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="inline-block text-xs font-bold px-4 py-2 transition">
          فتح / تحميل PDF ↗
        </a>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.edit-pdf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = data.find((r) => String(r.id) === String(btn.dataset.editPdf));
      if (!item) return;
      document.getElementById('pdfAdminBox')?.classList.remove('hidden');
      document.getElementById('pdfEditId').value = item.id;
      document.getElementById('pdfTitleInput').value = item.title || '';
      document.getElementById('pdfCategoryInput').value = item.category || 'مذكرة';
      document.getElementById('pdfUrlInput').value = item.url || '';
      document.getElementById('pdfDescInput').value = item.description || '';
      document.getElementById('pdfFormHeading').textContent = 'تعديل مذكرة PDF';
    });
  });

  container.querySelectorAll('.del-pdf-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await sb.from('pdf_resources').delete().eq('id', btn.dataset.delPdf);
      await loadPdfResources();
    });
  });
}

function initPdfEvents() {
  document.getElementById('togglePdfAdminBtn')?.addEventListener('click', () => {
    document.getElementById('pdfAdminBox')?.classList.toggle('hidden');
  });
  document.getElementById('cancelPdfEditBtn')?.addEventListener('click', () => {
    document.getElementById('pdfEditId').value = '';
    document.getElementById('pdfResourceForm')?.reset();
    document.getElementById('pdfFormHeading').textContent = 'إضافة كتاب أو مذكرة PDF جديدة';
    document.getElementById('pdfAdminBox')?.classList.add('hidden');
  });

  document.getElementById('pdfResourceForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = document.getElementById('pdfAdminMsg');
    if (!sb) {
      if (msg) msg.textContent = 'يرجى ربط Supabase أولاً.';
      return;
    }

    const editId = document.getElementById('pdfEditId').value;
    const payload = {
      title: document.getElementById('pdfTitleInput').value.trim(),
      category: document.getElementById('pdfCategoryInput').value,
      url: document.getElementById('pdfUrlInput').value.trim(),
      description: document.getElementById('pdfDescInput').value.trim() || null
    };

    const res = editId
      ? await sb.from('pdf_resources').update(payload).eq('id', editId)
      : await sb.from('pdf_resources').insert(payload);

    if (res.error) {
      if (msg) msg.textContent = 'خطأ: ' + res.error.message;
      return;
    }

    if (msg) msg.textContent = 'تم حفظ المذكرة بنجاح ✅';
    document.getElementById('pdfEditId').value = '';
    document.getElementById('pdfResourceForm')?.reset();
    await loadPdfResources();
  });
}

// ---------- معمل JavaScript والتحديات ----------
function runEditorCode() {
  const editor = document.getElementById('jsEditor');
  const outputEl = document.getElementById('jsOutput');
  if (!editor || !outputEl) return '';

  const logs = [];
  const fakeConsole = {
    log: (...args) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
    error: (...args) => logs.push('Error: ' + args.join(' ')),
    warn: (...args) => logs.push('Warning: ' + args.join(' '))
  };

  try {
    const fn = new Function('console', editor.value);
    fn(fakeConsole);
    const resultText = logs.join('\n');
    outputEl.className = 'p-4 rounded-xl bg-slate-900 text-emerald-300 font-mono text-sm min-h-[110px] overflow-x-auto text-left border border-slate-800';
    outputEl.textContent = resultText || '// تم التنفيذ بدون مخرجات في console.log';
    return resultText;
  } catch (err) {
    const errText = `${err.name}: ${err.message}`;
    outputEl.className = 'p-4 rounded-xl bg-slate-900 text-rose-400 font-mono text-sm min-h-[110px] overflow-x-auto text-left border border-rose-800/60';
    outputEl.textContent = errText;
    return errText;
  }
}

function renderChallenge(index = 0) {
  activeChallengeIndex = index;
  const ch = JS_CHALLENGES[index] || JS_CHALLENGES[0];
  document.getElementById('challengeTitle').textContent = ch.title;
  document.getElementById('challengeDesc').textContent = ch.desc;
  document.getElementById('challengeExpected').textContent = ch.expected;
  document.getElementById('challengeCheckResult').textContent = '';

  document.querySelectorAll('#challengeTabs .ch-tab').forEach((btn, i) => {
    const active = i === activeChallengeIndex;
    btn.className = active
      ? 'ch-tab text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white transition'
      : 'ch-tab text-xs font-bold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition';
  });
}

function initJsLab() {
  renderChallenge(0);

  document.getElementById('runJsBtn')?.addEventListener('click', runEditorCode);

  document.getElementById('clearJsBtn')?.addEventListener('click', () => {
    const outputEl = document.getElementById('jsOutput');
    const resEl = document.getElementById('challengeCheckResult');
    if (outputEl) {
      outputEl.className = 'p-4 rounded-xl bg-slate-900 text-slate-200 font-mono text-sm min-h-[110px] overflow-x-auto text-left border border-slate-800';
      outputEl.textContent = '// سيظهر ناتج الكود هنا...';
    }
    if (resEl) resEl.textContent = '';
  });

  document.querySelectorAll('#jsPresetsBar .preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = JS_PRESETS[btn.dataset.preset];
      const editor = document.getElementById('jsEditor');
      if (code && editor) {
        editor.value = code;
        runEditorCode();
      }
    });
  });

  document.getElementById('challengeTabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('.ch-tab');
    if (!tab) return;
    renderChallenge(Number(tab.dataset.ch || 0));
  });

  document.getElementById('checkChallengeBtn')?.addEventListener('click', () => {
    const actual = runEditorCode().trim().replace(/\r\n/g, '\n');
    const expected = (JS_CHALLENGES[activeChallengeIndex]?.expected || '').trim().replace(/\r\n/g, '\n');
    const resEl = document.getElementById('challengeCheckResult');
    if (!resEl) return;

    if (actual === expected) {
      resEl.className = 'text-xs font-bold text-emerald-600 dark:text-emerald-400 min-h-[18px]';
      resEl.textContent = 'ممتاز! النتيجة مطابقة للمخرج المتوقع تماماً 🎉';
    } else {
      resEl.className = 'text-xs font-bold text-rose-600 dark:text-rose-400 min-h-[18px]';
      resEl.textContent = 'النتيجة لم تطابق المخرج المتوقع بعد؛ راجع الكود وحاول مرة أخرى.';
    }
  });
}

// ---------- التشغيل المبدئي ----------
document.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  initBannerAndAccordions();
  initAuthAndProfileEvents();
  initAdminEvents();
  initPdfEvents();
  initJsLab();

  if (sb) {
    const { data: { session } } = await sb.auth.getSession();
    currentUser = session?.user || null;
    if (currentUser) await loadUserProfile();
  }

  renderAuthArea();
  await loadQuestions();
  await loadPdfResources();
});