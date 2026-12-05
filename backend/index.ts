import { router, json, error, ai } from '@appdeploy/sdk';
function parseJson(text: string) {
  try {
    return JSON.parse(text.trim());
  } catch {
    return null;
  }
}
const caseSchema = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    vignette: { type: 'string' },
    clues: { type: 'array', items: { type: 'string' } },
    interviewQuestions: { type: 'array', items: { type: 'string' } },
    difficulty: { type: 'string' },
  },
  required: ['title', 'vignette', 'clues', 'interviewQuestions', 'difficulty'],
};
const studySchema={type:'object',properties:{summary:{type:'string'},concepts:{type:'array',items:{type:'string'}},questions:{type:'array',items:{type:'string'}},flashcards:{type:'array',items:{type:'object',properties:{front:{type:'string'},back:{type:'string'}},required:['front','back']}}},required:['summary','concepts','questions','flashcards']};
const evalSchema = {
  type: 'object',
  properties: {
    score: { type: 'number' },
    verdict: { type: 'string' },
    strengths: { type: 'array', items: { type: 'string' } },
    gaps: { type: 'array', items: { type: 'string' } },
    feedback: { type: 'string' },
    nextStep: { type: 'string' },
  },
  required: ['score', 'verdict', 'strengths', 'gaps', 'feedback', 'nextStep'],
};
export const handler = router({
  'GET /api/_healthcheck': [
    async () => json({ status: 'ok', app: 'hezrat-soul' }),
  ],
  'POST /api/assistant': [
    async ({ body }) => {
      const input = body as {
          mode?: string;
          prompt?: string;
          history?: Array<{ role: string; text: string }>;
          caseData?: Record<string, unknown>;
          report?: string;
          sourceText?:string;
          assistantRole?:string;
          persona?:string;
        },
        mode = input?.mode || 'chat',
        prompt = String(input?.prompt || '').trim();
      if (!prompt || prompt.length > 12000)
        return error('متن درخواست نامعتبر است.', 400);
      if(mode==='study'){const source=String(input.sourceText||'').trim();if(!source)return error('متن منبع خالی است.',400);const r=await ai.extract({system:'Extract and teach only what the supplied source supports. Do not silently fill gaps or invent citations. Create a concise faithful summary, key concepts, active-recall questions, and flashcards. Keep the original framing and mark unsupported details.',prompt:'از متن زیر خلاصه، مفاهیم، پرسش‌های بازیابی و فلش‌کارت استخراج کن؛ پرسش‌ها باید فقط بر متن تکیه داشته باشند.',content:source.slice(0,18000),schema:studySchema,maxRetries:2,maxTokens:2200,temperature:.25,thinkingMode:'FAST'});const d=r.data;if(d&&typeof d==='object'&&'summary'in d)return json({study:d});return json({study:{summary:r.text||'خروجی ساختاریافته دریافت نشد.',concepts:[],questions:[],flashcards:[]}})}
      if (mode === 'clinical_case') {
        const r = await ai.extract({system:'Create fictional educational psychology cases only. Never diagnose real people or provide treatment instructions. Do not reveal a reference answer.',prompt:'یک پروندهٔ فرضی تازه به فارسی بساز؛ عنوان، روایت، ۳ تا ۵ نشانه، ۴ پرسش باز مصاحبه و سطح دشواری.',content:'Create one original fictional educational case with a coherent vignette and observable clues.',schema:caseSchema,maxRetries:2,maxTokens:1100,temperature:0.7,thinkingMode:'FAST'});
        const c=r.data;
        if(c&&typeof c==='object'&&'vignette' in c)return json({case:c});
        return json({case:{title:'پروندهٔ آموزشی',vignette:r.text,clues:[],interviewQuestions:[],difficulty:'مقدماتی'}});
      }
      if (mode === 'clinical_evaluate') {
        const r=await ai.extract({system:'Evaluate educational reasoning about a fictional case only. Do not diagnose real people or recommend treatment. Score evidence, differential thinking, open questions, uncertainty, ethics and next steps; be constructive.',prompt:'گزارش آموزشی را با rubric ارزیابی کن. پرونده و گزارش: '+JSON.stringify(input.caseData||{})+'\\n'+String(input.report||'').slice(0,9000)+'\\nامتیاز ۰ تا ۱۰۰؛ آستانه قبولی ۷۵.',content:JSON.stringify(input.caseData||{})+'\\n'+String(input.report||'').slice(0,9000),schema:evalSchema,maxRetries:2,maxTokens:1200,temperature:.25,thinkingMode:'FAST'});
        const e=r.data;
        if(!e||typeof e!=='object'||!('score' in e))return json({evaluation:{score:0,verdict:'بازبینی لازم است',strengths:[],gaps:[],feedback:r.text,nextStep:'گزارش را روشن‌تر کن.'}});
        const score=Math.max(0,Math.min(100,Number((e as {score:unknown}).score)||0));
        return json({evaluation:{...(e as Record<string,unknown>),score,verdict:score>=75?'قبول آموزشی':'نیازمند تمرین دوباره'}});
      }
      const history = Array.isArray(input.history)
        ? input.history
            .slice(-8)
            .map(m => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              content: String(m.text || '').slice(0, 2500),
            }))
        : [];
      const r = await ai.generate({
        system:
          'You are the Persian research and reflection assistant of حیرتِ روح در ساحتِ ازل. Reply in Persian unless asked otherwise. Be accurate and warm; distinguish evidence from interpretation. Historical thinker roleplay is creative reconstruction, not the real person. Mental-health support is educational, not diagnosis or treatment. Assistant role: '+String(input.assistantRole||'research')+'. Historical persona: '+String(input.persona||'none')+'. For persona mode, present a source-aware imaginative dialogue, never claim exact historical thoughts or unverified quotations.',
        messages: [...history, { role: 'user', content: prompt }],
        maxTokens: 1500,
        temperature: 0.5,
        thinkingMode: 'FAST',
      });
      return json({ text: r.text });
    },
  ],
});
