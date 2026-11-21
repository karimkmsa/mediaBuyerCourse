import { useEffect, useState } from 'react'
import { M, W, P } from './data.js'
import { MCQ } from './mcq.js'

const KEY = 'mb_course_v3'
const EMPTY = { d: {}, a: {}, r: {}, m: {} }
const yt = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q.replace('|', ' '))
const gg = (q) => 'https://www.google.com/search?q=' + encodeURIComponent(q)
const LABEL = { read: ['📖', 'اقرأ'], watch: ['▶️', 'شاهد'], quiz: ['✍️', 'جاوب'], proj: ['🛠️', 'طبّق'] }
const stepsOf = (i) => (W[i].p !== undefined ? ['read', 'watch', 'quiz', 'proj'] : ['read', 'watch', 'quiz'])
const done = (s, i, k) => (k === 'quiz' ? W[i].q.every((_, j) => s.r[`${i}-${j}`]) && (MCQ[i] || []).every((_, j) => s.m[`${i}-${j}`] !== undefined) : !!s.d[`${i}-${k}`])
const weekDone = (s, i) => stepsOf(i).every((k) => done(s, i, k))
const card = 'rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
const btn = 'rounded-xl bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
const ghost = 'rounded-xl border border-blue-600 px-4 py-2 font-semibold text-blue-700 dark:text-blue-300'

function useProgress() {
  const [s, set] = useState(() => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return EMPTY } })
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} }, [s])
  return [s, set]
}

function Step({ i, k, s, set, onDone }) {
  const w = W[i]
  const mcqs = MCQ[i] || []
  const a = (cls, href, t) => <a className={cls + ' block'} href={href} target="_blank" rel="noopener noreferrer">{t}</a>
  const finish = (
    <button className={btn + ' mt-4 w-full'} onClick={() => { set((p) => ({ ...p, d: { ...p.d, [`${i}-${k}`]: true } })); onDone() }}>
      {k === 'proj' ? 'خلصت المشروع ✓' : k === 'read' ? 'خلصت القراءة، الخطوة اللي بعدها ←' : 'خلصت المشاهدة، الخطوة اللي بعدها ←'}
    </button>
  )
  if (k === 'read') return (
    <div>
      <p className="mb-3 text-slate-600 dark:text-slate-300">اقرأ المقالين بالترتيب: الأول يشرح الفكرة، والتاني يعلمك المصطلحات الإنجليزية. اضغط على المقال وهيفتح في صفحة جديدة.</p>
      <div className="grid gap-2">{w.art.map((t, j) => a(ghost, gg(t), `${j + 1}. ${t}`))}</div>
      {!done(s, i, k) && finish}
    </div>
  )
  if (k === 'watch') return (
    <div>
      <p className="mb-3 text-slate-600 dark:text-slate-300">ابدأ بالفيديو العربي عشان تفهم، وبعدين الإنجليزي عشان تتعود على لغة المجال. لو فيديو مش متاح اختار غيره في نفس الموضوع.</p>
      <div className="grid gap-2">{a(ghost, yt(w.vid[0]), '▶ الفيديو العربي: ' + w.vid[0])}{a(ghost, yt(w.vid[1]), '▶ English video: ' + w.vid[1])}</div>
      {!done(s, i, k) && finish}
    </div>
  )
  if (k === 'quiz') return (
    <div>
      <p className="mb-3 text-slate-600 dark:text-slate-300">الاختيار من متعدد بيصحّح فوراً. المقالي اكتب إجابتك بنفسك الأول وبعدين اعرض الإجابة النموذجية وقارن. خلّص كل الأسئلة عشان الخطوة تكتمل.</p>
      {mcqs.length > 0 && <h3 className="mt-2 font-bold">اختيار من متعدد ({mcqs.length})</h3>}
      {mcqs.map(([q, opts, c, why], j) => {
        const key = `${i}-${j}`, a = s.m[key]
        return (
          <div key={key} className="my-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="font-semibold">{j + 1}. {q}</p>
            {opts.map((o, n) => {
              let cls = 'border-slate-200 hover:border-blue-500 dark:border-slate-700'
              if (a !== undefined && n === c) cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950'
              else if (a !== undefined && n === a) cls = 'border-red-600 bg-red-50 dark:bg-red-950'
              return (
                <button key={n} disabled={a !== undefined} onClick={() => set((p) => ({ ...p, m: { ...p.m, [key]: n } }))}
                  className={`my-1.5 block w-full rounded-lg border px-3 py-2 text-start ${cls}`}>
                  {a !== undefined && n === c ? '✓ ' : a === n ? '✗ ' : ''}{o}
                </button>
              )
            })}
            {a !== undefined && <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{a === c ? 'إجابة صحيحة. ' : 'مش دقيقة. '}{why}</p>}
          </div>
        )
      })}
      {mcqs.length > 0 && mcqs.every((_, j) => s.m[`${i}-${j}`] !== undefined) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
          <b>نتيجة الاختيار من متعدد: {mcqs.filter((x, j) => s.m[`${i}-${j}`] === x[2]).length} من {mcqs.length}</b>
          <button className={ghost + ' ms-auto'} onClick={() => set((p) => { const m = { ...p.m }; mcqs.forEach((_, j) => delete m[`${i}-${j}`]); return { ...p, m } })}>إعادة المحاولة</button>
        </div>
      )}
      <h3 className="mt-5 font-bold">أسئلة مقالية ({w.q.length})</h3>
      {w.q.map(([q, ans], j) => {
        const key = `${i}-${j}`
        return (
          <div key={j} className="my-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <p className="font-semibold">{mcqs.length + j + 1}. {q}</p>
            <textarea rows={3} value={s.a[key] || ''} placeholder="اكتب إجابتك هنا..."
              onChange={(e) => set((p) => ({ ...p, a: { ...p.a, [key]: e.target.value } }))}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-transparent p-2 dark:border-slate-600" />
            {s.r[key]
              ? <p className="mt-2 rounded-lg bg-emerald-50 p-3 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">✓ الإجابة النموذجية: {ans}</p>
              : <button className={ghost + ' mt-2'} onClick={() => set((p) => ({ ...p, r: { ...p.r, [key]: true } }))}>اعرض الإجابة النموذجية</button>}
          </div>
        )
      })}
    </div>
  )
  const pr = P[w.p]
  return (
    <div>
      <p className="font-semibold">{pr.t}</p>
      <p className="my-2 text-slate-600 dark:text-slate-300">السيناريو: {pr.s}</p>
      {pr.h && <p className="mb-2 rounded-lg bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-100">{pr.h}</p>}
      <p className="font-semibold">المطلوب تسليمه في ملف واحد:</p>
      <ol className="my-2 list-decimal space-y-1 ps-6">{pr.d.map((x) => <li key={x}>{x}</li>)}</ol>
      {!done(s, i, k) && finish}
    </div>
  )
}

