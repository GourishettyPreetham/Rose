// These intents must match the complete utterance. Never interpret arbitrary code.
export function localCommand(input){const t=String(input).trim().replace(/^(?:(?:hey|okay)[, ]+)?rose[, ]+/i,'').replace(/[.!?]+$/,'').trim().toLowerCase();
 if(/^(?:what time is it|what(?:'s| is) (?:the )?(?:local )?time|tell me (?:the )?time|time please)$/.test(t))return{type:'time'};
 if(/^(?:stop speaking|stop talking|be quiet|silence)$/.test(t))return{type:'silence'};
 if(/^(?:stop|cancel|abort)(?: (?:the |current )?(?:task|operation|request))?$/.test(t))return{type:'cancel'};
 if(/^(?:minimize|collapse) (?:rose|the interface|the panels)$/.test(t))return{type:'collapse'};
 if(/^(?:mute|unmute)(?: (?:the )?(?:computer|pc|volume|sound))?$/.test(t))return{type:'volume',operation:t.startsWith('unmute')?'unmute':'mute'};
 const v=t.match(/^(?:turn (?:the )?volume (up|down)|volume (up|down))$/);if(v)return{type:'volume',operation:v[1]||v[2]};
 return null;
}
// Only unambiguous, self-contained general knowledge reaches the tool-free path.
// Memory, actions, current facts, personal context and all ambiguity use OpenClaw.
export function conversationIntent(input){const t=String(input).trim().replace(/^(?:(?:hey|okay)[, ]+)?rose[, ]+/i,'').toLowerCase();
 if(/\b(my|mine|remember|recall|our|previous|last|today|latest|current|news|price|weather|open|launch|download|install|delete|send|click|browse|search|read|file|tab|screen|account|password|key|you said|that|this)\b/.test(t))return false;
 if(/^(hi|hello|hey|thanks|thank you|good (morning|evening|afternoon))[.!?]*$/.test(t))return true;
 return /^(?:(?:in (?:two|2) (?:short )?sentences,? )?(?:explain|define|what is|what are|how does|how do) (?:artificial intelligence|machine learning|photosynthesis|gravity|a rainbow|rainbows|the water cycle|a computer|computers|recursion|an algorithm|algorithms|a black hole|black holes|solar panels|electricity|quantum computing))(?:[.!?]| in (?:simple terms|two short sentences)| do not use tools[.!?]*)*$/i.test(t);
}
