import {object,fail} from '../core.mjs';
export async function run(action,input,ctx){
 if(action==='benchmark'){object(input,[]);return ctx.proposal('pulse','benchmark',{},'Run one short benchmark with the current Gemini model?', ['One request sends a fixed public test prompt. Normal provider usage applies. No provider configuration is changed.']);}
 if(action==='budget'){object(input,['monthlyUsd','rates']);if(!Number.isFinite(input.monthlyUsd)||input.monthlyUsd<0||input.monthlyUsd>100000)fail('Invalid budget');const rates=input.rates??{};for(const [model,rate]of Object.entries(rates)){if(!/^[a-zA-Z0-9_.-]{1,100}$/.test(model))fail('Invalid model identifier');object(rate,['inputPerMillion','outputPerMillion']);for(const value of Object.values(rate))if(value!==null&&(!Number.isFinite(value)||value<0||value>10000))fail('Invalid estimate rate');}ctx.vault.data.pulse={monthlyUsd:input.monthlyUsd,rates};await ctx.vault.save();}
 else object(input,[]);
 const config=ctx.vault.data.pulse||{},metrics=ctx.adapters.performance(config.rates),observed=metrics.estimatedGeminiUsd;
 return ctx.result('pulse','Observed API analytics ready.',{...metrics,budget:{monthlyUsd:config.monthlyUsd??null,observedDirectUsd:observed,remaining:observed!==null&&config.monthlyUsd!==undefined?Math.max(0,config.monthlyUsd-observed):null,note:'Observed process-session usage only. This is not provider billing or an enforced account limit.'},benchmarks:[...ctx.vault.data.benchmarks||[],...await ctx.adapters.benchmarks?.()||[]],rates:config.rates||{}});
}

export async function approve(kind,payload,ctx){if(kind!=='benchmark')throw Error('Unknown benchmark');const sample=await ctx.adapters.benchmark();ctx.vault.data.benchmarks??=[];ctx.vault.data.benchmarks.unshift(sample);ctx.vault.data.benchmarks.length=Math.min(ctx.vault.data.benchmarks.length,20);await ctx.vault.save();return ctx.result('pulse','Current-model benchmark complete.',{benchmark:sample});}
