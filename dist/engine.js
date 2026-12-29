export const types=['trivia','puzzle','riddle'], levels=['easy','medium','hard'];
export const normalize=s=>typeof s==='string'?s.trim().toLowerCase().replace(/[\s\p{P}]+/gu,' ').trim():'';
export const checks=[
 ['shape','Schema','Required keys and supported values'],
 ['question','Question','Clear length bounds (8–240 chars)'],
 ['options','Choices','Exactly four nonempty distinct choices'],
 ['answer','Answer index','Integer in range 0–3'],
 ['explanation','Explanation','12–400 characters'],
 ['unique','Novelty','No exact normalized question duplicates']
];
export function validate(g,seen=new Set()){
 g=g&&typeof g==='object'?g:{};
 const opts=Array.isArray(g.options)?g.options:[];
 const result={
 shape:types.includes(g.type)&&levels.includes(g.difficulty)&&typeof g.topic==='string'&&g.topic.trim().length>0&&g.topic.length<=100,
 question:typeof g.question==='string'&&g.question.trim().length>=8&&g.question.length<=240,
 options:opts.length===4&&opts.every(x=>typeof x==='string'&&x.trim().length>0&&x.length<=100)&&new Set(opts.map(normalize)).size===4&&opts.every(x=>normalize(x).trim()),
 answer:Number.isInteger(g.answerIndex)&&g.answerIndex>=0&&g.answerIndex<4,
 explanation:typeof g.explanation==='string'&&g.explanation.trim().length>=12&&g.explanation.length<=400,
 unique:!!normalize(g.question)&&!seen.has(normalize(g.question))
 };
 return {checks:Object.fromEntries(Object.entries(result).map(([k,v])=>[k,Boolean(v)])),pass:Object.values(result).every(Boolean),score:Object.values(result).filter(Boolean).length};
}
export const schema={type:'OBJECT',properties:{type:{type:'STRING',enum:types},difficulty:{type:'STRING',enum:levels},topic:{type:'STRING'},question:{type:'STRING'},options:{type:'ARRAY',items:{type:'STRING'},minItems:4,maxItems:4},answerIndex:{type:'INTEGER'},explanation:{type:'STRING'}},required:['type','difficulty','topic','question','options','answerIndex','explanation']};
export function prompt({topic,type,difficulty,feedback=''},mode){
 const base='Create one '+difficulty+' '+type+' game about '+JSON.stringify(topic)+'. Return a JSON object with type, difficulty, topic, question, options (four strings), answerIndex (zero-based), and explanation.';
 if(mode==='baseline')return base;
 return base+' Follow the requested type and difficulty exactly. Make a self-contained question with exactly one unambiguous, independently verifiable answer. Avoid changing facts, subjective claims and trick wording. Use four distinct plausible options of similar length. For a puzzle, make the rule explicit enough to determine the unique solution. Check that the answerIndex points to the correct option and that the explanation proves it without revealing the answer in the question. Question 8–240 chars; choices 1–100; explanation 12–400. Return only the structured object. '+(feedback?'Local preference signal (not ground truth): '+feedback:'');
}
export const games=[
 ['trivia','easy','Space','Which planet has the shortest day in our solar system?',['Earth','Mars','Jupiter','Venus'],2,'Jupiter completes a rotation in roughly ten hours, faster than any other planet.'],
 ['puzzle','medium','Patterns','Each term doubles and then adds 1. What comes next: 2, 5, 11, 23, ?',['35','45','46','47'],3,'23 × 2 + 1 = 47, following the explicit rule.'],
 ['riddle','easy','Everyday objects','I have keys but no locks, and space but no room. What am I?',['A keyboard','A safe','A door','A notebook'],0,'A keyboard has keys and a space bar, but neither needs a lock or a room.'],
 ['trivia','medium','Science','Which element has the chemical symbol Fe?',['Fluorine','Iron','Francium','Fermium'],1,'Fe comes from ferrum, the Latin word for iron.'],
 ['puzzle','medium','Logic','A box holds 3 red and 2 blue balls. How many must you draw blind to guarantee one red?',['1','2','3','4'],2,'The worst case is drawing both blue balls first; the third draw must be red.'],
 ['riddle','medium','Words','What gets wetter the more it dries something else?',['A sponge cake','A candle','A towel','A mirror'],2,'A towel absorbs water as it dries another object.'],
 ['trivia','easy','Geography','Which ocean is the largest by surface area?',['Indian','Arctic','Atlantic','Pacific'],3,'The Pacific Ocean covers the greatest surface area of any ocean.'],
 ['puzzle','easy','Numbers','Using the rule subtract 4 each step, complete 31, 27, 23, ?',['19','20','21','22'],0,'Subtracting four from 23 gives 19.'],
 ['trivia','medium','Technology','What does the acronym CPU stand for?',['Central Processing Unit','Core Program Utility','Computer Power Unit','Central Peripheral Unit'],0,'CPU stands for Central Processing Unit, the processor that executes instructions.'],
 ['riddle','easy','Nature','I follow you in bright sunlight but disappear in darkness. What am I?',['An echo','A shadow','A reflection','A footprint'],1,'A shadow is formed when your body blocks light, and cannot form without a light source.'],
 ['puzzle','hard','Mathematics','A clock shows 3:00. What is the smaller angle between its hour and minute hands?',['30°','60°','90°','120°'],2,'Each hour mark is 30 degrees apart; three marks separate the hands, giving 90 degrees.'],
 ['trivia','easy','Biology','Which organ pumps blood around the human body?',['Lungs','Liver','Heart','Kidney'],2,'The heart contracts to circulate blood through the body.']
].map(([type,difficulty,topic,question,options,answerIndex,explanation],i)=>({id:'seed-'+(i+1),type,difficulty,topic,question,options,answerIndex,explanation,source:'Authored fixture'}));
export const pairs=games.slice(0,8).map((g,i)=>{
 const improved={...g};const baseline={...g,options:[...g.options]};
 if(i===0)baseline.options[1]=baseline.options[0];
 if(i===1)baseline.answerIndex=5;
 if(i===2)baseline.explanation='yes';
 if(i===4)baseline.type='other';
 if(i===6)baseline.options=baseline.options.slice(0,3);
 return {topic:g.topic,type:g.type,difficulty:g.difficulty,baseline,improved};
});
export function summarize(rows,mode){const selected=rows.filter(r=>r.mode===mode),valid=selected.filter(r=>r.validation),passed=valid.filter(r=>r.validation.pass).length;return {attempted:selected.length,received:valid.length,passed,invalid:valid.length-passed,errors:selected.length-valid.length,rate:valid.length?passed/valid.length:null,avgLatency:selected.filter(r=>Number.isFinite(r.ms)).length?Math.round(selected.filter(r=>Number.isFinite(r.ms)).reduce((s,r)=>s+r.ms,0)/selected.filter(r=>Number.isFinite(r.ms)).length):null};}
export async function generate({key,model,topic,type,difficulty,mode,feedback=''}){
 const id=model.trim().replace(/^models\//,'');if(!/^[a-zA-Z0-9._-]+$/.test(id))throw Error('Invalid model ID.');
 const start=performance.now();const generationConfig={temperature:0.3,maxOutputTokens:2048};
 if(mode==='improved'){generationConfig.responseMimeType='application/json';generationConfig.responseSchema=schema;}
 const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(id)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt({topic,type,difficulty,feedback},mode)}]}],generationConfig}),signal:AbortSignal.timeout(45000)});
 const data=await response.json();if(!response.ok)throw Error('Gemini HTTP '+response.status+' · '+(response.status===429?'Quota or rate limit reached.':response.status===403||response.status===401?'Check API permissions and key.':'Check model and request settings.'));
 const raw=data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')||'';
 const ms=Math.round(performance.now()-start);
 let game;try{game=JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''))}catch{game=null}
 return {game,raw,ms,usage:data.usageMetadata||null,finishReason:data.candidates?.[0]?.finishReason||null};
}
export function preferred(events){const by=Object.create(null),latest=new Map();for(const e of events)if(['like','dislike'].includes(e.event))latest.set(e.gameId??e.topic,e);for(const e of [...events.filter(e=>!['like','dislike'].includes(e.event)),...latest.values()]){if(!e.topic)continue;by[e.topic]=(by[e.topic]||0)+(e.event==='like'?3:e.event==='dislike'?-3:e.event==='skip'?-1:e.event==='answer'?1:0)}return Object.entries(by).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0])}
