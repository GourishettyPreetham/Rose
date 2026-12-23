import {trackedFetch} from './performance.mjs';
export async function* parseSse(body){let buffer='';const decoder=new TextDecoder();const parse=frame=>frame.split(/\r?\n/).filter(l=>l.startsWith('data:')).map(l=>l.slice(5).trim()).join('\n');for await(const bytes of body){buffer+=decoder.decode(bytes,{stream:true});let match;while((match=/\r?\n\r?\n/.exec(buffer))){const frame=buffer.slice(0,match.index);buffer=buffer.slice(match.index+match[0].length);const data=parse(frame);if(data&&data!=='[DONE]')yield JSON.parse(data);}}buffer+=decoder.decode();const data=parse(buffer);if(data&&data!=='[DONE]')yield JSON.parse(data);}
export async function streamGemini({key,model,system,contents,signal,onText,onUsage,fetcher=trackedFetch}){
 if(!/^[a-zA-Z0-9_.-]+$/.test(model))throw Error('Invalid model identifier');
 const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,{method:'POST',headers:{'x-goog-api-key':key,'Content-Type':'application/json'},signal,body:JSON.stringify({systemInstruction:{parts:[{text:system}]},contents,generationConfig:{maxOutputTokens:2048}})});
 if(!response.ok)throw Error(response.status===429?'Gemini is rate limited. Please try again shortly.':'Gemini is unavailable ('+response.status+').');
 let text='',lastUsage;for await(const data of parseSse(response.body)){for(const part of data.candidates?.[0]?.content?.parts??[]){if(typeof part.text==='string'&&!part.thought){text+=part.text;onText(text);}}if(data.usageMetadata)lastUsage=data.usageMetadata;}
 if(lastUsage)onUsage?.(lastUsage);if(!text)throw Error('Gemini returned no visible answer');return text;
}
