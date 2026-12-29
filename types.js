// What kind of PM are you? Seven situations, no timer and no wrong answers.
// Every answer pulls on the five skills: c communication, a accountability, r responsiveness, o ownership, d delivery.
// The type comes from the skill that stands out most, high or low. The names are shared with the game's own results (PERSONAS).
const TEST = [
 {w:'omar',q:'Monday, 9 am. 23 unread messages. What do you do first?',o:[
  ['Answer all 23, then start my day',{r:2,d:-2}],
  ['An hour of project work, then open them',{d:2,r:-2}],
  ['Pass most of them on, each with a clear note',{c:1,o:-2}],
  ["Pick up the one nobody has answered since Friday",{o:2,d:-1}]]},
 {w:'theo',q:'"Quick one! What date can I give the client?" You have no idea.',o:[
  ['Give him one. We usually find a way',{a:-2,r:1}],
  ['Tell him when I will know, and write it down',{a:2,r:-1}],
  ['Explain everything it depends on',{c:-2,d:1}],
  ['Bring Kenji in. It is his estimate',{o:-2,a:1}]]},
 {w:'mira',q:'The CEO has an idea. She loves it. You do not.',o:[
  ['Say so, kindly, in one sentence',{c:2,a:1}],
  ['Say "great, let me look into it"',{a:-2,c:-1}],
  ['Send her the pros and cons. All eleven',{c:-2,d:1}],
  ['Build a tiny version and find out',{d:2,r:-1}]]},
 {w:'ada',q:'Something broke last night. Nobody knows whose it is.',o:[
  ['Mine now. I will find out',{o:2,d:-1}],
  ['Ask in the big channel who owns it',{o:-2,r:1}],
  ['Fix it first, ask questions later',{r:2,d:-2}],
  ['Write down what happened, then find an owner',{c:1,a:1,r:-1}]]},
 {w:'ines',q:'The meeting ends. Nobody said who does what.',o:[
  ['I send three lines: who, what and when',{c:2,o:-1}],
  ['I quietly do most of it myself',{o:2,a:-1}],
  ['Somebody will have written it down',{o:-2,d:1}],
  ['I book another meeting to go through it properly',{c:-2,a:1}]]},
 {w:'kenji',q:'You promised it for Thursday. It is Wednesday, and it will not be ready.',o:[
  ['Tell everyone now, with a new date',{a:2,d:-1}],
  ['Go quiet, work late, and surprise them',{r:-2,o:1}],
  ['Send the half that works on Thursday',{d:2,a:-1}],
  ['Say it is very nearly there',{a:-2,r:1}]]},
 {w:'omar',q:'Friday, 4 pm. You have one free hour.',o:[
  ['Clear my inbox. All of it',{r:2,d:-1}],
  ["Finish the plan for next week",{d:2,o:-1}],
  ['Check on something I handed over',{o:1,a:2}],
  ['Close the laptop and think',{r:-2,c:1}]]}
];
// t the type in one line, g what people love, w what to watch, p why they need their opposite
const TYPES = {
 all:{t:'You answer, decide, finish, and tell everyone. It is slightly annoying.',g:'People relax when you join the thread.',w:'They may stop deciding things without you.',m:'r0',p:'who can teach you to log off'},
 c0:{t:'You see every side of it, and you mention them all.',g:'You notice what others miss, and nobody feels ignored.',w:'People read it twice and still ask what you decided.',m:'c1',p:'who says it in one sentence'},
 c1:{t:'One sentence, no padding, and everyone knows where they stand.',g:'Nobody has to guess what you mean.',w:'Sometimes the truth needs a hello first.',m:'c0',p:'who can soften a hard sentence'},
 a0:{t:'You say yes, because people need things and you like to help.',g:'Everyone loves bringing you ideas.',w:'Your week has three Fridays in it.',m:'a1',p:'who checks before saying yes'},
 a1:{t:'You promise less than people want, and you deliver all of it.',g:'If you said Tuesday, people book Tuesday.',w:'You say no to some good risks.',m:'a0',p:'who says yes now and then'},
 r0:{t:'You go quiet, think it through, and come back with the right answer.',g:'Your answers are worth waiting for.',w:'Nobody knows they are waiting for something good.',m:'r1',p:'who says "seen it" while you think'},
 r1:{t:'You answer before they have finished typing.',g:'Nobody is ever stuck because of you.',w:'Your fastest answer is not always your best.',m:'r0',p:'who sleeps on it before replying'},
 o0:{t:'You know exactly who should deal with this. It is rarely you.',g:'Things reach the right person fast.',w:'Some problems travel a long way and never arrive.',m:'o1',p:'who picks up what nobody else will'},
 o1:{t:'When nobody has it, you do.',g:'Nothing gets lost while you are around.',w:'You are holding nine things that belong to other people.',m:'o0',p:'who can hand things over without blinking'},
 d0:{t:'You are at your best when something is on fire. Something usually is.',g:'You stay calm while everyone else types in capitals.',w:'The project waits for the smoke to clear. It never quite does.',m:'d1',p:'who does the quiet work before it burns'},
 d1:{t:'You protect the work, and the work gets done.',g:'Your projects land, because you do the quiet parts well.',w:'People think you are ignoring them. You are. You are building.',m:'d0',p:'who answers the door while you build'}
};
// answers -> a type and five scores. z says how far each skill sits from what random answers would give
function typeOf(ans) {
  const z = {}; for (const k of ['c','a','r','o','d']) { let s = 0, v = 0; TEST.forEach((q, i) => { const x = q.o.map(o => o[1][k] || 0), m = x.reduce((a, b) => a + b, 0)/x.length; s += x[ans[i]] - m; v += x.reduce((a, b) => a + (b - m)**2, 0)/x.length; }); z[k] = s/Math.sqrt(v); }
  const K = Object.keys(z), lo = K.reduce((a, b) => z[b] < z[a] ? b : a), hi = K.reduce((a, b) => z[b] > z[a] ? b : a);
  const type = z[lo] > -.62 && z[hi] < 1.25 ? 'all' : -z[lo] > z[hi]*1.02 ? lo + '0' : hi + '1';
  return {type, s:Object.fromEntries(K.map(k => [k, Math.max(12, Math.min(98, Math.round(60 + 19*z[k])))]))};
}
// Pickle dressed as each type. b is drawn behind the body, f in front, x hides the usual antenna, body or face
const DRESS = {
 all:{x:'top',f:'<path d="M50 40l-6-36 20 16 16-24 16 24 20-16-6 36z" fill="#ffc629"/><path d="M50 40h60v8H50z" fill="#e0a100"/><circle cx="80" cy="26" r="5" fill="#ff4a32"/><path d="M134 40h34v18c0 14-8 20-17 20s-17-6-17-20z" fill="#fff"/><path d="M134 44h-8c0 14 4 20 12 20M168 44h8c0 14-4 20-12 20" stroke="#fff" stroke-width="5" fill="none"/><path d="M148 76h6v12h-6z" fill="#d5dcf7"/><path d="M138 86h26v8h-26z" fill="#ff4a32"/><path d="M144 52l5 6 9-10" stroke="#2340e6" stroke-width="5" fill="none"/>'},
 c0:{b:'<g fill="#d5dcf7"><circle cx="6" cy="60" r="22"/><circle cx="34" cy="38" r="26"/><circle cx="126" cy="34" r="28"/><circle cx="158" cy="62" r="20"/></g>',f:'<g fill="#fff"><circle cx="-4" cy="150" r="26"/><circle cx="28" cy="138" r="26"/><circle cx="62" cy="152" r="28"/><circle cx="98" cy="138" r="27"/><circle cx="134" cy="150" r="28"/><circle cx="164" cy="158" r="22"/><path d="M-20 150h200v44H-20z"/></g><g fill="none" stroke="#d5dcf7" stroke-width="5" stroke-linecap="round"><path d="M20 168c8-10 20-8 26 0M104 166c8-10 20-8 26 0M62 182c6-8 16-6 20 0"/></g>'},
 c1:{f:'<path d="M128 78l52-34v76l-52-24z" fill="#fff"/><path d="M168 52l12-8v76l-12-6z" fill="#ff4a32"/><path d="M116 76h14v22h-14z" fill="#ff4a32"/><path d="M130 96l10 24h12l-8-20z" fill="#d5dcf7"/><circle cx="142" cy="98" r="9" fill="#fff"/>'},
 a0:{f:'<g transform="rotate(-7 80 146)"><path d="M8 116h144v62H8z" fill="#fff"/><path d="M8 116h144v13H8z" fill="#52b04e"/><path d="M20 142h58M20 153h40" stroke="#b9c3f3" stroke-width="5" stroke-linecap="round"/><path d="M92 138h48v14H92z" fill="#e9edff"/><path d="M96 168c6-12 10 6 15-3s6 8 12 0 6 5 14-2" stroke="#2340e6" stroke-width="4" fill="none" stroke-linecap="round"/></g><circle cx="10" cy="142" r="10" fill="#fff" stroke="#35883a" stroke-width="3"/><circle cx="150" cy="128" r="10" fill="#fff" stroke="#35883a" stroke-width="3"/>'},
 a1:{f:'<path d="M42 56c12-7 64-7 76 0v11c-12-6-64-6-76 0z" fill="#ff4a32"/><g fill="#fff" stroke="#0d1546" stroke-width="3" stroke-linejoin="round"><path d="M-14 74V52c0-8 9-8 9 0V40c0-8 10-8 10 0v-5c0-8 10-8 10 0v7c0-7 9-7 9 0v26c10-8 16 2 8 9L16 98h-20z"/><path d="M174 74V52c0-8-9-8-9 0V40c0-8-10-8-10 0v-5c0-8-10-8-10 0v7c0-7-9-7-9 0v26c-10-8-16 2-8 9l16 21h20z"/></g><path d="M-6 94h24v12H-6zM142 94h24v12h-24z" fill="#2340e6"/>'},
 r0:{x:'all',f:'<path d="M80 10c42 0 62 36 62 84 0 34 8 62 14 86-14 8-22-6-34-2s-14 14-26 8-14-10-26-2-18 6-26-2-18 4-30-4c10-26 8-52 8-84C22 46 38 10 80 10z" fill="#fff"/><path d="M102 14c26 10 40 42 40 80 0 34 8 62 14 86-14 8-22-6-34-2 0-60 8-116-20-164z" fill="#d5dcf7"/><ellipse cx="60" cy="80" rx="13" ry="17" fill="#0d1546"/><ellipse cx="104" cy="80" rx="13" ry="17" fill="#0d1546"/><rect x="55" y="74" width="10" height="14" rx="4" fill="#ffc629"/><rect x="99" y="74" width="10" height="14" rx="4" fill="#ffc629"/><ellipse cx="82" cy="112" rx="8" ry="6" fill="#0d1546"/>'},
 r1:{x:'top',f:'<path d="M2 52c18 10 34 8 44 2 4-26 10-42 20-42 6 0 8 6 14 6s8-6 14-6c10 0 16 16 20 42 10 6 26 8 44-2-8 20-40 26-78 26S10 72 2 52z" fill="#a35a2a"/><path d="M46 46h68l2 10c-20 8-52 8-72 0z" fill="#ff4a32"/><path d="M132 62h52v36h-30l-14 12 2-12h-10z" fill="#fff"/><path d="M162 66l-14 17h9l-3 12 15-18h-9z" fill="#2340e6"/>'},
 o0:{f:'<path d="M122 66c4-16 24-26 40-20s24 24 14 40-28 18-42 10-16-16-12-30z" fill="#c98b4a"/><path d="M160 46c16 6 26 24 16 40-7 11-17 15-27 15 16-14 22-34 11-55z" fill="#a86d32"/><g fill="#8a5524"><circle cx="138" cy="66" r="3"/><circle cx="148" cy="82" r="3"/><circle cx="134" cy="84" r="2.500"/></g><path d="M136 36c-8-10 8-14 0-26M152 32c-8-10 8-14 0-26M168 36c-8-10 8-14 0-26" stroke="#ff4a32" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-4 70c0-12 26-12 26 0v18c0 12-26 12-26 0z" fill="#ff4a32"/><path d="M18 74c10-6 14 6 4 10z" fill="#ff4a32"/><path d="M-2 90h22v9H-2z" fill="#fff"/><path d="M130 100c6-6 26-4 26 6v8c0 8-26 8-28 0z" fill="#ff4a32"/>'},
 o1:{f:'<path d="M72 122h16l-4 12 9 30-13 14-13-14 9-30z" fill="#ff4a32"/><path d="M84 134l9 30-13 14v-44z" fill="#c22a16"/><path d="M56 104c6-8 18-8 24-3 6-5 18-5 24 3-8 6-18 6-24 1-6 5-16 5-24-1z" fill="#fff"/><path d="M130 62h30v32c0 8-30 8-30 0z" fill="#fff"/><path d="M160 68c14-2 14 18 0 18" stroke="#fff" stroke-width="6" fill="none"/><path d="M130 62h30v7h-30z" fill="#7b4a30"/><path d="M138 54c-6-8 6-10 0-18M152 54c-6-8 6-10 0-18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>'},
 d0:{x:'top',b:'<g fill="#ff4a32"><path d="M-10 190c-22-24-4-44 4-62 6 10 10 12 12 22 6-8 8-16 6-26 18 16 24 46 6 66zM170 190c22-24 6-44-2-62-6 10-10 12-12 22-6-8-8-16-6-26-18 16-26 46-8 66z"/></g><g fill="#ffc629"><path d="M-2 190c-12-14-2-24 4-36 8 12 16 24 6 36zM162 190c12-14 4-24-2-36-8 12-18 24-8 36z"/></g>',f:'<path d="M36 58C34 20 56 6 80 6s46 14 44 52z" fill="#ff4a32"/><path d="M96 9c18 6 30 22 28 49H98c4-18 4-34-2-49z" fill="#c22a16"/><path d="M24 54h112c10 0 10 13 0 13H24c-10 0-10-13 0-13z" fill="#c22a16"/><path d="M66 20h28v20c0 9-14 14-14 14s-14-5-14-14z" fill="#ffc629"/><path d="M74 31l5 6 8-10" stroke="#0d1546" stroke-width="4" fill="none"/><path d="M144 58h18v44h-18z" fill="#ff4a32"/><path d="M146 48h14v10h-14z" fill="#0d1546"/><path d="M146 52c-10 0-14 6-16 14" stroke="#0d1546" stroke-width="5" fill="none"/><path d="M144 72h18v12h-18z" fill="#fff"/>'},
 d1:{x:'top',f:'<path d="M38 58C36 24 56 10 80 10s44 14 42 48z" fill="#ffc629"/><path d="M96 13c18 6 28 20 26 45H100c4-16 2-32-4-45z" fill="#e0a100"/><path d="M72 8h16v44H72z" fill="#fff"/><path d="M26 54h108c10 0 10 12 0 12H26c-10 0-10-12 0-12z" fill="#e0a100"/><path d="M144 40h9v66h-9z" fill="#7b4a30"/><path d="M126 26h44c4 8 4 14 0 20h-44z" fill="#d5dcf7"/><path d="M126 26h10v20h-10z" fill="#0d1546"/><circle cx="148" cy="82" r="9" fill="#fff"/>'}
};