function Week({ i, s, set, go }) {
  const w = W[i], steps = stepsOf(i)
  const first = steps.findIndex((k) => !done(s, i, k))
  const [open, setOpen] = useState(first < 0 ? 0 : first)
  return (
    <div className="mt-4">
      <button className="mb-3 text-blue-700 dark:text-blue-300" onClick={() => go(null)}>→ رجوع للخريطة</button>
      <p className="text-sm text-slate-500">الأسبوع {i + 1} من 12 • الوقت المتوقع 10–14 ساعة</p>
      <h1 className="text-2xl font-extrabold leading-snug">{w.ar}</h1>
      <p className="mt-2 mb-4 rounded-xl bg-blue-50 p-3 dark:bg-blue-950">🎯 {w.d}</p>
      {steps.map((k, n) => {
        const dn = done(s, i, k), cur = n === first, isOpen = open === n
        return (
          <section key={k} className={`my-3 ${card} ${cur ? 'ring-2 ring-blue-600' : ''}`}>
            <button className="flex w-full items-center gap-3 p-4 text-start" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : n)}>
              <span className={`grid size-9 place-items-center rounded-full font-bold ${dn ? 'bg-emerald-600 text-white' : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'}`}>{dn ? '✓' : n + 1}</span>
              <b>{LABEL[k][0]} الخطوة {n + 1}: {LABEL[k][1]}</b>
              {cur && <span className="ms-auto rounded-full bg-blue-600 px-3 py-0.5 text-xs text-white">ابدأ من هنا</span>}
            </button>
            {isOpen && <div className="border-t border-slate-200 p-4 dark:border-slate-700"><Step i={i} k={k} s={s} set={set} onDone={() => setOpen(n + 1 < steps.length ? n + 1 : -1)} /></div>}
          </section>
        )
      })}
      {weekDone(s, i) && (
        <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-center dark:bg-emerald-950">
          <p className="text-lg font-extrabold">🎉 كملت الأسبوع {i + 1}!</p>
          <button className={btn + ' mt-3'} onClick={() => go(i < 11 ? i + 1 : null)}>{i < 11 ? 'الأسبوع اللي بعده ←' : 'رجوع للخريطة'}</button>
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [s, set] = useProgress()
  const [view, setView] = useState(null)
  const go = (v) => { setView(v); window.scrollTo(0, 0) }
  const cur = W.findIndex((_, i) => !weekDone(s, i))
  const total = W.reduce((n, _, i) => n + stepsOf(i).length, 0)
  const got = W.reduce((n, _, i) => n + stepsOf(i).filter((k) => done(s, i, k)).length, 0)
  const pct = Math.round((got / total) * 100)
  const started = got > 0
  return (
    <div className="mx-auto max-w-2xl px-4 pt-4 pb-16">
      <div className="sticky top-0 z-10 bg-slate-100 py-2 dark:bg-slate-950">
        <div className="flex justify-between text-sm"><b>Media Buying Mastery</b><span>تقدمك {pct}%</span></div>
        <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-300 dark:bg-slate-700"><div className="h-full bg-blue-600 transition-all" style={{ width: pct + '%' }} /></div>
      </div>
      {view !== null ? <Week key={view} i={view} s={s} set={set} go={go} /> : (
        <>
          <header className="my-6">
            <h1 className="text-3xl font-extrabold leading-snug">أهلاً بيك! هتبقى Media Buyer في 12 أسبوع</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-300">مش محتاج خبرة. كل أسبوع بنفس الترتيب البسيط، وإحنا بنقولك دورك إيه دلوقتي.</p>
          </header>
          <div className={`grid grid-cols-3 gap-2 p-3 text-center ${card}`}>
            {[['📖', 'اقرأ'], ['▶️', 'شاهد'], ['✍️', 'جاوب']].map(([e, t], n) => <div key={t}><div className="text-2xl">{e}</div><b>{n + 1}. {t}</b></div>)}
          </div>
          <p className="mt-2 text-center text-sm text-slate-500">وفي نهاية كل شهر: مشروع تطبيقي 🛠️</p>
          {cur >= 0 && (
            <div className="my-6 rounded-2xl bg-blue-600 p-5 text-white">
              <p className="text-sm opacity-90">{started ? 'كمّل من حيث وقفت' : 'ابدأ رحلتك'}</p>
              <p className="my-1 text-xl font-extrabold">الأسبوع {cur + 1}: {W[cur].ar}</p>
              <button className="mt-2 rounded-xl bg-white px-5 py-3 font-bold text-blue-700" onClick={() => go(cur)}>{started ? 'كمّل ←' : 'ابدأ الأسبوع الأول ←'}</button>
            </div>
          )}
          {cur < 0 && <p className="my-6 rounded-2xl bg-emerald-50 p-5 text-center text-lg font-extrabold dark:bg-emerald-950">🎓 خلصت كل الأسابيع! جهّز البورتفوليو بتاعك.</p>}
          <h2 className="mb-2 text-xl font-extrabold">خريطة الرحلة</h2>
          {M.map((m, mi) => (
            <div key={m}>
              <h3 className="mt-5 mb-2 font-bold text-slate-600 dark:text-slate-300">{m}</h3>
              {W.slice(mi * 4, mi * 4 + 4).map((w, n) => {
                const i = mi * 4 + n, ok = weekDone(s, i), now = i === cur
                return (
                  <button key={i} onClick={() => go(i)} className={`my-2 flex w-full items-center gap-3 p-3 text-start ${card} ${now ? 'ring-2 ring-blue-600' : ''}`}>
                    <span className={`grid size-9 shrink-0 place-items-center rounded-full font-bold ${ok ? 'bg-emerald-600 text-white' : now ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}>{ok ? '✓' : i + 1}</span>
                    <span className="font-semibold">{w.ar}</span>
                    {now && <span className="ms-auto shrink-0 text-xs text-blue-700 dark:text-blue-300">دورك الآن</span>}
                  </button>
                )
              })}
            </div>
          ))}
          <p className="mt-8 text-xs text-slate-500">منهج تعليمي وليس وعداً بوظيفة أو نتائج. لا تصرف أموالاً حقيقية من غير خطة اختبار وميزانية متفق عليها.</p>
          <button className="mt-3 text-sm text-slate-500 underline" onClick={() => { if (confirm('هتمسح كل التقدم، متأكد؟')) set(EMPTY) }}>مسح التقدم والبدء من جديد</button>
        </>
      )}
    </div>
  )
}
