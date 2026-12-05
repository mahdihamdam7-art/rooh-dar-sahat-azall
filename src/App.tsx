import { useEffect, useMemo, useState } from 'react';
import {
  Settings,
  UserRound,
  GraduationCap,
  BookOpen,
  LibraryBig,
  Brain,
  Microscope,
  Feather,
  Compass,
  Languages,
  Bot,
  Search,
  ChartNoAxesColumn,
  Sparkles,
  ArrowUpRight,
  Archive,
  ChevronRight,
  Plus,
  Save,
  Download,
  Upload,
  Trash2,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { api } from '@appdeploy/client';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import './extra.css';
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/legacy/build/pdf.worker.mjs', import.meta.url).toString();
type WorkspaceEntry = {
  id: string;
  kind: string;
  title: string;
  body: string;
  meta: string;
  createdAt: string;
  url?:string;
  status?:string;
};
type SavedFlashcard={id:string;front:string;back:string;dueAt:string;intervalDays:number;repetitions:number;lastReviewed?:string};
type Workspace = { entries: WorkspaceEntry[]; completed: string[]; archived?: WorkspaceEntry[]; flashcards?:SavedFlashcard[]; assistantChats?:Record<string,ChatMessage[]>; personaChats?:Record<string,ChatMessage[]> };
type StudyOutput = { summary:string; concepts:string[]; questions:string[]; flashcards:{front:string;back:string}[] };
type ClinicalCase = {
  title: string;
  vignette: string;
  clues: string[];
  interviewQuestions: string[];
  difficulty: string;
};
type Evaluation = {
  score: number;
  verdict?: string;
  strengths?: string[];
  gaps?: string[];
  feedback?: string;
  nextStep?: string;
};
type ChatMessage = { role: 'user' | 'assistant'; text: string };

const modules = [
  {
    id: 'university',
    title: 'دانشگاه',
    desc: 'درس‌ها و مسیر تحصیل',
    icon: GraduationCap,
    art:'/resources/painting-stairway.jpg',
  },
  {
    id: 'encyclopedia',
    title: 'دانشنامه',
    desc: 'مفاهیم و نظریه‌ها',
    icon: BookOpen,
    art:'/resources/painting-voices.jpg',
  },
  {
    id: 'library',
    title: 'کتابخانه',
    desc: 'منابع و مطالعه',
    icon: LibraryBig,
    art:'/resources/painting-library-hall.jpg',
  },
  {
    id: 'clinical',
    title: 'آزمایشگاه بالینی',
    desc: 'تمرین آموزشی',
    icon: Brain,
    art: '/resources/painting-inner-conflict.jpg',
  },
  {
    id: 'forum',
    title: 'محفل اندیشه',
    desc: 'گفت‌وگوی فلسفی',
    icon: Sparkles,
    art: '/resources/painting-cosmos.jpg',
  },
  {
    id: 'research',
    title: 'پژوهشگاه',
    desc: 'پروژه و مقاله',
    icon: Microscope,
    art: '/resources/painting-sky-cosmos.jpg',
  },
  {
    id: 'journal',
    title: 'دفتر اندیشه',
    desc: 'تأمل و رؤیا',
    icon: Feather,
    art: '/resources/painting-reflection.jpg',
  },
  { id: 'roadmap', title: 'نقشه راه', desc: 'گام‌های آینده', icon: Compass, art:'/resources/painting-corridor.jpg' },
  {
    id: 'skills',
    title: 'زبان و مهارت',
    desc: 'یادگیری پیوسته',
    icon: Languages,
    art:'/resources/painting-horizon.jpg',
  },
  { id: 'assistant', title: 'دستیار هوشمند', desc: 'همراه پژوهش', icon: Bot, art:'/resources/painting-spiral.jpg' },
];
const extraModules=[
{id:'smartclass',title:'کلاس هوشمند',desc:'PDF، خلاصه و بازیابی فعال',icon:BookOpen,art:'/resources/painting-winged.jpg'},
{id:'science',title:'دانشنامهٔ علوم مرتبط',desc:'پیوند میان رشته‌ها',icon:Microscope,art:'/resources/painting-earth.jpg'},
{id:'knowledge',title:'نقشهٔ دانش',desc:'رابطهٔ مفاهیم',icon:Compass,art:'/resources/painting-floating.jpg'},
{id:'archive',title:'آرشیو و پشتیبان',desc:'نگهداری و بازیابی',icon:LibraryBig},
{id:'guide',title:'راهنما',desc:'روش استفاده و حدود قابلیت‌ها',icon:ShieldCheck}
];
const kind: Record<string, string> = {
  profile:'profile',appearance:'appearance',
  university: 'course',
  encyclopedia: 'concept',
  library: 'source',
  clinical: 'case',
  forum: 'dialogue',
  research: 'research',
  journal: 'journal',
  roadmap: 'task',
  skills: 'skill',
  assistant: 'chat',
  smartclass:'study',science:'science',knowledge:'relation',archive:'archive',guide:'guide',
};
const labels: Record<string, string> = {
  course: 'درس',
  concept: 'مدخل',
  source: 'منبع',
  research: 'پژوهش',
  journal: 'یادداشت',
  task: 'گام',
  skill: 'مهارت',study:'کلاس',science:'علم',relation:'پیوند',
};
const empty:Workspace = { entries: [], completed: [], archived:[], flashcards:[] };
type Appearance = { accent:string; fontScale:number; density:'comfortable'|'compact'; motion:'full'|'reduced'; frame:'ornate'|'quiet' };
const defaultAppearance:Appearance={accent:'#A87543',fontScale:100,density:'comfortable',motion:'reduced',frame:'ornate'};
function readAppearance():Appearance{try{return {...defaultAppearance,...JSON.parse(localStorage.getItem('hezrat-appearance-v1')||'{}')};}catch{return defaultAppearance;}}
function openMediaDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const request=indexedDB.open('hezrat-media-v1',1);request.onupgradeneeded=()=>request.result.createObjectStore('assets',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function saveMediaAsset(id:string,file:File){const db=await openMediaDB();await new Promise<void>((resolve,reject)=>{const tx=db.transaction('assets','readwrite');tx.objectStore('assets').put({id,blob:file,updatedAt:Date.now()});tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});db.close();}
async function loadMediaAssets():Promise<Record<string,Blob>>{const db=await openMediaDB();const result=await new Promise<Record<string,Blob>>((resolve,reject)=>{const tx=db.transaction('assets','readonly'),request=tx.objectStore('assets').getAll();request.onsuccess=()=>resolve(Object.fromEntries(request.result.map((x:any)=>[x.id,x.blob])));request.onerror=()=>reject(request.error);});db.close();return result;}
function load(): Workspace {
  try {
    return (
      {...empty,...(JSON.parse(localStorage.getItem('hezrat-workspace-v1') || 'null')||{})}
    );
  } catch {
    return empty;
  }
}
function uid() {
  return crypto.randomUUID
    ? crypto.randomUUID()
    : String(Date.now()) + Math.random();
}
function normalizeSourceUrl(value:string){const v=value.trim();if(v.toLowerCase().startsWith('doi:'))return 'https://doi.org/'+v.slice(4).trim();if(v.startsWith('https://')||v.startsWith('http://'))return v;if(v.startsWith('10.'))return 'https://doi.org/'+v;return '';}
export default function App() {
  const [data, setData] = useState<Workspace>(load),
    [page, setPage] = useState('welcome'),
    [query, setQuery] = useState(''),
    [title, setTitle] = useState(''),
    [body, setBody] = useState(''),
    [meta, setMeta] = useState(''),
    [form, setForm] = useState(false),
    [notice, setNotice] = useState(''),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false),
    [caseData, setCaseData] = useState<ClinicalCase | null>(null),
    [report, setReport] = useState(''),
    [grade, setGrade] = useState<Evaluation | null>(null);
  const [studyText,setStudyText]=useState(''),[studyName,setStudyName]=useState(''),[studyConsent,setStudyConsent]=useState(false),[studyResult,setStudyResult]=useState<StudyOutput|null>(null),[studyBusy,setStudyBusy]=useState(false);
  const [reviewIndex,setReviewIndex]=useState(0),[showReviewAnswer,setShowReviewAnswer]=useState(false),[reviewBaseDays,setReviewBaseDays]=useState(1);
  const [semesterFilter,setSemesterFilter]=useState('all');
  const [sourceUrl,setSourceUrl]=useState(''),[sourceStatus,setSourceStatus]=useState('برای بررسی');
  const [assistantRole,setAssistantRole]=useState('research'),[persona,setPersona]=useState('jung');
  const [assistantChats,setAssistantChats]=useState<Record<string,ChatMessage[]>>(()=>load().assistantChats||{}),[personaChats,setPersonaChats]=useState<Record<string,ChatMessage[]>>(()=>load().personaChats||{});
  const [media,setMedia]=useState<Record<string,string>>({});
  const [appearance,setAppearance]=useState<Appearance>(readAppearance);
  useEffect(()=>{let urls:string[]=[];loadMediaAssets().then(assets=>{const next:Record<string,string>={};Object.entries(assets).forEach(([id,blob])=>{const url=URL.createObjectURL(blob);urls.push(url);next[id]=url;});setMedia(next);}).catch(()=>setNotice('خواندن رسانه‌های محلی ممکن نشد.'));return()=>urls.forEach(url=>URL.revokeObjectURL(url));},[]);
  useEffect(()=>{const root=document.documentElement;root.style.setProperty('--accent',appearance.accent);root.style.setProperty('--user-font-scale',String(appearance.fontScale/100));root.dataset.density=appearance.density;root.dataset.motion=appearance.motion;root.dataset.frame=appearance.frame;localStorage.setItem('hezrat-appearance-v1',JSON.stringify(appearance));},[appearance]);
  async function uploadArtwork(id:string,file?:File){if(!file)return;if(!file.type.startsWith('image/')){setNotice('فقط فایل تصویری انتخاب کن.');return;}if(file.size>30*1024*1024){setNotice('حجم تصویر باید کمتر از ۳۰ مگابایت باشد.');return;}try{await saveMediaAsset(id,file);setMedia(current=>{if(current[id])URL.revokeObjectURL(current[id]);return {...current,[id]:URL.createObjectURL(file)};});setNotice('تصویر در حافظهٔ محلی این مرورگر ذخیره شد.');}catch{setNotice('ذخیرهٔ تصویر انجام نشد؛ فضای مرورگر را بررسی کن.')}}
  useEffect(() => {
    localStorage.setItem('hezrat-workspace-v1', JSON.stringify(data));
  }, [data]);
  useEffect(()=>{setData(d=>({...d,assistantChats,personaChats}))},[assistantChats,personaChats]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(''), 2600);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const mod = modules.find(m => m.id === page)||extraModules.find(m=>m.id===page);
  const allRecords=mod?data.entries.filter(e=>e.kind===kind[page]):[];
  const semesterOptions=Array.from(new Set(allRecords.map(e=>e.meta).filter(Boolean))).sort();
  const records=page==='university'&&semesterFilter!=='all'?allRecords.filter(e=>semesterFilter==='__none'?!e.meta:e.meta===semesterFilter):allRecords;
  const ModIcon = mod?.icon || BookOpen;
  const activeChat=page==='forum'?(personaChats[persona]||[]):(assistantChats[assistantRole]||[]);
  const dueCards=(data.flashcards||[]).filter(c=>new Date(c.dueAt).getTime()<=Date.now()).sort((a,b)=>a.dueAt.localeCompare(b.dueAt));
  const activeReview=dueCards.length?dueCards[reviewIndex%dueCards.length]:null;
  const nextReview=(data.flashcards||[]).slice().sort((a,b)=>a.dueAt.localeCompare(b.dueAt))[0];
  function pushChat(item:ChatMessage){if(page==='forum')setPersonaChats(d=>({...d,[persona]:[...(d[persona]||[]),item]}));else setAssistantChats(d=>({...d,[assistantRole]:[...(d[assistantRole]||[]),item]}));}
  function clearCurrentChat(){if(page==='forum')setPersonaChats(d=>({...d,[persona]:[]}));else setAssistantChats(d=>({...d,[assistantRole]:[]}));setNotice('زمینهٔ گفت‌وگوی جاری پاک شد.');}
  const results = useMemo(
    () =>
      data.entries.filter(e =>
        (e.title + ' ' + e.body + ' ' + e.meta + ' ' + (e.url||'') + ' ' + (e.status||''))
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [data.entries, query]
  );
  function go(p: string) {
    setPage(p);
    setForm(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function add() {
    if (!title.trim()) {
      setNotice('عنوان را وارد کن.');
      return;
    }
    setData(d => ({
      ...d,
      entries: [
        {
          id: uid(),
          kind: kind[page],
          title: title.trim(),
          body: body.trim(),
          meta: meta.trim(),
          url:page==='library'?normalizeSourceUrl(sourceUrl):undefined,
          status:page==='library'?sourceStatus:undefined,
          createdAt: new Date().toISOString(),
        },
        ...d.entries,
      ],
    }));
    setTitle('');
    setBody('');
    setMeta('');
    setSourceUrl('');
    setSourceStatus('برای بررسی');
    setForm(false);    setNotice('در فضای تو ثبت شد.');
  }
  function copyCitation(key:string){const e=data.entries.find(x=>x.id===key);if(!e)return;const citation=[e.meta,e.title,e.url].filter(Boolean).join('. ');if(navigator.clipboard?.writeText)navigator.clipboard.writeText(citation).then(()=>setNotice('ارجاع کوتاه کپی شد.')).catch(()=>setNotice('کپی خودکار در این مرورگر در دسترس نیست.'));else setNotice('کپی خودکار در این مرورگر در دسترس نیست.');}
  function remove(key: string){
    setData(d => ({ ...d, entries: d.entries.filter(e => e.id !== key) }));
    setNotice('حذف شد.');
  }
  function backup() {
    const blob = new Blob(
        [JSON.stringify({ app: 'حیرت روح در ساحت ازل', data }, null, 2)],
        { type: 'application/json' }
      ),
      url = URL.createObjectURL(blob),
      a = document.createElement('a');
    a.href = url;
    a.download = 'hezrat-soul-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }
  function restore(file: File | undefined) {
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(String(r.result)),
          d = o.data || o;
        if (!Array.isArray(d.entries)) throw Error();
        setData({ entries: d.entries, completed: d.completed || [], archived: d.archived || [], flashcards:d.flashcards||[],assistantChats:d.assistantChats||{},personaChats:d.personaChats||{} });
        setAssistantChats(d.assistantChats||{});setPersonaChats(d.personaChats||{});
        setNotice('پشتیبان بازیابی شد.');
      } catch {
        setNotice('فایل پشتیبان معتبر نیست.');
      }
    };
    r.readAsText(file);
  }
  async function ai(
    mode: string,
    prompt: string,
    extra: Record<string, unknown> = {}
  ) {
    const r = await api.post('/api/assistant', { mode, prompt, ...extra });
    return r.data;
  }
  async function send() {
    if (!message.trim() || busy) return;
    const text = message.trim();
    pushChat({role:'user',text});
    setMessage('');
    setBusy(true);
    try {
      const r = await ai(page==='forum'?'persona':'chat', text, { history: activeChat.slice(-8), assistantRole, persona });
      pushChat({role:'assistant',text:r.text||'پاسخی دریافت نشد.'});
    } catch {
      pushChat({role:'assistant',text:'اتصال دستیار برقرار نشد؛ دوباره تلاش کن.'});
    } finally {
      setBusy(false);
    }
  }
  async function newCase() {
    setBusy(true);
    setCaseData(null);
    setGrade(null);
    setReport('');
    try {
      const r = await ai('clinical_case', 'یک پرونده فرضی آموزشی تازه بساز.');
      setCaseData(
        r.case || {
          title: 'پرونده آموزشی',
          vignette: r.text,
          clues: [],
          interviewQuestions: [],
        }
      );
    } catch {
      setNotice('ساخت پرونده ممکن نشد.');
    } finally {
      setBusy(false);
    }
  }
  async function evaluate() {
    if (!caseData || !report.trim()) return;
    setBusy(true);
    try {
      const r = await ai(
        'clinical_evaluate',
        'گزارش را با معیارهای آموزشی ارزیابی کن.',
        { caseData, report }
      );
      setGrade(r.evaluation || { score: 0, feedback: r.text });
      if (Number(r.evaluation?.score) >= 75)
        setData(d => ({
          ...d,
          completed: [...new Set([...d.completed, caseData.title])],
        }));
    } catch {
      setNotice('ارزیابی انجام نشد.');
    } finally {
      setBusy(false);
    }
  }
  async function readStudyFile(file:File|undefined){if(!file)return;setStudyBusy(true);setStudyName(file.name);try{let text='';if(file.name.toLowerCase().endsWith('.pdf')||file.type==='application/pdf'){const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;for(let i=1;i<=Math.min(pdf.numPages,100);i++){const page=await pdf.getPage(i),content=await page.getTextContent();text+=content.items.map(item=>'str' in item?item.str:'').join(' ')+'\n';if(text.length>22000)break;}}else{text=await file.text();}setStudyText(text.slice(0,22000));setStudyResult(null);setNotice(text.trim()?'متن در دستگاه استخراج شد. برای تحلیل، رضایت ارسال را فعال کن.':'متن قابل استخراج پیدا نشد.');}catch{setNotice('خواندن فایل انجام نشد؛ فایل متنی یا PDF سالم انتخاب کن.')}finally{setStudyBusy(false)}}
  async function analyzeStudy(){if(!studyText.trim()||!studyConsent||studyBusy)return;setStudyBusy(true);try{const r=await ai('study','از متن من خلاصه، مفاهیم، پرسش‌های بازیابی و فلش‌کارت بساز.',{sourceText:studyText.slice(0,18000)});const out=r.study as StudyOutput;setStudyResult(out);if(out?.summary){const cards=(out.flashcards||[]).map(f=>({id:uid(),front:f.front,back:f.back,dueAt:new Date().toISOString(),intervalDays:0,repetitions:0}));setData(d=>({...d,entries:[{id:uid(),kind:'study',title:studyName||'جلسهٔ مطالعه',body:out.summary,meta:new Date().toLocaleDateString('fa-IR'),createdAt:new Date().toISOString()},...d.entries],flashcards:[...cards.filter(c=>!(d.flashcards||[]).some(old=>old.front===c.front&&old.back===c.back)),...(d.flashcards||[])]}));}}catch{setNotice('تحلیل متن انجام نشد.')}finally{setStudyBusy(false)}}
  function rateCard(id:string,rating:'again'|'hard'|'good'|'easy'){setData(d=>({...d,flashcards:(d.flashcards||[]).map(c=>{if(c.id!==id)return c;const days=rating==='again'?.25:rating==='hard'?Math.max(1,c.intervalDays*1.3):rating==='good'?Math.max(reviewBaseDays,c.intervalDays*2):Math.max(reviewBaseDays*3,c.intervalDays*2.5);return {...c,intervalDays:days,dueAt:new Date(Date.now()+days*86400000).toISOString(),repetitions:c.repetitions+1,lastReviewed:new Date().toISOString()}})}));setReviewIndex(i=>i+1);setShowReviewAnswer(false);setNotice('زمان مرور بعدی ثبت شد.')}
  function archiveEntry(key:string){const item=data.entries.find(e=>e.id===key);if(!item)return;setData(d=>({...d,entries:d.entries.filter(e=>e.id!==key),archived:[item,...(d.archived||[])]}));setNotice('به آرشیو منتقل شد.');}
  function deleteArchived(key:string){setData(d=>({...d,archived:(d.archived||[]).filter(e=>e.id!==key)}));setNotice('از آرشیو حذف شد.');}
  function restoreArchived(key:string){const item=(data.archived||[]).find(e=>e.id===key);if(!item)return;setData(d=>({...d,archived:(d.archived||[]).filter(e=>e.id!==key),entries:[item,...d.entries]}));setNotice('از آرشیو بازگردانده شد.');}
  function addRelation(){if(!title.trim()||!meta.trim()){setNotice('مبدأ و مقصد پیوند را بنویس.');return;}setData(d=>({...d,entries:[{id:uid(),kind:'relation',title:title.trim(),body:body.trim()||'مرتبط است با',meta:meta.trim(),createdAt:new Date().toISOString()},...d.entries]}));setTitle('');setMeta('');setBody('');setForm(false);setNotice('پیوند دانش ثبت شد.');}
  return (
    <div className="app" dir="rtl">
      <header className="top">
        <button
          className="medallion"
          onClick={() => go('settings')}
          aria-label="تنظیمات"
        >
          <Settings size={20} />
        </button>
        <button className="brand" onClick={() => go('home')}>
          <strong>حیرتِ روح در ساحتِ ازل</strong>
          <span>
            سفر به ژرفای درون
          </span>
        </button>
                  <button
            className="medallion"
            onClick={() => go('more')}
            aria-label="راهنما و ابزارها"
        >
          <UserRound size={20} />
        </button>
      </header>
      {page === 'home' && (
        <main className="home">
          <section className="hero">
            {media.main_gallery_artwork ? <img src={media.main_gallery_artwork} alt="تابلوی اصلی گالری" /> : <div className="media-empty"><span className="empty-glyph">✧</span><strong>جایگاه تابلوی اصلی</strong><small>تصویر مرجع را بعداً بارگذاری کن</small></div>}
            <label className="media-upload hero-upload">بارگذاری تابلو<input type="file" accept="image/*" onChange={e=>uploadArtwork('main_gallery_artwork',e.target.files?.[0])}/></label>
            <div className="veil" />
            <div className="ornate" />
          </section>
          <button className="enter" onClick={() => go('university')}>
            ورود به دنیای دانش <ChevronRight size={19} />
          </button>
          <div className="grid">
            {modules.map(m => {
              const Icon = m.icon,
                count = data.entries.filter(e => e.kind === kind[m.id]).length;
              return (
                <button className="tile" key={m.id} onClick={() => go(m.id)}>
                  <Icon size={29} strokeWidth={1.25} />
                  <span>{m.title}</span>
                  {count > 0 && <small>{count.toLocaleString('fa-IR')}</small>}
                </button>
              );
            })}
          </div>
          <button className="more-link" onClick={()=>go('more')}>راهنما و ابزارهای تکمیلی <ArrowUpRight size={15}/></button>
          <section className="recent">
            <div className="section-head">
              <h2>آخرین تأملات</h2>
              <button onClick={() => go('journal')}>
                دفتر اندیشه <ArrowUpRight size={14} />
              </button>
            </div>
            {data.entries
              .filter(e => e.kind === 'journal')
              .slice(0, 2)
              .map(e => (
                <Entry key={e.id} e={e} remove={remove} onArchive={archiveEntry} copyCitation={copyCitation} />
              ))}
            {!data.entries.some(e => e.kind === 'journal') && (
              <p className="empty-note">
                نخستین یادداشتت را که ثبت کنی، اینجا می‌بینی.
              </p>
            )}
          </section>
        </main>
      )}
      {page==='more'&&<main className="page"><h1 className="page-title">راهنما و ابزارهای تکمیلی</h1><p className="intro">بخش‌های مکمل برای مطالعه، سازمان‌دهی و نگهداری فضای شخصی.</p><div className="more-grid">{extraModules.map(m=>{const I=m.icon;return <button className="more-card" key={m.id} onClick={()=>go(m.id)}><I size={25}/><span><strong>{m.title}</strong><small>{m.desc}</small></span></button>})}</div></main>}
      {mod && (
        <main className="page">
          <button className="back" onClick={() => go('home')}>
            <ChevronRight size={16} /> بازگشت به تالار
          </button>
          <section className="module-hero">
            <span className="module-icon">
              <ModIcon size={29} />
            </span>
            <div>
              <small>{mod.desc}</small>
              <h1>{mod.title}</h1>
              <p>
                {page === 'journal'
                  ? 'رؤیاها و نمادها را با زبان خودت ثبت کن.'
                  : page === 'clinical'
                    ? 'مصاحبه کن، فرضیه بساز و گزارش آموزشی ارائه بده.'
                    : page === 'assistant'
                      ? 'برای تحلیل و سامان‌دهی ایده‌ها گفت‌وگو کن.'
                      : 'بخش را با منابع و یادداشت‌های واقعی خودت شکل بده.'}
              </p>
            </div>
          </section>
          <section className="module-media-frame" aria-label="جایگاه تصویر بخش">
            {media['module_thumbnail_'+page] ? <img src={media['module_thumbnail_'+page]} alt={'تصویر '+mod.title} /> : <div className="media-empty compact"><span className="empty-glyph">✧</span><small>جایگاه تصویر این بخش</small></div>}
            <label className="media-upload">افزودن تصویر<input type="file" accept="image/*" onChange={e=>uploadArtwork('module_thumbnail_'+page,e.target.files?.[0])}/></label>
          </section>
          {page === 'smartclass' ? (
            <section className="panel study-panel"><div className="head"><div><h2>کلاس هوشمند</h2><p>استخراج محلی PDF و ساخت تمرین از متن</p></div></div><label className="study-upload"><span>انتخاب فایل PDF / TXT / MD</span><input type="file" accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown" onChange={e=>readStudyFile(e.target.files?.[0])}/></label><label className="field">متن درس<textarea rows={8} value={studyText} onChange={e=>setStudyText(e.target.value)} placeholder="یا متن درس را اینجا وارد کن…"/></label><label className="consent"><input type="checkbox" checked={studyConsent} onChange={e=>setStudyConsent(e.target.checked)}/><span>می‌پذیرم متن انتخاب‌شده برای تحلیل به سرویس AI ارسال شود. استخراج فایل تا این مرحله روی دستگاه انجام می‌شود.</span></label><button className="primary" disabled={studyBusy||!studyConsent||!studyText.trim()} onClick={analyzeStudy}>{studyBusy?'در حال پردازش…':'ساخت خلاصه و تمرین'}</button>{studyResult&&<article className="study-output"><h3>خلاصهٔ متن</h3><p>{studyResult.summary}</p><h4>مفاهیم کلیدی</h4><ul>{studyResult.concepts?.map((x,i)=><li key={i}>{x}</li>)}</ul><h4>پرسش‌های بازیابی</h4><ol>{studyResult.questions?.map((x,i)=><li key={i}>{x}</li>)}</ol><h4>فلش‌کارت‌ها</h4>{studyResult.flashcards?.map((x,i)=><div className="flashcard" key={i}><strong>{x.front}</strong><p>{x.back}</p></div>)}</article>}{(data.flashcards||[]).length>0&&<section className="review-panel"><div className="head"><div><h3>مرور فاصله‌دار</h3><p>{dueCards.length.toLocaleString('fa-IR')} کارت موعددار از {(data.flashcards||[]).length.toLocaleString('fa-IR')} کارت</p></div><label className="review-base">فاصلهٔ پایه (روز)<input type="number" min={1} max={30} value={reviewBaseDays} onChange={e=>setReviewBaseDays(Math.max(1,Math.min(30,Number(e.target.value)||1)))}/></label></div>{activeReview?<div className="review-card"><small>کارت {((reviewIndex%dueCards.length)+1).toLocaleString('fa-IR')} از {dueCards.length.toLocaleString('fa-IR')}</small><h3>{activeReview.front}</h3>{showReviewAnswer?<p>{activeReview.back}</p>:<button className="primary" onClick={()=>setShowReviewAnswer(true)}>نمایش پاسخ</button>}{showReviewAnswer&&<div className="review-ratings"><button onClick={()=>rateCard(activeReview.id,'again')}>فراموش کردم</button><button onClick={()=>rateCard(activeReview.id,'hard')}>سخت بود</button><button onClick={()=>rateCard(activeReview.id,'good')}>یادم بود</button><button onClick={()=>rateCard(activeReview.id,'easy')}>آسان بود</button></div>}</div>:<p className="empty-note">کارت موعددار نداری. {nextReview?`مرور بعدی: ${new Date(nextReview.dueAt).toLocaleDateString('fa-IR')}`:'کارت تازه‌ای ثبت نشده است.'}</p>}<p className="review-note">فاصله‌ها پیشنهاد ساده و قابل تنظیم‌اند؛ فاصلهٔ بهینهٔ جهانی ادعا نمی‌شود.</p></section>}</section>
          ) : page === 'knowledge' ? (
            <section className="panel"><div className="head"><div><h2>نقشهٔ دانش</h2><p>پیوندهای صریح میان مدخل‌های خودت</p></div><button className="primary" onClick={()=>setForm(v=>!v)}><Plus size={15}/> پیوند تازه</button></div>{form&&<form className="form" onSubmit={e=>{e.preventDefault();addRelation()}}><label>مفهوم مبدأ<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="نام مدخل اول" required/></label><label>مفهوم مقصد<input value={meta} onChange={e=>setMeta(e.target.value)} placeholder="نام مدخل دوم" required/></label><label>نوع رابطه<textarea rows={2} value={body} onChange={e=>setBody(e.target.value)} placeholder="مثلاً: بر این نظریه اثر گذاشت…"/></label><button className="primary" type="submit">ثبت پیوند</button></form>}<h3>مفاهیم</h3><div className="map-nodes">{data.entries.filter(e=>e.kind==='concept').map(e=><div className="map-node" key={e.id}>{e.title}</div>)}</div><h3>روابط ثبت‌شده</h3>{data.entries.filter(e=>e.kind==='relation').map(e=><div className="map-edge" key={e.id}><strong>{e.title}</strong><span>← {e.body} →</span><strong>{e.meta}</strong><button className="delete" onClick={()=>remove(e.id)} aria-label="حذف رابطه"><Trash2 size={13}/></button></div>)}{!data.entries.some(e=>e.kind==='relation')&&<p className="empty-note">هیچ رابطه‌ای حدس زده نمی‌شود؛ پیوندها را خودت ثبت کن.</p>}</section>
          ) : page === 'guide' ? (
            <section className="panel guide-list"><h2>راهنمای استفاده</h2>{extraModules.concat(modules).map(m=><article className="guide-item" key={m.id}><h3>{m.title}</h3><p>{m.desc} — محتوای شخصی را خودت وارد کن؛ دستیار فقط برای درخواست‌های ارسالی پاسخ می‌دهد.</p></article>)}<article className="guide-item"><h3>حدود قابلیت‌ها</h3><p>این نسخهٔ آغازین است؛ همگام‌سازی ابری، رمزگذاری اختصاصی، منابع کامل و بعضی چرخه‌های یادگیری هنوز در فازهای بعدی‌اند.</p></article></section>
          ) : page === 'archive' ? (
            <section className="panel"><div className="head"><div><h2>آرشیو و پشتیبان</h2><p>{(data.archived||[]).length.toLocaleString('fa-IR')} مورد آرشیوشده</p></div><button className="primary" onClick={backup}><Download size={15}/> پشتیبان</button></div><label className="primary upload">بازیابی JSON<Upload size={15}/><input type="file" accept=".json,application/json" onChange={e=>restore(e.target.files?.[0])}/></label>{(data.archived||[]).map(e=><div className="archive-item" key={e.id}><div><strong>{e.title}</strong><p>{labels[e.kind]||e.kind}</p></div><div className="archive-actions"><button onClick={()=>restoreArchived(e.id)}>بازگردانی</button><button onClick={()=>deleteArchived(e.id)}>حذف دائم</button></div></div>)}</section>
          ) : page === 'clinical' ? (
            <section className="panel">
              <div className="warning">
                <ShieldCheck size={17} /> پرونده‌ها فرضی و آموزشی‌اند؛ برای
                تشخیص یا درمان واقعی استفاده نشوند.
              </div>
              <div className="head">
                <div>
                  <h2>پروندهٔ تمرینی</h2>
                  <p>مصاحبه، استدلال و گزارش</p>
                </div>
                <button className="primary" onClick={newCase} disabled={busy}>
                  پروندهٔ تازه
                </button>
              </div>
              {busy && <p className="loading">در حال آماده‌سازی…</p>}
              {caseData && (
                <>
                  <article className="case">
                    <small>تمرین آموزشی</small>
                    <h2>{caseData.title}</h2>
                    <p>{caseData.vignette}</p>
                    {(caseData.clues || []).map((x, i) => (
                      <p key={i}>— {x}</p>
                    ))}
                    {(caseData.interviewQuestions || []).map((x, i) => (
                      <p key={i}>• {x}</p>
                    ))}
                  </article>
                  <label className="field">
                    گزارش تو
                    <textarea
                      value={report}
                      onChange={e => setReport(e.target.value)}
                      rows={6}
                      placeholder="فرضیه‌ها، شواهد، پرسش‌های بعدی و حدود اطمینان…"
                    />
                  </label>
                  <button
                    className="primary"
                    onClick={evaluate}
                    disabled={busy || !report.trim()}
                  >
                    ارسال برای ارزیابی
                  </button>
                </>
              )}
              {grade && (
                <article className="grade">
                  <div className="score">
                    {Number(grade.score || 0).toLocaleString('fa-IR')}
                    <small>از ۱۰۰</small>
                  </div>
                  <h2>{grade.verdict || 'بازخورد آموزشی'}</h2>
                  <p>{grade.feedback}</p>
                  {(grade.strengths || []).map((x, i) => (
                    <p key={'s' + i}>نقطهٔ قوت: {x}</p>
                  ))}
                  {(grade.gaps || []).map((x, i) => (
                    <p key={'g' + i}>برای تمرین: {x}</p>
                  ))}
                  <p>گام بعدی: {grade.nextStep}</p>
                </article>
              )}
            </section>
          ) : page === 'assistant' || page === 'forum' ? (
            <section className="panel">
              <div className="chat-head">
                <Bot size={24} />
                <div>
                  <h2>{mod.title}</h2>
                  <p>پاسخ‌ها را با منابع معتبر بررسی کن.</p>
                </div>
              </div>
              <div className="role-row"><label>{page==='forum'?'اندیشمند':'نقش دستیار'}</label><select value={page==='forum'?persona:assistantRole} onChange={e=>page==='forum'?setPersona(e.target.value):setAssistantRole(e.target.value)}>{page==='forum'?<><option value="jung">یونگ</option><option value="freud">فروید</option><option value="shams">شمس</option><option value="rumi">مولانا</option><option value="aristotle">ارسطو</option><option value="plato">افلاطون</option><option value="nietzsche">نیچه</option><option value="ibnsina">ابن‌سینا</option><option value="hafez">حافظ</option></>:<><option value="teacher">مدرس</option><option value="research">دستیار پژوهش</option><option value="document">تحلیل‌گر سند</option><option value="organizer">سازمان‌دهنده</option><option value="critical">همراه تفکر انتقادی</option></>}</select></div>
              <div className="chat-clear-row"><button className="chat-clear" onClick={clearCurrentChat}>پاک‌کردن زمینهٔ جاری</button><small>تاریخچه‌ها جدا و محلی ذخیره می‌شوند.</small></div>
              <div className="messages">
                {activeChat.length ? (
                  activeChat.map((m, i) => (
                    <article className={'bubble ' + m.role} key={i}>
                      <small>{m.role === 'user' ? 'تو' : 'دستیار'}</small>
                      <p>{m.text}</p>
                    </article>
                  ))
                ) : (
                  <div className="empty">                    <h2>گفت‌وگو را آغاز کن</h2>
                    <p>یک مفهوم، پرسش یا ایده را مطرح کن.</p>
                  </div>
                )}
                {busy && <p className="loading">دستیار در حال پاسخ‌گویی…</p>}
              </div>
              <form
                className="compose"
                onSubmit={e => {
                  e.preventDefault();
                  send();
                }}
              >
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  rows={2}
                  placeholder="پرسش یا ایده‌ات…"
                />
                <button className="send" disabled={busy || !message.trim()}>
                  <Send size={17} />
                </button>
              </form>
              <p className="note">
                شبیه‌سازی اندیشمندان بازسازی خلاقانه است، نه نقل‌قول قطعی.
              </p>
            </section>
          ) : (
            <section className="panel">
              <div className="head">
                <div>
                  <h2>{labels[kind[page]] || 'ثبت تازه'}</h2>
                  <p>
                    {records.length
                      ? records.length.toLocaleString('fa-IR') +
                        ' مورد در فضای تو'
                      : 'هنوز موردی ثبت نشده'}
                  </p>
                </div>
                <button className="primary" onClick={() => setForm(v => !v)}>
                  <Plus size={16} /> {page==='university'?'افزودن درس':'افزودن'}
                </button>
              </div>
              {page==='university'&&<div className="semester-filter"><label>نمایش نیمسال<select value={semesterFilter} onChange={e=>setSemesterFilter(e.target.value)}><option value="all">همهٔ نیمسال‌ها</option><option value="__none">بدون نیمسال</option>{semesterOptions.map(s=><option key={s} value={s}>{s}</option>)}</select></label><span>{allRecords.length.toLocaleString('fa-IR')} درس · {allRecords.filter(e=>data.completed.includes(e.title)).length.toLocaleString('fa-IR')} تکمیل‌شده</span></div>}
              {form && (
                <form
                  className="form"
                  onSubmit={e => {
                    e.preventDefault();
                    add();
                  }}
                >
                  <label>
                    {page==='university'?'عنوان درس':'عنوان'}
                    <input
                      required
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder={page==='university'?'مثلاً روان‌شناسی عمومی ۱':'عنوان روشن و کوتاه'}
                    />
                  </label>
                  {page === 'university' && <label>نیمسال / ترم<input value={meta} onChange={e=>setMeta(e.target.value)} placeholder="مثلاً: نیمسال ۱ · سال ۱۴۰۵"/></label>}
                  {page === 'library' && <><label>پیوند منبع / DOI<input value={sourceUrl} onChange={e=>setSourceUrl(e.target.value)} placeholder="DOI یا https://…"/></label><label>وضعیت مطالعه<select value={sourceStatus} onChange={e=>setSourceStatus(e.target.value)}><option>برای بررسی</option><option>در حال مطالعه</option><option>بررسی‌شده</option></select></label></>}
                  {page === 'library' && (
                    <label>
                      نویسنده / شناسه
                      <input
                        value={meta}
                        onChange={e => setMeta(e.target.value)}
                        placeholder="نویسنده، سال یا DOI"
                      />
                    </label>
                  )}
                  {page === 'skills' && (
                    <label>
                      معنا یا کاربرد
                      <input
                        value={meta}
                        onChange={e => setMeta(e.target.value)}
                        placeholder="معنا / کاربرد"
                      />
                    </label>
                  )}
                  <label>
                    {page==='university'?'شرح درس، اهداف و منابع':'یادداشت و جزئیات'}
                    <textarea
                      rows={4}
                      value={body}
                      onChange={e => setBody(e.target.value)}
                      placeholder="آنچه باید به خاطر بماند…"
                    />
                  </label>
                  <div className="actions">
                    <button
                      type="button"
                      className="ghost"
                      onClick={() => setForm(false)}
                    >
                      انصراف
                    </button>
                    <button className="primary" type="submit">
                      <Save size={15} /> ثبت
                    </button>
                  </div>
                </form>
              )}
              {records.length ? (
                records.map(e => (
                  <Entry
                    key={e.id}
                    e={e}
                    remove={remove}
                    onArchive={archiveEntry}
                    copyCitation={copyCitation}
                    task={page === 'roadmap'||page==='university'}
                    completed={data.completed.includes(e.title)}
                    toggle={() =>
                      setData(d => ({
                        ...d,
                        completed: d.completed.includes(e.title)
                          ? d.completed.filter(x => x !== e.title)
                          : [...d.completed, e.title],
                      }))
                    }
                  />
                ))
              ) : (
                <div className="empty">
                  <BookOpen size={27} />
                  <h2>این بخش هنوز با یادداشت‌های تو شکل نگرفته</h2>
                  <p>یک مورد واقعی اضافه کن تا به فضای کاری تو تبدیل شود.</p>
                  <button className="primary" onClick={() => setForm(true)}>
                    <Plus size={15} /> نخستین مورد
                  </button>
                </div>
              )}
            </section>
          )}
        </main>
      )}
      {page === 'search' && (
        <main className="page">
          <h1 className="page-title">جست‌وجوی دانش</h1>
          <div className="search">
            <Search size={18} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="واژه یا عنوان…"
            />
          </div>
          {results.map(e => (
            <Entry key={e.id} e={e} remove={remove} onArchive={archiveEntry} copyCitation={copyCitation} />
          ))}
        </main>
      )}
      {page === 'progress' && (
        <main className="page">
          <h1 className="page-title">نقشهٔ پیشرفت</h1>
          <p className="intro">
            این گزارش فقط از فعالیت‌های ثبت‌شدهٔ خودت ساخته می‌شود.
          </p>
          <div className="stats">
            {[
              [
                'یادداشت',
                data.entries.filter(e => e.kind === 'journal').length,
              ],
              ['منبع', data.entries.filter(e => e.kind === 'source').length],
              ['مدخل', data.entries.filter(e => e.kind === 'concept').length],
              ['گام کامل', data.completed.length],
            ].map(x => (
              <div className="stat" key={x[0]}>
                <small>{x[0]}</small>
                <strong>{Number(x[1]).toLocaleString('fa-IR')}</strong>
              </div>
            ))}
          </div>
          {data.entries.slice(0, 8).map(e => (
            <Entry key={e.id} e={e} remove={remove} onArchive={archiveEntry} copyCitation={copyCitation} />
          ))}
        </main>
      )}
      {page === 'appearance' && (
        <main className="page">
          <h1 className="page-title">ظاهر و شخصی‌سازی</h1>
          <p className="intro">تغییرها روی همین رابط اعمال و در مرورگر ذخیره می‌شوند.</p>
          <section className="panel appearance-panel">
            <div className="setting"><div><strong>رنگ تأکیدی</strong><p>رنگ رابط؛ نه ابزار تشخیص</p></div><select value={appearance.accent} onChange={e=>setAppearance(a=>({...a,accent:e.target.value}))}><option value="#A87543">برنز عتیق</option><option value="#8C6650">قهوه‌ای</option><option value="#657F9B">آبی</option><option value="#8A739B">بنفش</option><option value="#648477">سبز</option><option value="#A45F5A">قرمز</option><option value="#B7A06A">زرد مات</option><option value="#B47C56">نارنجی</option><option value="#A77E91">صورتی</option><option value="#9296A0">خاکستری</option><option value="#D2C8B8">استخوانی</option><option value="#5E9293">فیروزه‌ای</option></select></div>
            <div className="setting"><div><strong>اندازهٔ متن</strong><p>مقیاس تایپوگرافی</p></div><input aria-label="اندازه متن" type="range" min="90" max="120" step="5" value={appearance.fontScale} onChange={e=>setAppearance(a=>({...a,fontScale:Number(e.target.value)}))}/><span>{appearance.fontScale}٪</span></div>
            <div className="setting"><div><strong>تراکم رابط</strong><p>فاصلهٔ اجزا و کارت‌ها</p></div><select value={appearance.density} onChange={e=>setAppearance(a=>({...a,density:e.target.value as Appearance['density']}))}><option value="comfortable">آرام و گسترده</option><option value="compact">فشرده</option></select></div>
            <div className="setting"><div><strong>حرکت رابط</strong><p>کاهش حرکت و انیمیشن</p></div><select value={appearance.motion} onChange={e=>setAppearance(a=>({...a,motion:e.target.value as Appearance['motion']}))}><option value="reduced">کم و آرام</option><option value="full">حرکت کامل</option></select></div>
            <div className="setting"><div><strong>قاب‌بندی</strong><p>شدت جزئیات معماری</p></div><select value={appearance.frame} onChange={e=>setAppearance(a=>({...a,frame:e.target.value as Appearance['frame']}))}><option value="ornate">قاب حکاکی‌شده</option><option value="quiet">قاب ظریف</option></select></div>
            <div className="actions"><button className="ghost" onClick={()=>setAppearance(defaultAppearance)}>بازنشانی</button><button className="primary" onClick={()=>{localStorage.setItem('hezrat-appearance-v1',JSON.stringify(appearance));setNotice('تنظیمات ظاهر ذخیره شد.')}}>ذخیرهٔ تنظیمات</button></div>
          </section>
        </main>
      )}
      {page === 'profile' && (
        <main className="page">
          <h1 className="page-title">هویت پژوهشگر</h1>
          <section className="panel profile-panel"><div className="profile-medallion"><UserRound size={34}/></div><h2>محمد مهدی همدم</h2><p>سازندهٔ «حیرتِ روح در ساحتِ ازل»</p><div className="stats">{[['ثبت‌ها',data.entries.length],['منابع',data.entries.filter(e=>e.kind==='source').length],['یادداشت‌ها',data.entries.filter(e=>e.kind==='journal').length],['گام‌های تکمیل‌شده',data.completed.length]].map(([label,value])=><div className="stat" key={label}><small>{label}</small><strong>{Number(value).toLocaleString('fa-IR')}</strong></div>)}</div><p className="note">این نمایه از اطلاعات ثبت‌شدهٔ واقعی ساخته می‌شود؛ آمار بیرونی یا ساختگی ندارد.</p><button className="primary" onClick={()=>go('settings')}>حریم خصوصی و داده‌ها</button></section>
        </main>
      )}
      {page === 'settings' && (
        <main className="page">
          <h1 className="page-title">تنظیمات و نگهداری</h1>
          <button className="more-card settings-shortcut" onClick={()=>go('appearance')}><Settings size={22}/><span><strong>ظاهر و شخصی‌سازی</strong><small>کنترل رنگ، متن، تراکم و حرکت رابط</small></span></button>
          <section className="panel">
            <div className="setting">
              <div>
                <strong>پشتیبان‌گیری</strong>
                <p>خروجی JSON از فضای شخصی</p>
              </div>
              <button className="primary" onClick={backup}>
                <Download size={15} /> دریافت
              </button>
            </div>
            <div className="setting">
              <div>
                <strong>بازیابی پشتیبان</strong>
                <p>فایل JSON قبلی را وارد کن</p>
              </div>
              <label className="primary upload">
                انتخاب فایل
                <Upload size={15} />
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={e => restore(e.target.files?.[0])}
                />
              </label>
            </div>
            <p className="note">
              <ShieldCheck size={16} /> داده‌ها روی همین مرورگر ذخیره می‌شوند؛
              برای انتقال، پشتیبان بگیر.
            </p>
          </section>
        </main>
      )}
      <nav className="bottom">
        <button onClick={() => go('library')} aria-label="کتابخانه">
          <BookOpen size={22} />
        </button>
        <button onClick={() => go('search')} aria-label="جست‌وجو">
          <Search size={23} />
        </button>
        <button className="psi" onClick={() => go('home')} aria-label="خانه">
          Ψ
        </button>
        <button onClick={() => go('progress')} aria-label="پیشرفت">
          <ChartNoAxesColumn size={23} />
        </button>
        <button onClick={() => go('roadmap')} aria-label="نقشه راه">
          <Compass size={22} />
        </button>
      </nav>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
function Entry({
  e,
  remove,
  onArchive,
  copyCitation,
  task,
  completed,
  toggle,
}: {
  e: WorkspaceEntry;
  remove: (id: string) => void;
  onArchive?: (id:string)=>void;
  copyCitation?: (id:string)=>void;
  task?: boolean;
  completed?: boolean;
  toggle?: () => void;
}) {
  return (
    <article className={'entry ' + (completed ? 'complete' : '')}>
      <div className="entry-main">
        {task && (
          <button className="check" onClick={toggle}>
            {completed ? '✓' : ''}
          </button>
        )}
        <div>
          <small>{labels[e.kind] || 'ثبت'}</small>
          <h3>{e.title}</h3>
          {e.body && <p>{e.body}</p>}
          {e.meta && <span>{e.meta}</span>}
          {e.url&&<a className="source-link" href={e.url} target="_blank" rel="noreferrer">بازکردن منبع ↗</a>}
          {e.status&&<small className="source-status">وضعیت: {e.status}</small>}
        </div>
      </div>
      {onArchive && <button className="archive-action" onClick={()=>onArchive(e.id)} aria-label="انتقال به آرشیو"><Archive size={15}/></button>}
      {e.kind==='source'&&copyCitation&&<button className="copy-citation" onClick={()=>copyCitation(e.id)}>کپی ارجاع</button>}
      <button className="delete" onClick={() => remove(e.id)} aria-label="حذف">
        <Trash2 size={15} />
      </button>
    </article>
  );
}
