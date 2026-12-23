// Audio activity is provisional. Only a usable final transcript may cancel a reply.
export function usableSpeech(input){if(typeof input!=='string')return false;const t=input.trim();if(!t||t.length>12000)return false;if(/^[\s\[\]()<>♪♫.,!?_-]*(?:silence|noise|background noise|music|background music|inaudible|unintelligible|blank audio|no speech|uh|um|hmm|ah|mm|the|a)[\s\[\]()<>♪♫.,!?_-]*$/i.test(t))return false;return /[\p{L}\p{N}]{2}/u.test(t);}
export function interruptionIntent(input,protectedMode=true){if(!usableSpeech(input))return null;const t=input.trim().replace(/[.!?]+$/,'').trim();const wake=/^(?:(?:hey|okay)[, ]+)?rose\b[, ]*/i;const addressed=wake.test(t),body=t.replace(wake,'').trim();if(!body)return null;
 if(/^(?:stop(?: (?:speaking|talking|it|that|please|the task))?|cancel(?: (?:it|that|the task))?|pause(?: (?:please|it|that))?|wait|hold on|be quiet|silence)$/i.test(body))return{type:/speaking|talking|quiet|silence/i.test(body)?'silence':'cancel'};
 return addressed||!protectedMode?{type:'command'}:null;
}
export function likelyPlaybackEcho(input,spoken){const normalize=s=>String(s??'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();const heard=normalize(input),reference=normalize(spoken);return heard.split(' ').length>=4&&reference.includes(heard);}
