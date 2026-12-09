/* ============================================================
   js/ai-agent.js — المساعد الذكي المستقل (الصف الأول الثانوي)
   ============================================================ */

(function () {
  // ضع هنا رابط Supabase Edge Function أو نقطة نهاية الذكاء الاصطناعي عند الربط الفعلي
const AI_ENDPOINT_URL = 'https://pliaszamxbbeeuhfyww.supabase.co/functions/v1/ai-tutor';
  function buildAiWidget() {
    if (document.getElementById('aiTutorBtn')) return;

    const root = document.createElement('div');
    root.id = 'aiTutorRoot';
    root.innerHTML = `
      <button
        id="aiTutorBtn"
        type="button"
        aria-label="فتح المساعد الذكي"
        class="fixed bottom-6 left-6 z-50 flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-3 rounded-full shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer"
      >
        <span>🤖</span>
        <span class="text-xs sm:text-sm">المساعد الذكي</span>
      </button>

      <div
        id="aiTutorModal"
        class="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-xs hidden flex justify-end transition-opacity duration-200"
      >
        <div
          id="aiTutorContainer"
          class="w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-r border-slate-200 dark:border-slate-800 transition-transform duration-300 translate-x-full"
        >
          <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 class="font-extrabold text-slate-800 dark:text-slate-100 text-sm">مساعد البرمجة الذكي</h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">اسأل عن JavaScript والأسئلة أو كود المعمل</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                id="aiClearChatBtn"
                type="button"
                title="مسح المحادثة"
                class="px-2.5 py-1.5 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                مسح
              </button>
              <button
                id="aiCloseBtn"
                type="button"
                aria-label="إغلاق المساعد الذكي"
                class="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-base leading-none"
              >
                ✕
              </button>
            </div>
          </div>

          <div id="aiChatMessages" class="flex-1 p-4 overflow-y-auto space-y-3 text-sm">
            <div class="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-3.5 rounded-2xl leading-relaxed text-xs sm:text-sm">
              أهلاً بك! أنا مساعدك الذكي في البرمجة وJavaScript. اكتب سؤالك أو استخدم الأزرار السريعة بالأسفل لمساعدتك خطوة بخطوة.
            </div>
          </div>

          <div class="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/80 space-y-2">
            <div class="flex gap-2 overflow-x-auto pb-1 text-xs no-scrollbar">
              <button
                type="button"
                data-ai-prompt="اشرح لي كود المعمل الحالي ببساطة"
                class="ai-quick-btn px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition whitespace-nowrap"
              >
                💡 اشرح كود المعمل
              </button>
              <button
                type="button"
                data-ai-prompt="ما الفرق بين let و const في JavaScript؟"
                class="ai-quick-btn px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition whitespace-nowrap"
              >
                ❓ let vs const
              </button>
              <button
                type="button"
                data-ai-prompt="ساعدني أفهم ليه كودي فيه خطأ"
                class="ai-quick-btn px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition whitespace-nowrap"
              >
                🛠️ مساعدة في خطأ
              </button>
            </div>

            <form id="aiTutorForm" class="flex gap-2 items-center">
              <input
                id="aiInput"
                type="text"
                placeholder="اكتب سؤالك هنا..."
                class="flex-1 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
                required
              />
              <button
                type="submit"
                class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition shrink-0"
              >
                إرسال
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(root);

    document.getElementById('aiTutorBtn')?.addEventListener('click', () => window.toggleAiTutor(true));
    document.getElementById('aiCloseBtn')?.addEventListener('click', () => window.toggleAiTutor(false));
    document.getElementById('aiTutorModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'aiTutorModal') window.toggleAiTutor(false);
    });

    document.getElementById('aiClearChatBtn')?.addEventListener('click', () => {
      const box = document.getElementById('aiChatMessages');
      if (!box) return;
      box.innerHTML = `
        <div class="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-3.5 rounded-2xl leading-relaxed text-xs sm:text-sm">
          تم مسح المحادثة. اسألني أي سؤال جديد في البرمجة أو JavaScript!
        </div>
      `;
    });

    document.querySelectorAll('.ai-quick-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-ai-prompt') || '';
        if (prompt) askAiAgent(prompt);
      });
    });

    document.getElementById('aiTutorForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('aiInput');
      const text = (input?.value || '').trim();
      if (!text) return;
      input.value = '';
      askAiAgent(text);
    });
  }

  function appendChatBubble(role, text) {
    const box = document.getElementById('aiChatMessages');
    if (!box) return null;

    const bubble = document.createElement('div');
    bubble.className = role === 'user'
      ? 'bg-indigo-600 text-white p-3 rounded-2xl mr-auto max-w-[85%] text-xs sm:text-sm leading-relaxed whitespace-pre-wrap'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-3.5 rounded-2xl ml-auto max-w-[88%] text-xs sm:text-sm leading-relaxed whitespace-pre-wrap border border-slate-200/60 dark:border-slate-700/60';
    bubble.textContent = text;
    box.appendChild(bubble);
    box.scrollTop = box.scrollHeight;
    return bubble;
  }

  function getLabContextCode() {
    const editor = document.getElementById('jsEditor');
    return editor ? editor.value.trim() : '';
  }

  async function askAiAgent(question) {
    appendChatBubble('user', question);
    const loadingBubble = appendChatBubble('ai', 'جاري التفكير وتجهيز الشرح...');

    const labCode = getLabContextCode();

    if (!AI_ENDPOINT_URL) {
      if (loadingBubble) {
        loadingBubble.textContent =
          'واجهة المساعد الذكي جاهزة ومربوطة بالصفحة بنجاح.\n\n' +
          'لإرسال الأسئلة فعلياً والحصول على إجابات ذكية، اضبط قيمة AI_ENDPOINT_URL في js/ai-agent.js برابط الـ Edge Function الخاص بك.\n' +
          (labCode ? 'تم التقاط كود المعمل الحالي تلقائياً وجاهز للإرسال مع سؤالك.' : '');
      }
      return;
    }

    try {
      const response = await fetch(AI_ENDPOINT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          labCode
        })
      });

      const data = await response.json();
      if (loadingBubble) {
        loadingBubble.textContent = data.reply || data.answer || 'لم يتم استلام نص إجابة واضح.';
      }
    } catch (err) {
      if (loadingBubble) {
        loadingBubble.textContent = 'حدث خطأ أثناء الاتصال بالمساعد الذكي: ' + err.message;
      }
    }
  }

  window.toggleAiTutor = function (forceOpen) {
    const modal = document.getElementById('aiTutorModal');
    const container = document.getElementById('aiTutorContainer');
    if (!modal || !container) return;

    const shouldOpen = typeof forceOpen === 'boolean'
      ? forceOpen
      : modal.classList.contains('hidden');

    if (shouldOpen) {
      modal.classList.remove('hidden');
      setTimeout(() => container.classList.remove('translate-x-full'), 15);
    } else {
      container.classList.add('translate-x-full');
      setTimeout(() => modal.classList.add('hidden'), 280);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildAiWidget);
  } else {
    buildAiWidget();
  }
})();