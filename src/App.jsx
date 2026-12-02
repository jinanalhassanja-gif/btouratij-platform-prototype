import React, { useEffect, useMemo, useRef, useState } from 'react';
import LOGO from './logo.png';
import {
  LuSearch, LuFileText, LuScale, LuBuilding2, LuUser, LuBot, LuSend, LuX, LuUpload, LuCheck,
  LuCircleAlert, LuClock, LuPhone, LuMapPin, LuDownload, LuCopy, LuShieldCheck, LuMessageCircle,
  LuPlus, LuLandmark, LuChevronLeft, LuLogOut, LuCamera, LuHeartHandshake, LuReceipt, LuMegaphone,
  LuFileCheck, LuLock, LuTriangleAlert, LuWallet, LuFiles,
} from 'react-icons/lu';
import {
  LAWS, PROCEDURES, PROCEDURE_CATS, INSTITUTIONS, INST_CATS, STAGES, COMPLAINT_CATS, KB, TAXPAYERS,
} from './data.js';

/* ---------- helpers ---------- */
const norm = (s) => (s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا')
  .replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
const lbp = (n) => (n === 0 ? 'مجانًا' : `${n.toLocaleString('en-US')} ل.ل.`);
const dmy = (d) => d.split('-').reverse().join('/');
const KBN = KB.map((k) => ({ ...k, nkeys: k.keys.map(norm) }));
const isPdf = (f) => f && (f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
const MAX = 10 * 1024 * 1024;

function officeOpen() {
  const d = new Date(); const day = d.getDay(); const h = d.getHours();
  return day >= 1 && day <= 5 && h >= 8 && h < 14;
}

/* ---------- small UI ---------- */
const Btn = ({ kind = 'primary', className = '', ...p }) => {
  const k = {
    primary: 'bg-olive text-onolive hover:brightness-110',
    ghost: 'bg-transparent text-ink border border-line hover:bg-sage',
    light: 'bg-white/95 text-deepink hover:bg-white',
    danger: 'bg-red text-white hover:brightness-110',
  }[kind];
  return <button {...p} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-45 ${k} ${className}`} />;
};

const Badge = ({ tone = 'mute', children }) => {
  const t = {
    mute: 'bg-sage text-mute', red: 'bg-redbg text-red', gold: 'bg-goldbg text-goldink', leaf: 'bg-leafbg text-leaf', olive: 'bg-olive/12 text-olive',
  }[tone];
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${t}`}>{children}</span>;
};

const Card = ({ className = '', ...p }) => <div {...p} className={`rounded-2xl border border-line bg-card ${className}`} />;

const Chip = ({ on, ...p }) => (
  <button {...p} className={`min-h-10 shrink-0 whitespace-nowrap rounded-full border px-4 text-[14px] font-semibold transition focus-visible:outline-3 focus-visible:outline-gold ${on ? 'border-olive bg-olive text-onolive' : 'border-line bg-card text-ink hover:border-olive'}`} />
);

function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`max-h-[92vh] w-full overflow-auto rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-bold text-ink">{title}</h2>
          <button aria-label="إغلاق" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-sage"><LuX className="size-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* ---------- emblem + hero picture ---------- */
const Emblem = ({ className = 'size-12' }) => (
  <img src={LOGO} alt="شعار بلدية بتوراتيج" className={`${className} shrink-0 object-contain`} />
);

function Olive({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="2" rx="16" ry="4" fill="#000" opacity=".12" />
      <path d="M-1.5 2 L-2 -10 L2 -10 L1.5 2Z" fill="#5a4630" />
      <circle cx="-7" cy="-16" r="9" fill="var(--hill3)" /><circle cx="6" cy="-17" r="10" fill="var(--hill3)" />
      <circle cx="0" cy="-24" r="9" fill="var(--hill2)" /><circle cx="-4" cy="-27" r="4" fill="var(--hill1)" opacity=".7" />
    </g>
  );
}

function House({ x, y, w = 34, h = 26, roof }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y={-h} width={w} height={h} fill="var(--stone)" />
      <rect x={w * 0.62} y={-h} width={w * 0.38} height={h} fill="var(--stone2)" />
      <rect x="6" y={-h + 8} width="6" height="8" rx="3" fill="var(--win)" />
      <rect x="16" y={-h + 8} width="6" height="8" rx="3" fill="var(--win)" />
      {roof ? <path d={`M-3 ${-h} L${w / 2} ${-h - 13} L${w + 3} ${-h}Z`} fill="#b4533a" /> : <rect x="-2" y={-h - 3} width={w + 4} height="3" fill="var(--stone2)" />}
    </g>
  );
}

function Panorama() {
  const olives = [[70, 228, 1], [130, 238, 1.1], [205, 230, .9], [880, 236, 1.1], [950, 226, .9], [1020, 240, 1.2], [1110, 232, 1], [1170, 242, .9], [300, 246, 1.2], [760, 248, 1.1]];
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--sky1)" /><stop offset="1" stopColor="var(--sky2)" /></linearGradient>
      </defs>
      <rect width="1200" height="260" fill="url(#sky)" />
      <circle cx="1040" cy="70" r="34" fill="var(--sun)" /><circle cx="1040" cy="70" r="52" fill="var(--sun)" opacity=".18" />
      <path d="M0 150 C160 100 300 120 420 108 C560 94 640 130 780 112 C900 96 1050 120 1200 98 V260 H0Z" fill="var(--hill1)" />
      <path d="M0 190 C140 160 260 176 400 166 C540 156 650 186 820 170 C960 158 1080 176 1200 160 V260 H0Z" fill="var(--hill2)" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M0 ${200 + i * 14} C200 ${186 + i * 14} 400 ${196 + i * 14} 600 ${190 + i * 14} S1000 ${194 + i * 14} 1200 ${182 + i * 14}`} fill="none" stroke="var(--hill1)" strokeOpacity=".5" strokeWidth="2" />
      ))}
      <g>
        <House x={470} y={178} /><House x={508} y={172} w={30} h={22} roof /><House x={640} y={180} w={30} h={20} />
        <House x={676} y={174} w={36} h={28} />
        {/* municipal building */}
        <g transform="translate(548 182)">
          <rect x="0" y="-48" width="84" height="48" fill="var(--stone)" />
          <rect x="54" y="-48" width="30" height="48" fill="var(--stone2)" />
          <rect x="-3" y="-52" width="90" height="5" fill="var(--stone2)" />
          {[10, 28, 46, 64].map((ax) => <path key={ax} d={`M${ax} 0 V-16 a6 6 0 0 1 12 0 V0Z`} fill="var(--win)" />)}
          {[10, 28, 46, 64].map((ax) => <rect key={'w' + ax} x={ax + 1} y="-38" width="10" height="12" rx="5" fill="var(--win)" />)}
          <path d="M42 -52 V-86" stroke="#6b6b6b" strokeWidth="2" />
          <rect x="43" y="-86" width="30" height="20" fill="#fff" />
          <rect x="43" y="-86" width="30" height="5" fill="#d8232a" /><rect x="43" y="-71" width="30" height="5" fill="#d8232a" />
          <path d="M58 -80 l-4 6 h8z M58 -78 l-5 6 h10z" fill="#1d8a3b" />
        </g>
      </g>
      <path d="M0 226 C200 210 380 222 600 216 C820 210 1000 224 1200 212 V260 H0Z" fill="var(--hill3)" />
      {olives.map(([x, y, s], i) => <Olive key={i} x={x} y={y} s={s} />)}
    </svg>
  );
}

