const names=['nexus','cortex','flow','recall','switch','pulse','sentinel','gravity'];
export function moduleIntent(input){const t=String(input).trim().replace(/^(?:(?:hey|okay)[, ]+)?rose[, ]*/i,'').replace(/[.!?]+$/,'').trim();const low=t.toLowerCase();
 const named=low.match(/^(?:open|show(?: me)?|switch to) (?:the )?(nexus|cortex|flow|recall|switch|pulse|sentinel|gravity)(?: module| dashboard)?$/);if(named)return{module:named[1]};
 if(/^(?:open|show(?: me)?) (?:the )?(?:command center|launcher)$/.test(low))return{module:'nexus'};
 if(/^(?:why is my (?:computer|pc|laptop) (?:running )?slow(?:ly)?|show(?: me)? (?:my )?(?:cpu usage|ram usage|pc diagnostics|computer performance))$/.test(low))return{module:'cortex'};
 if(/^(?:show(?: me)? (?:my )?(?:api costs|api usage|token usage|ai analytics)|how much (?:are|do) (?:my )?apis cost)$/.test(low))return{module:'pulse'};
 if(/^(?:show(?: me)? (?:pending approvals|permissions|agent security|security activity))$/.test(low))return{module:'sentinel'};
 if(/^(?:organize|analyse|analyze) (?:my )?downloads$/.test(low))return{module:'gravity',hint:'Downloads'};
 const find=t.match(/^(?:find|locate|search for) (?:that |the |a )?(?:document|file|report|note)(?: about| on| named)?\s+(.+)$/i);if(find)return{module:'recall',query:find[1]};
 const workspace=t.match(/^(?:activate|open|start) (?:my )?(coding|study|gaming|creator)(?: mode| workspace)?$/i);if(workspace)return{module:'switch',workspace:workspace[1]+' mode'};
 if(/^(?:whenever|when) I download a PDF,? suggest (?:an? appropriate |a )?folder(?: for it)?$/i.test(t))return{module:'flow',draft:t};
 const math=t.match(/^(?:calculate|what is) ([\d\s()+*/%.^eE-]+)$/i);if(math)return{module:'nexus',expression:math[1]};return null;
}
export function validModuleAction(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>['module','query','workspace','hint','draft','expression'].includes(k))&&names.includes(value.module)&&Object.entries(value).every(([k,v])=>k==='module'||typeof v==='string'&&v.length<=1000);}
