export function dashboardCommand(input,active=false){const t=input.toLowerCase().replace(/^[\s]*(?:hey[, ]+)?rose[, ]*/,'').trim();
 if(/(?:close|hide|dismiss) (?:the )?(?:dashboard|world dashboard|global dashboard)/.test(t))return{type:'close'};
 if(/global situation|world dashboard|world situation|happening around the world|visualize the situation|global dashboard/.test(t))return{type:'open'};
 if(/summarize.*global|world briefing|global briefing/.test(t))return{type:'brief'};
 if(!active)return null;
 const region=['India','Europe','Asia','Africa','Americas','Middle East','World'].find(r=>t.includes(r.toLowerCase()));
 if(region&&/focus|news|show|region/.test(t))return{type:'focus',region};
 if(/earthquake/.test(t))return{type:'layer',layer:'earthquakes'};
 if(/weather|disaster/.test(t))return{type:'layer',layer:'weather'};
 if(/expand.*news/.test(t))return{type:'expand',panel:'news'};
 if(/explain|summarize|brief/.test(t))return{type:'brief'};return null;
}
export function validDashboardAction(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).every(k=>['type','region','layer','panel'].includes(k))&&['open','close','focus','layer','expand','brief'].includes(a.type)&&(!a.region||['India','Europe','Asia','Africa','Americas','Middle East','World'].includes(a.region))&&(!a.layer||['news','earthquakes','weather'].includes(a.layer))&&(!a.panel||a.panel==='news');}