/* ---------- header ---------- */
function Header({ route, go, user, onLogin, onLogout, scrollTo }) {
  const links = [['procedures', 'دليل المعاملات'], ['laws', 'القوانين والقرارات'], ['directory', 'دليل المؤسسات']];
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-deep text-white">
      <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 py-2.5 sm:px-6">
        <button onClick={() => go('home')} aria-label="الصفحة الرئيسية" title="الصفحة الرئيسية" className="flex cursor-pointer items-center gap-3 rounded-xl text-start transition hover:opacity-90 focus-visible:outline-3 focus-visible:outline-gold">
          <Emblem className="size-14" />
          <span className="leading-tight">
            <span className="block font-display text-[17px] font-bold">بلدية بتوراتيج</span>
            <span className="hidden text-[13px] text-white/70 sm:block">قضاء الكورة · محافظة الشمال</span>
          </span>
        </button>
        <nav className="ms-6 hidden gap-1 lg:flex" aria-label="الأقسام">
          {links.map(([id, t]) => (
            <button key={id} onClick={() => scrollTo(id)} className="min-h-11 rounded-lg px-3 text-[15px] text-white/85 hover:bg-white/10 hover:text-white">{t}</button>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          {user ? (
            <>
              <Btn kind="light" onClick={() => go('account')} className={route === 'account' ? 'ring-2 ring-gold' : ''}><LuUser className="size-4" /> <span className="hidden sm:inline">حسابي</span></Btn>
              <button aria-label="تسجيل الخروج" onClick={onLogout} className="grid size-11 place-items-center rounded-xl text-white/80 hover:bg-white/10"><LuLogOut className="size-5" /></button>
            </>
          ) : (
            <Btn kind="light" onClick={onLogin} className="whitespace-nowrap"><LuLock className="size-4" /> دخول المواطن</Btn>
          )}
        </div>
      </div>
    </header>
  );
}

/* ---------- landing ---------- */
function Hero({ onSearch, onAction, onLaws }) {
  const [q, setQ] = useState('');
  const actions = [
    ['request', LuFileText, 'قدّم طلبًا إلكترونيًا'],
    ['dues', LuWallet, 'استعلم عن رسومك'],
    ['complaint', LuMegaphone, 'قدّم شكوى'],
    ['assistant', LuBot, 'اسأل المساعد الذكي'],
  ];
  return (
    <section className="bg-deep text-white">
      <div className="mx-auto grid max-w-[1240px] gap-8 px-4 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:items-end">
       <div>
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[14px]"><span className="size-2 rounded-full bg-gold" /> المنصة الرقمية الموحّدة للبلدية</p>
        <h1 className="max-w-[18ch] text-balance font-display text-[34px] font-bold leading-[1.15] sm:text-[48px]">معاملاتك البلدية من بيتك، وعلى مدار الساعة</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] text-white/80">ابحث في القوانين والقرارات، اعرف المستندات المطلوبة لكل معاملة، قدّم طلبك بصيغة PDF وتابع مراحله خطوة بخطوة.</p>
        <form onSubmit={(e) => { e.preventDefault(); onSearch(q); }} className="mt-7 flex max-w-2xl gap-2 rounded-2xl bg-white p-2 shadow-xl" role="search">
          <label htmlFor="hero-q" className="sr-only">ابحث</label>
          <LuSearch className="ms-2 size-5 shrink-0 self-center text-[#5b6653]" />
          <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثال: إفادة سكن، رخصة بناء، إعفاء من الغرامات…"
            className="min-h-11 w-full bg-transparent px-1 text-[16px] text-[#17210f] placeholder:text-[#7c8673] focus:outline-none" />
          <button className="min-h-11 shrink-0 rounded-xl bg-olivefix px-5 font-semibold text-white">بحث</button>
        </form>
       </div>
        <aside className="hidden rounded-2xl bg-white/[0.07] p-5 ring-1 ring-white/10 lg:block" aria-label="آخر ما نُشر">
          <div className="flex items-center justify-between"><h2 className="font-semibold">آخر القرارات والتعاميم</h2><button onClick={onLaws} className="min-h-10 text-[14px] text-gold hover:underline">الأرشيف كاملًا</button></div>
          <ul className="mt-3 grid gap-3">{[...LAWS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((l) => (
            <li key={l.id} className="border-t border-white/10 pt-3 first:border-0 first:pt-0">
              <div className="text-[13px] text-white/60">{l.type} {l.number} · {dmy(l.date)}</div>
              <div className="text-[15px] leading-snug">{l.title}</div>
            </li>
          ))}</ul>
        </aside>
      </div>
      <div className="relative mt-8 h-[200px] overflow-hidden sm:h-[260px]"><Panorama /></div>
      <div className="relative z-10 mx-auto -mt-10 max-w-[1240px] px-4 pb-10 sm:px-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {actions.map(([id, I, t]) => (
            <button key={id} onClick={() => onAction(id)} className="group flex min-h-20 items-center gap-3 rounded-2xl bg-card p-4 text-start text-ink shadow-lg ring-1 ring-line transition hover:-translate-y-0.5 motion-reduce:transition-none">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sage text-olive"><I className="size-5" /></span>
              <span className="text-[15px] font-semibold leading-snug">{t}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function SectionHead({ id, icon: I, title, lead, note }) {
  return (
    <div id={id} className="mb-6 scroll-mt-24">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-olive text-onolive"><I className="size-5" /></span>
        <h2 className="font-display text-[28px] font-bold leading-tight text-ink sm:text-[32px]">{title}</h2>
      </div>
      <p className="mt-2 max-w-[70ch] text-[16px] text-mute">{lead}</p>
      {note && <p className="mt-1 text-[13px] text-mute">{note}</p>}
    </div>
  );
}

function Procedures({ focus, onStart }) {
  const [cat, setCat] = useState('الكل');
  const [open, setOpen] = useState(focus || 'res');
  useEffect(() => { if (focus) { setOpen(focus); setCat('الكل'); } }, [focus]);
  const list = PROCEDURES.filter((p) => cat === 'الكل' || p.cat === cat);
  const cur = PROCEDURES.find((p) => p.id === open) || list[0];
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
      <SectionHead id="procedures" icon={LuFiles} title="دليل المعاملات والطلبات" lead="لكل معاملة: المستندات المطلوبة، الرسم، المهلة القانونية، وخطوات التقديم." note="الرسوم والمهل في هذا النموذج تجريبية." />
      <div className="mb-5 flex gap-2 no-scrollbar overflow-x-auto overflow-y-hidden pb-1">{PROCEDURE_CATS.map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ul className="grid content-start gap-2">
          {list.map((p) => (
            <li key={p.id}>
              <button onClick={() => setOpen(p.id)} aria-pressed={cur?.id === p.id}
                className={`flex w-full items-center gap-3 rounded-xl border p-4 text-start transition ${cur?.id === p.id ? 'border-olive bg-sage' : 'border-line bg-card hover:border-olive'}`}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{p.name}</span>
                  <span className="mt-0.5 block text-[14px] text-mute">{p.cat} · {p.days} {p.days > 10 ? 'يومًا' : 'أيام'}</span>
                </span>
                <span className="whitespace-nowrap text-[14px] font-semibold text-olive">{lbp(p.fee)}</span>
                <LuChevronLeft className="size-4 text-mute" />
              </button>
            </li>
          ))}
        </ul>
        {cur && (
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-[24px] font-bold text-ink">{cur.name}</h3>
                <p className="text-[14px] text-mute">السند القانوني: {cur.law}</p>
              </div>
              {cur.online && <Badge tone="leaf"><LuCheck className="size-3.5" /> متاحة إلكترونيًا</Badge>}
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-sage p-4"><dt className="text-[13px] text-mute">الرسم</dt><dd className="mt-1 text-[20px] font-bold text-ink">{lbp(cur.fee)}</dd></div>
              <div className="rounded-xl bg-sage p-4"><dt className="text-[13px] text-mute">المهلة القانونية</dt><dd className="mt-1 text-[20px] font-bold text-ink">{cur.days} {cur.days > 10 ? 'يوم عمل' : 'أيام عمل'}</dd></div>
            </dl>
            <h4 className="mt-6 font-semibold text-ink">المستندات المطلوبة</h4>
            <ul className="mt-2 grid gap-2">{cur.docs.map((d) => (
              <li key={d} className="flex gap-2 text-[15px] text-ink"><LuFileCheck className="mt-1 size-4 shrink-0 text-olive" />{d}</li>
            ))}</ul>
            <h4 className="mt-6 font-semibold text-ink">خطوات التقديم</h4>
            <ol className="mt-3 grid gap-3">{cur.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-[15px] text-ink">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-olive text-[13px] font-bold text-onolive">{i + 1}</span><span className="pt-0.5">{s}</span>
              </li>
            ))}</ol>
            <Btn className="mt-6 w-full sm:w-auto" onClick={() => onStart(cur.id)}><LuUpload className="size-4" /> ابدأ الطلب إلكترونيًا</Btn>
          </Card>
        )}
      </div>
    </section>
  );
}

function Laws({ query, toast }) {
  const [q, setQ] = useState(query || '');
  const [type, setType] = useState('الكل');
  const [tag, setTag] = useState('الكل');
  useEffect(() => { if (query !== undefined) setQ(query); }, [query]);
  const types = ['الكل', ...new Set(LAWS.map((l) => l.type))];
  const tags = ['الكل', ...new Set(LAWS.flatMap((l) => l.tags))];
  const nq = norm(q.trim());
  const list = LAWS.filter((l) => (type === 'الكل' || l.type === type) && (tag === 'الكل' || l.tags.includes(tag))
    && (!nq || norm(`${l.title} ${l.number} ${l.type} ${l.tags.join(' ')}`).includes(nq)))
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <section className="border-y border-line bg-sage">
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <SectionHead id="laws" icon={LuScale} title="القوانين والمراسيم والقرارات" lead="أرشيف قابل للبحث لما نُشر في الجريدة الرسمية ويتعلّق بالعمل البلدي والتحصيل والإعفاءات والتنظيم المدني."
          note="القوانين الوطنية الأربعة حقيقية (الرقم والتاريخ)؛ القرارات البلدية والتعميم أمثلة تجريبية." />
        <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-card px-3">
            <LuSearch className="size-5 text-mute" /><span className="sr-only">بحث في القوانين</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالعنوان أو الرقم (مثال: 60، اعفاء)" className="w-full bg-transparent text-[16px] text-ink focus:outline-none" />
          </label>
          <select aria-label="النوع" value={type} onChange={(e) => setType(e.target.value)} className="min-h-12 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">{types.map((t) => <option key={t}>{t}</option>)}</select>
          <select aria-label="الوسم" value={tag} onChange={(e) => setTag(e.target.value)} className="min-h-12 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">{tags.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <p className="mb-3 text-[14px] text-mute">{list.length} نتيجة · الأحدث أولًا</p>
        <ul className="grid gap-2">
          {list.map((l) => (
            <li key={l.id}>
              <Card className="flex flex-wrap items-center gap-x-5 gap-y-2 p-4">
                <div className="w-28 shrink-0">
                  <div className="text-[13px] text-mute">{l.type}</div>
                  <div className="font-display text-[20px] font-bold text-olive">{l.number}</div>
                </div>
                <div className="min-w-[14rem] flex-1">
                  <div className="font-semibold text-ink">{l.title}</div>
                  <div className="mt-1 flex flex-wrap gap-1.5">{l.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
                </div>
                <div className="text-[14px] text-mute"><span className="whitespace-nowrap">صدر في {dmy(l.date)}</span></div>
                <Badge tone={l.status === 'نافذ' ? 'leaf' : 'gold'}>{l.status}</Badge>
                <Btn kind="ghost" className="ms-auto" onClick={() => toast('ملفات PDF غير مرفقة في هذا النموذج التجريبي')}><LuDownload className="size-4" /> PDF</Btn>
              </Card>
            </li>
          ))}
          {!list.length && <li className="rounded-xl border border-dashed border-line p-8 text-center text-mute">لا نتائج. جرّب كلمة أخرى أو اسأل المساعد الذكي.</li>}
        </ul>
      </div>
    </section>
  );
}

function Directory({ toast }) {
  const [cat, setCat] = useState('الكل');
  const [ref, setRef] = useState(null);
  const list = INSTITUTIONS.filter((i) => cat === 'الكل' || i.cat === cat);
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
      <SectionHead id="directory" icon={LuHeartHandshake} title="دليل المؤسسات الأهلية والخدماتية والصحية" lead="العناوين وأرقام الهاتف وساعات العمل والخدمات، مع شبكة إحالة تنسّق من خلالها البلدية حصولك على الخدمة." note="الأسماء والأرقام في هذا القسم أمثلة تجريبية." />
      <div className="mb-5 flex gap-2 no-scrollbar overflow-x-auto overflow-y-hidden pb-1">{INST_CATS.map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{c}</Chip>)}</div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <Card key={i.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-ink">{i.name}</h3><Badge tone="olive">{i.cat}</Badge></div>
            <ul className="mt-3 grid gap-1.5 text-[15px] text-mute">
              <li className="flex gap-2"><LuMapPin className="mt-1 size-4 shrink-0" />{i.addr}</li>
              <li className="flex gap-2"><LuPhone className="mt-1 size-4 shrink-0" /><span dir="ltr" className="whitespace-nowrap">{i.phone}</span></li>
              <li className="flex gap-2"><LuClock className="mt-1 size-4 shrink-0" />{i.hours}</li>
            </ul>
            <div className="mt-3 flex flex-wrap gap-1.5">{i.services.map((s) => <Badge key={s}>{s}</Badge>)}</div>
            <Btn kind="ghost" className="mt-auto w-full" style={{ marginTop: 16 }} onClick={() => setRef(i)}>اطلب إحالة عبر البلدية</Btn>
          </Card>
        ))}
      </div>
      {ref && (
        <Modal title={`إحالة إلى ${ref.name}`} onClose={() => setRef(null)}>
          <form onSubmit={(e) => { e.preventDefault(); setRef(null); toast('تم إرسال طلب الإحالة، سيتواصل معك منسّق الخدمات الاجتماعية في البلدية'); }} className="grid gap-3">
            <label className="grid gap-1 text-[14px] text-mute">الخدمة المطلوبة
              <select className="min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">{ref.services.map((s) => <option key={s}>{s}</option>)}</select>
            </label>
            <label className="grid gap-1 text-[14px] text-mute">ملاحظات (اختياري)
              <textarea rows="3" className="rounded-xl border border-line bg-card p-3 text-[16px] text-ink" placeholder="مثال: موعد لقاح لطفل عمره 6 أشهر" />
            </label>
            <label className="grid gap-1 text-[14px] text-mute">رقم هاتف للتواصل
              <input dir="ltr" inputMode="tel" required className="min-h-11 rounded-xl border border-line bg-card px-3 text-start text-[16px] text-ink" placeholder="03 000 000" />
            </label>
            <Btn type="submit">إرسال طلب الإحالة</Btn>
          </form>
        </Modal>
      )}
    </section>
  );
}

