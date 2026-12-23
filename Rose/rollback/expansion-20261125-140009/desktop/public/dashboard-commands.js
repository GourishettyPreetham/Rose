export function dashboardCommand(input,active=false){const t=input.toLowerCase().replace(/^[\s]*(?:hey[, ]+)?rose[, ]*/,'').replace(/^(?:please|can you) /,'').replace(/[.!?]+$/,'').trim();
 if(/^(?:close|hide|dismiss) (?:the )?(?:dashboard|world dashboard|global dashboard)$/.test(t))return{type:'close'};
 if(/^(?:(?:open|show me) (?:the )?(?:world dashboard|global dashboard|global situation|world situation)|what(?:'s| is) happening around the world|visualize the situation)$/.test(t))return{type:'open'};
 if(/^(?:summarize (?:today's |the latest )?(?:global developments|global news)|(?:give me (?:a |the )?)?(?:world|global) briefing)$/.test(t))return{type:'brief'};
 if(!active)return null;
 const region=['India','Europe','Asia','Africa','Americas','Middle East','World'].find(r=>t.includes(r.toLowerCase()));
 if(region&&/^(?:focus on |show me (?:the latest )?news from |show )(?:india|europe|asia|africa|americas|middle east|world)$/.test(t))return{type:'focus',region};
 if(/^(?:show (?:me )?)?(?:earthquake updates|earthquakes)$/.test(t))return{type:'layer',layer:'earthquakes'};
 if(/^(?:show (?:me )?)?(?:weather|weather updates|natural disasters)$/.test(t))return{type:'layer',layer:'weather'};
 if(/^expand (?:the )?news(?: panel)?$/.test(t))return{type:'expand',panel:'news'};
 if(/^(?:explain (?:what(?:'s| is) happening in )?(?:this|the current) region|summarize (?:this|the) (?:region|dashboard)|brief me)$/.test(t))return{type:'brief'};return null;
}
export function validDashboardAction(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>['type','region','layer','panel'].includes(k))&&['open','close','focus','layer','expand','brief'].includes(a.type)&&(!a.region||['India','Europe','Asia','Africa','Americas','Middle East','World'].includes(a.region))&&(!a.layer||['news','earthquakes','weather'].includes(a.layer))&&(!a.panel||a.panel==='news');}