function Footer({ onHome }) {
  return (
    <footer className="bg-deep text-white/80">
      <div className="mx-auto grid max-w-[1240px] gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div className="flex items-start gap-3"><button onClick={onHome} aria-label="الصفحة الرئيسية" title="الصفحة الرئيسية" className="shrink-0 cursor-pointer rounded-xl transition hover:opacity-90"><Emblem className="size-20" /></button><div><div className="font-display font-bold text-white">بلدية بتوراتيج</div><div className="text-[14px]">قضاء الكورة، محافظة الشمال، لبنان</div></div></div>
        <div className="text-[14px]"><div className="font-semibold text-white">دوام القلم</div>الإثنين إلى الجمعة · المنصة والمساعد الذكي متاحان 24/7</div>
        <div className="text-[14px]"><div className="font-semibold text-white">حماية البيانات</div>تُعالج بياناتك وفق القانون 81/2018 ولا تُستخدم إلا لغرض المعاملة.</div>
      </div>
      <div className="border-t border-white/10 py-3 text-center text-[13px] text-white/60">نموذج أوّلي تفاعلي · جميع بيانات المواطنين والمبالغ تجريبية</div>
    </footer>
  );
}

/* ---------- citizen dashboard ---------- */
function Stepper({ status }) {
  const idx = { submitted: 0, review: 1, missing: 2, approved: 3, ready: 4 }[status];
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="مراحل الطلب">
      {STAGES.map((s, i) => {
        const skipped = s.key === 'missing' && status !== 'missing' && idx > 2;
        const done = i < idx && !skipped;
        const cur = i === idx;
        const tone = cur ? (status === 'missing' ? 'red' : status === 'ready' ? 'leaf' : 'olive') : done ? 'olive' : 'none';
        const dot = { red: 'bg-red text-white ring-4 ring-redbg', leaf: 'bg-leaf text-white ring-4 ring-leafbg', olive: 'bg-olive text-onolive', none: 'bg-card text-mute border-2 border-line' }[tone];
        return (
          <li key={s.key} className="relative flex flex-col items-center text-center">
            {i > 0 && <span className={`absolute top-4 h-0.5 -translate-y-1/2 ${i <= idx ? 'bg-olive' : 'bg-line'}`} style={{ insetInlineStart: '-50%', width: '100%' }} />}
            <span className={`relative z-10 grid size-8 place-items-center rounded-full text-[13px] font-bold ${dot} ${skipped ? 'opacity-40' : ''}`}>
              {tone === 'red' ? <LuCircleAlert className="size-4" /> : done || (cur && status === 'ready') ? <LuCheck className="size-4" /> : i + 1}
            </span>
            <span className={`mt-2 text-[12.5px] leading-tight sm:text-[13px] ${cur ? 'font-bold text-ink' : 'text-mute'} ${skipped ? 'line-through opacity-60' : ''}`}>{s.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function FilePick({ label, onFile, done, accept = 'application/pdf,.pdf' }) {
  const id = useMemo(() => 'f' + Math.random().toString(36).slice(2), []);
  return (
    <label htmlFor={id} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed px-3 text-[14px] font-semibold transition ${done ? 'border-leaf bg-leafbg text-leaf' : 'border-olive text-olive hover:bg-sage'}`}>
      {done ? <LuCheck className="size-4" /> : <LuUpload className="size-4" />}<span className="truncate">{done || label}</span>
      <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => { const f = e.target.files[0]; if (f) onFile(f); e.target.value = ''; }} />
    </label>
  );
}

function RequestCard({ r, onUpload, onResubmit }) {
  const pending = r.missing.filter((m) => !m.done).length;
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="font-semibold text-ink">{r.proc}</div>
          <div className="text-[14px] text-mute"><span dir="ltr">{r.ref}</span> · العقار {r.plot} · قُدّم {dmy(r.submitted)}</div>
        </div>
        <div className="text-end text-[14px] text-mute">المهلة القانونية<div className="font-semibold text-ink">{dmy(r.due)}</div></div>
      </div>
      <div className="mt-5"><Stepper status={r.status} /></div>
      {r.status === 'missing' && (
        <div className="mt-5 rounded-xl border border-red/40 bg-redbg p-4">
          <div className="flex items-center gap-2 font-bold text-red"><LuTriangleAlert className="size-5" /> نواقص مطلوبة ({pending} من {r.missing.length})، المهلة متوقفة حتى الاستكمال</div>
          <ul className="mt-3 grid gap-3">
            {r.missing.map((m) => (
              <li key={m.id} className="grid gap-2 rounded-lg bg-card p-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
                <div><div className="font-semibold text-ink">{m.doc}</div><div className="text-[14px] text-mute">ملاحظة المراجع: {m.note}</div></div>
                <FilePick label="ارفع PDF" done={m.file} onFile={(f) => onUpload(r.ref, m.id, f)} />
              </li>
            ))}
          </ul>
          <Btn className="mt-3" disabled={pending > 0} onClick={() => onResubmit(r.ref)}><LuSend className="size-4" /> أعِد الطلب للدراسة</Btn>
        </div>
      )}
      <details className="mt-4 text-[14px]">
        <summary className="cursor-pointer font-semibold text-olive">سجلّ المراحل ({r.history.length})</summary>
        <ol className="mt-2 grid gap-2 border-s-2 border-line ps-4">{[...r.history].reverse().map((h, i) => (
          <li key={i}><span dir="ltr" className="whitespace-nowrap text-mute">{h.at}</span>، <span className="text-ink">{h.text}</span></li>
        ))}</ol>
      </details>
    </Card>
  );
}

function NewRequest({ initial, props, onClose, onSubmit, toast }) {
  const [pid, setPid] = useState(initial || 'res');
  const [plot, setPlot] = useState(props[0]?.plot);
  const [files, setFiles] = useState({});
  const p = PROCEDURES.find((x) => x.id === pid);
  const ready = p.docs.every((d) => files[d]);
  const pick = (d, f) => {
    if (!isPdf(f)) return toast('يُقبل ملف PDF فقط');
    if (f.size > MAX) return toast('الحد الأقصى لحجم الملف 10 ميغابايت');
    setFiles((s) => ({ ...s, [d]: f.name }));
  };
  return (
    <Modal title="طلب إلكتروني جديد" onClose={onClose} wide>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-[14px] text-mute">المعاملة
          <select value={pid} onChange={(e) => { setPid(e.target.value); setFiles({}); }} className="min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">
            {PROCEDURES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-[14px] text-mute">العقار المعني
          <select value={plot} onChange={(e) => setPlot(+e.target.value)} className="min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">
            {props.map((x) => <option key={x.id} value={x.plot}>العقار {x.plot}، القسم {x.section}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2"><Badge tone="olive">الرسم: {lbp(p.fee)}</Badge><Badge tone="olive">المهلة: {p.days} أيام عمل</Badge></div>
      <h3 className="mt-5 font-semibold text-ink">المستندات المطلوبة (PDF، حتى 10 ميغابايت لكل ملف)</h3>
      <ul className="mt-2 grid gap-2">{p.docs.map((d) => (
        <li key={d} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center">
          <span className="text-[15px] text-ink">{d}</span><FilePick label="اختر ملفًا" done={files[d]} onFile={(f) => pick(d, f)} />
        </li>
      ))}</ul>
      <p className="mt-3 text-[13px] text-mute">يُفحص كل ملف تلقائيًا قبل أن يفتحه الموظف. بإرسال الطلب توافق على معالجة بياناتك لغرض هذه المعاملة فقط.</p>
      <Btn className="mt-4 w-full" disabled={!ready} onClick={() => onSubmit(p, plot)}>{ready ? 'إرسال الطلب' : `بقي ${p.docs.filter((d) => !files[d]).length} مستند/مستندات`}</Btn>
    </Modal>
  );
}

const Empty = ({ text }) => <div className="rounded-2xl border border-dashed border-line p-10 text-center text-mute">{text}</div>;

function Ledger({ toast, onRequest, props }) {
  if (!props.length) return <Empty text="لا عقارات مسجّلة على رقم المكلّف هذا." />;
  return (
    <div className="grid gap-4">
      {props.map((p) => {
        const due = p.assess.filter((a) => a.status === 'due').reduce((s, a) => s + a.amount, 0);
        return (
          <Card key={p.id} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-4 border-b border-line bg-sage p-5">
              <div className="grid size-14 place-items-center rounded-2xl bg-olive font-display text-[15px] font-bold text-onolive">{p.plot}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-ink">العقار رقم {p.plot} · القسم {p.section} · بتوراتيج</div>
                <div className="text-[14px] text-mute">{p.type} · {p.area.toLocaleString('en-US')} م² · الحصة {p.shares}/2400 سهم ({p.via})</div>
              </div>
              <div className="text-end">
                <div className="text-[13px] text-mute">المستحق</div>
                <div className={`text-[20px] font-bold ${due ? 'text-red' : 'text-leaf'}`}>{due ? lbp(due) : 'لا مستحقات'}</div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-[15px]">
                <thead><tr className="text-[13px] text-mute"><th className="p-3 text-start font-semibold">السنة</th><th className="p-3 text-start font-semibold">الرسم</th><th className="p-3 text-end font-semibold">المبلغ</th><th className="p-3 text-start font-semibold">الحالة</th><th className="p-3 text-start font-semibold">الإيصال</th></tr></thead>
                <tbody>{p.assess.map((a, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="p-3 text-ink">{a.year}</td><td className="p-3 text-ink">{a.fee}</td>
                    <td className="whitespace-nowrap p-3 text-end font-semibold text-ink">{lbp(a.amount)}</td>
                    <td className="p-3">{a.status === 'paid' ? <Badge tone="leaf">مدفوع {dmy(a.paid)}</Badge> : <Badge tone="red">مستحق</Badge>}</td>
                    <td className="p-3 text-mute" dir="ltr">{a.receipt || 'لا يوجد'}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line p-4">
              {due > 0 && <Btn onClick={() => toast(`رمز الدفع في صندوق البلدية: PAY-${p.plot}-2026، الدفع الإلكتروني في مرحلة لاحقة`)}><LuReceipt className="size-4" /> احصل على رمز الدفع</Btn>}
              <Btn kind="ghost" disabled={due > 0} onClick={() => onRequest('clr')} title={due ? 'سدّد المستحق أولًا' : ''}><LuFileCheck className="size-4" /> اطلب براءة ذمة</Btn>
              {due > 0 && <span className="self-center text-[13px] text-mute">براءة الذمة متاحة بعد تسديد المستحق</span>}
            </div>
          </Card>
        );
      })}
    </div>
  );
}

function Certificates({ toast, certs }) {
  const copy = async (c) => { try { await navigator.clipboard.writeText(c); toast('تم نسخ رمز التحقق'); } catch { toast(`رمز التحقق: ${c}`); } };
  return (
    <Card className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-[15px]">
        <thead><tr className="text-[13px] text-mute"><th className="p-4 text-start font-semibold">الإفادة</th><th className="p-4 text-start font-semibold">العقار</th><th className="p-4 text-start font-semibold">الرقم التسلسلي</th><th className="p-4 text-start font-semibold">تاريخ الإصدار</th><th className="p-4 text-start font-semibold">رمز التحقق</th><th className="p-4" /></tr></thead>
        <tbody>{certs.map((c) => (
          <tr key={c.id} className="border-t border-line">
            <td className="p-4 font-semibold text-ink">{c.type}</td><td className="p-4 text-ink">{c.plot}</td>
            <td className="p-4 text-mute" dir="ltr">{c.serial}</td><td className="whitespace-nowrap p-4 text-ink">{dmy(c.date)}</td>
            <td className="p-4"><button onClick={() => copy(c.code)} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 font-mono text-[14px] text-olive hover:bg-sage" dir="ltr"><LuCopy className="size-4" />{c.code}</button></td>
            <td className="p-4"><Btn kind="ghost" onClick={() => toast('التنزيل غير متاح في النموذج، في المنصة يُنزَّل PDF موقّع مع رمز QR')}><LuDownload className="size-4" /> PDF</Btn></td>
          </tr>
        ))}</tbody>
      </table>
    </Card>
  );
}

function MiniMap({ pin, setPin }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line">
      <svg viewBox="0 0 400 180" className="block w-full cursor-crosshair bg-sage" role="img" aria-label="خريطة البلدة، انقر لتحديد الموقع"
        onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPin({ x: ((e.clientX - r.left) / r.width) * 400, y: ((e.clientY - r.top) / r.height) * 180 }); }}>
        <path d="M0 120 C100 100 180 130 260 96 S360 70 400 80" stroke="var(--card)" strokeWidth="14" fill="none" />
        <path d="M150 0 C160 60 190 110 170 180" stroke="var(--card)" strokeWidth="10" fill="none" />
        <path d="M260 96 L300 180" stroke="var(--card)" strokeWidth="8" fill="none" />
        {[[60, 60], [90, 150], [230, 40], [330, 140], [360, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill="var(--olive)" opacity=".18" />)}
        <rect x="178" y="84" width="28" height="20" rx="3" fill="var(--olive)" /><text x="192" y="120" textAnchor="middle" fontSize="11" fill="var(--mute)">البلدية</text>
        {pin && <g transform={`translate(${pin.x} ${pin.y})`}><path d="M0 0 C-9 -12 -9 -22 0 -26 C9 -22 9 -12 0 0Z" fill="var(--red)" /><circle cy="-17" r="3.5" fill="#fff" /></g>}
      </svg>
      <span className="pointer-events-none absolute bottom-2 start-2 rounded-md bg-card/90 px-2 py-0.5 text-[13px] text-mute">{pin ? 'تم تحديد الموقع' : 'انقر لتحديد الموقع'}</span>
    </div>
  );
}

function Complaints({ list, onAdd, toast }) {
  const [cat, setCat] = useState(COMPLAINT_CATS[0]);
  const [text, setText] = useState('');
  const [place, setPlace] = useState('');
  const [pin, setPin] = useState(null);
  const [photos, setPhotos] = useState([]);
  const st = { new: ['جديدة', 'gold'], in_progress: ['قيد المعالجة', 'olive'], resolved: ['تمت المعالجة', 'leaf'] };
  const add = (fs) => {
    const imgs = [...fs].filter((f) => f.type.startsWith('image/'));
    setPhotos((p) => [...p, ...imgs.map((f) => URL.createObjectURL(f))].slice(0, 5));
  };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Card className="p-5">
        <h3 className="font-display text-[20px] font-bold text-ink">شكوى جديدة</h3>
        <form className="mt-3 grid gap-3" onSubmit={(e) => {
          e.preventDefault(); if (text.trim().length < 8) return toast('صِف المشكلة بجملة واحدة على الأقل');
          onAdd({ cat, text: text.trim(), place: place || (pin ? 'موقع محدّد على الخريطة' : 'غير محدد'), photos: photos.length });
          setText(''); setPlace(''); setPin(null); setPhotos([]);
        }}>
          <label className="grid gap-1 text-[14px] text-mute">الفئة
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink">{COMPLAINT_CATS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label className="grid gap-1 text-[14px] text-mute">وصف المشكلة
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows="3" className="rounded-xl border border-line bg-card p-3 text-[16px] text-ink" placeholder="مثال: تسرّب مياه من القسطل أمام المنزل" />
          </label>
          <label className="grid gap-1 text-[14px] text-mute">الموقع
            <input value={place} onChange={(e) => setPlace(e.target.value)} className="min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink" placeholder="اسم الشارع أو أقرب معلم" />
          </label>
          <MiniMap pin={pin} setPin={setPin} />
          <div>
            <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-olive text-[14px] font-semibold text-olive hover:bg-sage">
              <LuCamera className="size-4" /> أرفق صورًا ({photos.length}/5)
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            </label>
            {photos.length > 0 && <div className="mt-2 flex gap-2">{photos.map((u) => <img key={u} src={u} alt="" className="size-14 rounded-lg object-cover" />)}</div>}
          </div>
          <Btn type="submit"><LuSend className="size-4" /> إرسال الشكوى</Btn>
        </form>
      </Card>
      <div className="grid content-start gap-3">
        {list.map((c) => (
          <Card key={c.ref} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-semibold text-ink">{c.cat} · <span className="text-mute" dir="ltr">{c.ref}</span></div>
              <Badge tone={st[c.status][1]}>{st[c.status][0]}</Badge>
            </div>
            <p className="mt-2 text-[15px] text-ink">{c.text}</p>
            <p className="mt-1 flex items-center gap-1 text-[14px] text-mute"><LuMapPin className="size-4" />{c.place} · {dmy(c.at)}</p>
            {c.updates.map((u, i) => (
              <div key={i} className="mt-3 rounded-xl bg-sage p-3 text-[14px]"><span className="font-semibold text-ink">{u.by}</span> <span className="text-mute">· {dmy(u.at)}</span><div className="mt-1 text-ink">{u.text}</div></div>
            ))}
            {c.status === 'resolved' && <Btn kind="ghost" className="mt-3" onClick={() => toast('شكرًا، أُغلقت الشكوى بعد تأكيدك')}><LuCheck className="size-4" /> أؤكد المعالجة</Btn>}
          </Card>
        ))}
      </div>
    </div>
  );
}

function Dashboard({ user, requests, setRequests, complaints, setComplaints, toast, newReq, setNewReq, tab, setTab }) {
  const due = user.props.flatMap((p) => p.assess).filter((a) => a.status === 'due').reduce((s, a) => s + a.amount, 0);
  const active = requests.filter((r) => !['ready', 'delivered'].includes(r.status));
  const missingReq = requests.find((r) => r.status === 'missing');
  const now = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };

  const upload = (ref, mid, f) => {
    if (!isPdf(f)) return toast('يُقبل ملف PDF فقط');
    if (f.size > MAX) return toast('الحد الأقصى لحجم الملف 10 ميغابايت');
    setRequests((rs) => rs.map((r) => r.ref !== ref ? r : { ...r, missing: r.missing.map((m) => m.id === mid ? { ...m, done: true, file: f.name } : m) }));
  };
  const resubmit = (ref) => {
    setRequests((rs) => rs.map((r) => r.ref !== ref ? r : { ...r, status: 'review', history: [...r.history, { at: now(), text: 'استُكملت النواقص وأُعيد الطلب للدراسة' }] }));
    toast('أُعيد الطلب إلى المراجع، استؤنفت المهلة القانونية');
  };
  const submitNew = (p, plot) => {
    const ref = `BT-2026-${String(440 + Math.floor(Math.random() * 500)).padStart(6, '0')}`;
    const d = new Date(); const due = new Date(d.getTime() + p.days * 864e5);
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    setRequests((rs) => [{ ref, proc: p.name, plot, submitted: iso(d), due: iso(due), status: 'submitted', missing: [], history: [{ at: now(), text: officeOpen() ? 'تم تقديم الطلب إلكترونيًا' : 'تم تقديم الطلب إلكترونيًا (خارج الدوام، يُدرس أول يوم عمل)' }] }, ...rs]);
    setNewReq(null); setTab('reqs'); toast(`تم استلام طلبك برقم ${ref}، أُرسل الرقم برسالة نصية`);
  };
  const addComplaint = (c) => {
    const ref = `CMP-2026-${String(90 + Math.floor(Math.random() * 400)).padStart(4, '0')}`;
    const d = new Date(); const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    setComplaints((cs) => [{ ref, ...c, status: 'new', at: iso, updates: [] }, ...cs]);
    toast(`سُجّلت الشكوى ${ref}، الفرز خلال يوم عمل واحد`);
  };

  const tabs = [['props', 'العقارات والرسوم', LuLandmark], ['reqs', 'طلباتي', LuFileText], ['certs', 'الإفادات السابقة', LuFileCheck], ['cmps', 'الشكاوى', LuMegaphone]];
  const tiles = [
    ['المستحق للدفع', due ? lbp(due) : 'لا يوجد مستحق للدفع', due ? 'text-red' : 'text-leaf', LuWallet, 'props'],
    ['طلبات قيد المعالجة', String(active.length), 'text-ink', LuFileText, 'reqs'],
    ['نواقص مطلوبة', String(requests.reduce((s, r) => s + (r.status === 'missing' ? r.missing.filter((m) => !m.done).length : 0), 0)), missingReq ? 'text-red' : 'text-ink', LuTriangleAlert, 'reqs'],
    ['إفادات صادرة', String(user.certs.length), 'text-ink', LuFileCheck, 'certs'],
  ];
  return (
    <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-mute">حساب المواطن المكلّف · رقم المكلّف <span dir="ltr" className="font-semibold text-ink">{user.no}</span></p>
          <h1 className="font-display text-[30px] font-bold leading-tight text-ink sm:text-[36px]">مرحبًا، {user.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2"><Badge tone="leaf"><LuShieldCheck className="size-3.5" /> التحقق بخطوتين مفعّل ({user.mfa})</Badge><Badge>بيانات تجريبية</Badge></div>
        </div>
        <Btn onClick={() => setNewReq('res')}><LuPlus className="size-4" /> طلب جديد</Btn>
      </div>

      {missingReq && (
        <div role="alert" className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-red/40 bg-redbg p-4">
          <LuCircleAlert className="size-6 shrink-0 text-red" />
          <div className="min-w-0 flex-1"><div className="font-bold text-red">طلبك «{missingReq.proc}» ينقصه {missingReq.missing.filter((m) => !m.done).length} مستند</div>
            <div className="text-[14px] text-ink">المهلة القانونية متوقفة حتى رفع النواقص. الرقم <span dir="ltr">{missingReq.ref}</span></div></div>
          <Btn kind="danger" onClick={() => { setTab('reqs'); setTimeout(() => document.getElementById(missingReq.ref)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }}>ارفع النواقص</Btn>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(([t, v, c, I, to]) => (
          <button key={t} onClick={() => setTab(to)} className="rounded-2xl border border-line bg-card p-4 text-start transition hover:border-olive">
            <div className="flex items-center gap-2 text-[14px] text-mute"><I className="size-4" />{t}</div>
            <div className={`mt-2 text-[clamp(20px,3vw,28px)] font-bold leading-tight ${c}`}>{v}</div>
          </button>
        ))}
      </div>

      <div className="mt-8 flex gap-1 no-scrollbar overflow-x-auto overflow-y-hidden border-b border-line" role="tablist">
        {tabs.map(([id, t, I]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`-mb-px flex min-h-12 items-center gap-2 whitespace-nowrap border-b-2 px-4 text-[15px] font-semibold ${tab === id ? 'border-olive text-olive' : 'border-transparent text-mute hover:text-ink'}`}><I className="size-4" />{t}</button>
        ))}
      </div>
      <div className="mt-6">
        {tab === 'props' && <Ledger toast={toast} onRequest={setNewReq} props={user.props} />}
        {tab === 'reqs' && !requests.length && <Empty text="لا طلبات بعد. ابدأ طلبًا جديدًا من الزر أعلاه." />}
        {tab === 'reqs' && <div className="grid gap-4">{requests.map((r) => <div id={r.ref} key={r.ref} className="scroll-mt-24"><RequestCard r={r} onUpload={upload} onResubmit={resubmit} /></div>)}</div>}
        {tab === 'certs' && (user.certs.length ? <Certificates toast={toast} certs={user.certs} /> : <Empty text="لا إفادات صادرة بعد." />)}
        {tab === 'cmps' && <Complaints list={complaints} onAdd={addComplaint} toast={toast} />}
      </div>
      {newReq && <NewRequest initial={newReq} props={user.props} onClose={() => setNewReq(null)} onSubmit={submitNew} toast={toast} />}
    </main>
  );
}

/* ---------- login ---------- */
const field = 'min-h-11 rounded-xl border border-line bg-card px-3 text-[16px] text-ink focus:border-olive focus:outline-none';
const Err = ({ children }) => children ? <p role="alert" className="flex items-start gap-2 rounded-xl bg-redbg p-3 text-[14px] text-red"><LuCircleAlert className="mt-0.5 size-4 shrink-0" />{children}</p> : null;

function Login({ accounts, setAccounts, onClose, onDone }) {
  const [mode, setMode] = useState('login'); // login | activate | otp
  const [no, setNo] = useState('');
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [pw2, setPw2] = useState('');
  const [newPw, setNewPw] = useState('');
  const [okMsg, setOkMsg] = useState('');
  const [err, setErr] = useState('');
  const [fails, setFails] = useState({});
  const [acc, setAcc] = useState(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const refs = useRef([]);
  const find = (n) => accounts.find((a) => a.no === n.replace(/\D/g, ''));
  const toOtp = (a) => { setAcc(a); setErr(''); setMode('otp'); setTimeout(() => refs.current[0]?.focus(), 60); };

  const login = (e) => {
    e.preventDefault(); setErr(''); setOkMsg('');
    const a = find(no);
    if (!/^\d{4,8}$/.test(no.trim())) return setErr('أدخل رقم المكلّف كما هو مدوّن على إشعار الرسوم البلدية (أرقام فقط).');
    if (!a) return setErr('رقم المكلّف غير موجود في سجلات البلدية. تأكّد من الرقم أو راجع قلم البلدية.');
    if ((fails[a.no] || 0) >= 5) return setErr('تم قفل الحساب مؤقتًا بعد 5 محاولات خاطئة. راجع قلم البلدية أو أعد المحاولة بعد 30 دقيقة.');
    if (a.password === null) return setErr('activate');
    if (pw !== a.password) {
      const n = (fails[a.no] || 0) + 1; setFails({ ...fails, [a.no]: n });
      return setErr(n >= 5 ? 'تم قفل الحساب مؤقتًا بعد 5 محاولات خاطئة.' : `كلمة المرور غير صحيحة. تبقّى ${5 - n} محاولات.`);
    }
    toOtp(a);
  };
  const activate = (e) => {
    e.preventDefault(); setErr('');
    const a = find(no);
    if (!a) return setErr('رقم المكلّف غير موجود في سجلات البلدية.');
    if (a.password !== null) return setErr('هذا الحساب مفعّل مسبقًا. سجّل الدخول بكلمة المرور، أو راجع البلدية لإعادة تعيينها.');
    if (code.trim().toUpperCase() !== a.code) return setErr('رمز التفعيل غير صحيح. تجده على إشعار الرسوم البلدية أو تحصل عليه من قلم البلدية.');
    if (pw.length < 8 || !/\d/.test(pw) || !/[^\d]/.test(pw)) return setErr('كلمة المرور 8 أحرف على الأقل وتجمع بين أحرف وأرقام.');
    if (pw !== pw2) return setErr('كلمتا المرور غير متطابقتين.');
    setAccounts((as) => as.map((x) => x.no === a.no ? { ...x, password: pw } : x));
    toOtp({ ...a, password: pw });
  };
  const change = (e) => {
    e.preventDefault(); setErr('');
    const a = find(no);
    if (!a) return setErr('رقم المكلّف غير موجود في سجلات البلدية.');
    if (a.password === null) return setErr('هذا الحساب غير مفعّل بعد. فعّله أولًا برمز التفعيل من البلدية.');
    if ((fails[a.no] || 0) >= 5) return setErr('تم قفل الحساب مؤقتًا بعد 5 محاولات خاطئة. راجع قلم البلدية.');
    if (pw !== a.password) {
      const n = (fails[a.no] || 0) + 1; setFails({ ...fails, [a.no]: n });
      return setErr(`كلمة المرور الحالية غير صحيحة. تبقّى ${Math.max(0, 5 - n)} محاولات.`);
    }
    if (newPw.length < 8 || !/\d/.test(newPw) || !/[^\d]/.test(newPw)) return setErr('كلمة المرور الجديدة 8 أحرف على الأقل وتجمع بين أحرف وأرقام.');
    if (newPw === pw) return setErr('اختر كلمة مرور مختلفة عن الحالية.');
    if (newPw !== pw2) return setErr('كلمتا المرور الجديدتان غير متطابقتين.');
    setAccounts((as) => as.map((x) => x.no === a.no ? { ...x, password: newPw } : x));
    setPw(''); setNewPw(''); setPw2(''); setOkMsg('تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.'); setMode('login');
  };
  const setDigit = (i, v) => {
    const digits = v.replace(/\D/g, '');
    if (digits.length === 6) { setOtp(digits.split('')); refs.current[5]?.focus(); return; }
    const d = digits.slice(-1);
    setOtp((o) => { const n = [...o]; n[i] = d; return n; });
    if (d && i < 5) refs.current[i + 1]?.focus();
  };
  const noField = (
    <label className="grid gap-1 text-[14px] text-mute">اسم المستخدم (رقم المكلّف لدى البلدية)
      <input value={no} onChange={(e) => setNo(e.target.value)} required inputMode="numeric" autoComplete="username" dir="ltr" placeholder="اسم المستخدم" className={`${field} text-start tracking-wider`} />
    </label>
  );
  const title = { login: 'دخول المواطن المكلّف', activate: 'تفعيل الحساب لأول مرة', change: 'تغيير كلمة المرور', otp: 'رمز التحقق' }[mode];
  return (
    <Modal title={title} onClose={onClose}>
      {mode === 'login' && (
        <form className="grid gap-3" onSubmit={login} noValidate>
          {noField}
          <label className="grid gap-1 text-[14px] text-mute">كلمة المرور
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" className={field} />
          </label>
          {okMsg && !err && <p role="status" className="flex items-start gap-2 rounded-xl bg-leafbg p-3 text-[14px] text-leaf"><LuCheck className="mt-0.5 size-4 shrink-0" />{okMsg}</p>}
          {err === 'activate'
            ? <div className="rounded-xl bg-goldbg p-3 text-[14px] text-goldink">هذا الحساب غير مفعّل بعد. <button type="button" className="font-bold underline" onClick={() => { setErr(''); setPw(''); setMode('activate'); }}>فعّله الآن برمز التفعيل</button></div>
            : <Err>{err}</Err>}
          <Btn type="submit">متابعة</Btn>
          <button type="button" onClick={() => { setErr(''); setPw(''); setPw2(''); setNewPw(''); setMode('change'); }} className="min-h-10 text-[14px] font-semibold text-olive">تغيير كلمة المرور</button>
          <details className="rounded-xl bg-sage p-3 text-[13px] text-mute">
            <summary className="cursor-pointer font-semibold text-ink">حسابات تجريبية</summary>
            <table className="mt-2 w-full"><tbody>
              {accounts.map((a) => (
                <tr key={a.no} className="border-t border-line"><td className="py-1.5 font-semibold text-ink" dir="ltr">{a.no}</td><td className="py-1.5">{a.name}</td>
                  <td className="py-1.5" dir="ltr">{a.password ?? `غير مفعّل · رمز ${a.code}`}</td></tr>
              ))}
            </tbody></table>
            <p className="mt-2">رمز التحقق: أي 6 أرقام.</p>
          </details>
        </form>
      )}
      {mode === 'change' && (
        <form className="grid gap-3" onSubmit={change} noValidate>
          {noField}
          <label className="grid gap-1 text-[14px] text-mute">كلمة المرور الحالية
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" className={field} />
          </label>
          <label className="grid gap-1 text-[14px] text-mute">كلمة المرور الجديدة
            <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} autoComplete="new-password" className={field} />
          </label>
          <label className="grid gap-1 text-[14px] text-mute">تأكيد كلمة المرور الجديدة
            <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" className={field} />
          </label>
          <p className="text-[13px] text-mute">8 أحرف على الأقل تجمع بين أحرف وأرقام. نسيت كلمة المرور الحالية؟ راجع قلم البلدية للحصول على رمز تفعيل جديد.</p>
          <Err>{err}</Err>
          <Btn type="submit"><LuLock className="size-4" /> احفظ كلمة المرور الجديدة</Btn>
          <button type="button" onClick={() => { setErr(''); setPw(''); setMode('login'); }} className="min-h-10 text-[14px] text-olive">رجوع إلى تسجيل الدخول</button>
        </form>
      )}
      {mode === 'activate' && (
        <form className="grid gap-3" onSubmit={activate} noValidate>
          <p className="text-[14px] text-mute">تجد رقم المكلّف ورمز التفعيل على إشعار الرسوم البلدية، أو تحصل عليهما من قلم البلدية بعد إبراز الهوية.</p>
          {noField}
          <label className="grid gap-1 text-[14px] text-mute">رمز التفعيل
            <input value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" placeholder="XXX-0000" className={`${field} text-start uppercase tracking-wider`} />
          </label>
          <label className="grid gap-1 text-[14px] text-mute">كلمة مرور جديدة
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" className={field} />
          </label>
          <label className="grid gap-1 text-[14px] text-mute">تأكيد كلمة المرور
            <input type="password" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" className={field} />
          </label>
          <Err>{err}</Err>
          <Btn type="submit"><LuShieldCheck className="size-4" /> فعّل الحساب</Btn>
          <button type="button" onClick={() => { setErr(''); setMode('login'); }} className="min-h-10 text-[14px] text-olive">لديّ حساب مفعّل، تسجيل الدخول</button>
        </form>
      )}
      {mode === 'otp' && acc && (
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (otp.join('').length === 6) onDone(acc); }}>
          <p className="text-[15px] text-ink">{acc.name}! أرسلنا رمزًا من 6 أرقام إلى الهاتف المسجّل لدى البلدية والمنتهي بـ <span dir="ltr">{acc.phone}</span>.</p>
          <div className="flex justify-center gap-2" dir="ltr">
            {otp.map((d, i) => (
              <input key={i} ref={(el) => (refs.current[i] = el)} value={d} inputMode="numeric" aria-label={`الرقم ${i + 1}`} onChange={(e) => setDigit(i, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Backspace' && !otp[i] && i) refs.current[i - 1]?.focus(); }}
                className="size-12 rounded-xl border border-line bg-card text-center text-[20px] font-bold text-ink focus:border-olive focus:outline-none" />
            ))}
          </div>
          <Btn type="submit" disabled={otp.join('').length < 6}><LuShieldCheck className="size-4" /> تحقّق وادخل</Btn>
          <button type="button" onClick={() => setMode('login')} className="text-[14px] text-olive">رجوع</button>
        </form>
      )}
    </Modal>
  );
}

/* ---------- assistant ---------- */
function Assistant({ open, setOpen, user, requests, toast }) {
  const [msgs, setMsgs] = useState([{ who: 'bot', text: 'مرحبًا! أنا المساعد البلدي. أجيبك من القوانين ودليل المعاملات المعتمدة لدى بلدية بتوراتيج، في أي وقت.' }]);
  const [q, setQ] = useState('');
  const [typing, setTyping] = useState(false);
  const end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, typing, open]);
  const sugg = ['ما المستندات المطلوبة لإفادة السكن؟', 'كيف أحصل على براءة ذمة؟', 'هل يوجد إعفاء من غرامات التأخير؟', 'ما حالة طلباتي؟'];

  const answer = (text) => {
    const n = norm(text);
    if (/طلبي|طلباتي|معاملتي|حاله/.test(n)) {
      if (!user) return { text: 'سجّل الدخول أولًا لأطلعك على حالة طلباتك، لا أصل إلى أي بيانات شخصية دون تسجيل دخولك.', src: [] };
      const lbl = Object.fromEntries(STAGES.map((s) => [s.key, s.label]));
      return { text: requests.map((r) => `• ${r.proc} (${r.ref}): ${lbl[r.status]}${r.status === 'missing' ? `، ينقصه ${r.missing.filter((m) => !m.done).length} مستند` : ''}`).join('\n'), src: ['حسابك: طلباتي'] };
    }
    let best = null; let score = 0;
    for (const k of KBN) { const s = k.nkeys.filter((x) => n.includes(x)).length; if (s > score) { score = s; best = k; } }
    if (best) return { text: best.answer, src: best.src };
    return { text: 'لم أجد جوابًا في المصادر المعتمدة لدي. أستطيع فتح تذكرة ليجيبك موظف في أول يوم عمل.', src: [], ticket: true };
  };
  const send = (text) => {
    const t = (text ?? q).trim(); if (!t) return;
    setMsgs((m) => [...m, { who: 'me', text: t }]); setQ(''); setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { who: 'bot', ...answer(t) }]); }, 650);
  };
  const openNow = officeOpen();
  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="افتح المساعد الذكي"
          className="fixed bottom-5 end-5 z-40 flex min-h-14 items-center gap-2 rounded-full bg-olive ps-4 pe-5 font-semibold text-onolive shadow-xl ring-4 ring-paper">
          <LuMessageCircle className="size-6" /> <span className="hidden sm:inline">اسأل المساعد</span>
        </button>
      )}
      {open && (
        <section aria-label="المساعد الذكي" className="fixed inset-x-3 bottom-3 z-50 flex max-h-[80vh] flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl sm:inset-x-auto sm:end-5 sm:bottom-5 sm:w-[400px]">
          <div className="flex items-center gap-3 bg-deep p-4 text-white">
            <span className="grid size-10 place-items-center rounded-full bg-white/15"><LuBot className="size-5" /></span>
            <div className="min-w-0 flex-1"><div className="font-bold">المساعد البلدي الذكي</div>
              <div className="flex items-center gap-1.5 text-[13px] text-white/75"><span className="size-2 rounded-full bg-[#8fd16a]" />متاح 24/7 · {openNow ? 'القلم مفتوح الآن' : 'القلم مغلق الآن'}</div></div>
            <button aria-label="إغلاق المساعد" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-white/10"><LuX className="size-5" /></button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.who === 'me' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${m.who === 'me' ? 'rounded-ee-md bg-olive text-onolive' : 'rounded-es-md bg-sage text-ink'}`}>
                  {m.text}
                  {m.src?.length > 0 && <div className="mt-2 flex flex-wrap gap-1">{m.src.map((s) => <span key={s} className="rounded-md bg-card px-2 py-0.5 text-[12.5px] text-olive">المصدر: {s}</span>)}</div>}
                  {m.ticket && <button onClick={() => toast('فُتحت تذكرة، سيردّ موظف البلدية في أول يوم عمل')} className="mt-2 block min-h-10 rounded-lg bg-olive px-3 text-[14px] font-semibold text-onolive">افتح تذكرة لموظف</button>}
                </div>
              </div>
            ))}
            {typing && <div className="flex justify-start"><div className="rounded-2xl bg-sage px-4 py-3 text-mute">يكتب…</div></div>}
            <div ref={end} />
          </div>
          <div className="flex gap-2 no-scrollbar overflow-x-auto overflow-y-hidden px-4 pb-2">{sugg.map((s) => <button key={s} onClick={() => send(s)} className="min-h-9 shrink-0 whitespace-nowrap rounded-full border border-line px-3 text-[13px] text-ink hover:border-olive">{s}</button>)}</div>
          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-line p-3">
            <label htmlFor="bot-q" className="sr-only">سؤالك</label>
            <input id="bot-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="اكتب سؤالك بالعربية…" className="min-h-11 flex-1 rounded-xl border border-line bg-paper px-3 text-[16px] text-ink focus:border-olive focus:outline-none" />
            <button aria-label="إرسال" className="grid size-11 place-items-center rounded-xl bg-olive text-onolive"><LuSend className="size-5 -scale-x-100" /></button>
          </form>
          <p className="px-4 pb-3 text-[12.5px] text-mute">نموذج تجريبي: الإجابات من قاعدة معرفة محلية صغيرة. المساعد لا يتخذ قرارات في الطلبات.</p>
        </section>
      )}
    </>
  );
}

/* ---------- session storage (this browser only) ---------- */
const SESSION_HOURS = 24;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
const loadAccounts = () => {
  const pw = store.get('btj.passwords') || {};
  return TAXPAYERS.map((a) => (a.no in pw ? { ...a, password: pw[a.no] } : a));
};
const loadSession = (accounts) => {
  const s = store.get('btj.session');
  if (!s || !s.no || Date.now() > s.exp) { store.del('btj.session'); return null; }
  return accounts.find((a) => a.no === s.no && a.password !== null) || null;
};
const loadData = (acc) => store.get(`btj.data.${acc.no}`) || { requests: acc.requests, complaints: acc.complaints };

/* ---------- app ---------- */
export default function App() {
  const [accounts, setAccounts] = useState(loadAccounts);
  const [user, setUser] = useState(() => loadSession(accounts));
  const [route, setRoute] = useState(() => (location.hash === '#account' ? 'account' : 'home'));
  const [login, setLogin] = useState(false);
  const [chat, setChat] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [requests, setRequests] = useState(() => (user ? loadData(user).requests : []));
  const [complaints, setComplaints] = useState(() => (user ? loadData(user).complaints : []));

  // keep the session alive across refreshes; extend it while the citizen uses the page
  useEffect(() => { if (user) store.set('btj.session', { no: user.no, exp: Date.now() + SESSION_HOURS * 36e5 }); }, [user, route, requests, complaints]);
  // remember this taxpayer's own requests and complaints in this browser
  useEffect(() => { if (user) store.set(`btj.data.${user.no}`, { requests, complaints }); }, [user, requests, complaints]);
  // remember changed or newly activated passwords
  useEffect(() => {
    const changed = Object.fromEntries(accounts.filter((a) => a.password !== TAXPAYERS.find((t) => t.no === a.no)?.password).map((a) => [a.no, a.password]));
    store.set('btj.passwords', changed);
  }, [accounts]);
  const [newReq, setNewReq] = useState(null);
  const [tab, setTab] = useState('reqs');
  const [lawQ, setLawQ] = useState(undefined);
  const [procFocus, setProcFocus] = useState(null);
  const after = useRef(null);

  useEffect(() => {
    const h = () => setRoute(location.hash === '#account' ? 'account' : 'home');
    window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h);
  }, []);
  const go = (r) => {
    try { location.hash = r === 'account' ? 'account' : 'home'; } catch {}
    setRoute(r); setLogin(false); setNewReq(null);
    const smooth = r === 'home' && route === 'home' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }), 0);
  };
  const toast = (t) => { const id = Date.now() + Math.random(); setToasts((s) => [...s, { id, t }]); setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 4200); };
  const scrollTo = (id) => { if (route !== 'home') go('home'); setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 60); };
  const needLogin = (fn) => { if (user) fn(); else { after.current = fn; setLogin(true); } };

  const onSearch = (q) => {
    const n = norm(q);
    const p = PROCEDURES.find((x) => norm(x.name).split(' ').some((w) => w.length > 2 && n.includes(w)));
    if (p) { setProcFocus(p.id); scrollTo('procedures'); return; }
    setLawQ(q); scrollTo('laws');
  };
  const onAction = (id) => {
    if (id === 'assistant') return setChat(true);
    needLogin(() => { go('account'); if (id === 'request') { setNewReq('res'); setTab('reqs'); } if (id === 'dues') setTab('props'); if (id === 'complaint') setTab('cmps'); });
  };

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">تخطَّ إلى المحتوى</a>
      <div className="bg-goldbg px-4 py-1.5 text-center text-[13px] font-semibold text-goldink">نموذج أوّلي للعرض فقط، جميع البيانات تجريبية ولا يُحفظ أي طلب أو شكوى</div>
      <Header route={route} go={go} user={user} onLogin={() => setLogin(true)} onLogout={() => { store.del('btj.session'); setUser(null); setRequests([]); setComplaints([]); go('home'); toast('تم تسجيل الخروج'); }} scrollTo={scrollTo} />
      <div id="main">
        {route === 'home' || !user ? (
          <>
            {route === 'account' && !user && (
              <div className="mx-auto mt-6 max-w-[1240px] px-4 sm:px-6"><div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-sage p-4"><LuLock className="size-5 text-olive" /><span className="flex-1 text-ink">سجّل الدخول لعرض حسابك.</span><Btn onClick={() => setLogin(true)}>دخول المواطن</Btn></div></div>
            )}
            <Hero onSearch={onSearch} onAction={onAction} onLaws={() => scrollTo('laws')} />
            <Procedures focus={procFocus} onStart={(pid) => needLogin(() => { go('account'); setNewReq(pid); })} />
            <Laws query={lawQ} toast={toast} />
            <Directory toast={toast} />
            <Footer onHome={() => go('home')} />
          </>
        ) : (
          <Dashboard user={user} requests={requests} setRequests={setRequests} complaints={complaints} setComplaints={setComplaints}
            toast={toast} newReq={newReq} setNewReq={setNewReq} tab={tab} setTab={setTab} />
        )}
      </div>
      <Assistant open={chat} setOpen={setChat} user={user} requests={requests} toast={toast} />
      {login && <Login accounts={accounts} setAccounts={setAccounts} onClose={() => { setLogin(false); after.current = null; }} onDone={(acc) => {
        const data = loadData(acc);
        setUser(acc); setRequests(data.requests); setComplaints(data.complaints); setTab(data.requests.some((r) => r.status === 'missing') ? 'reqs' : 'props');
        setLogin(false); toast(`أهلًا ${acc.name}، تم التحقق بخطوتين`);
        if (after.current) { const f = after.current; after.current = null; setTimeout(f, 0); } else go('account');
      }} />}
      <div className="pointer-events-none fixed inset-x-0 top-28 z-[60] grid justify-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="pointer-events-auto max-w-md rounded-xl bg-deep px-4 py-3 text-[15px] text-white shadow-xl">{t.t}</div>)}
      </div>
    </div>
  );
}
