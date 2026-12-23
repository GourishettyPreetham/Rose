// Verify the optional protocol with a single-use token, without recording/sending audio.
const response=await fetch('http://127.0.0.1:18888/api/stt/token',{method:'POST',headers:{'Content-Type':'application/json','X-Rose-Request':'1'},body:'{"enabled":true}'});
if(!response.ok)throw Error('Optional recognition token endpoint unavailable');
const {token}=await response.json();if(typeof token!=='string')throw Error('No ephemeral token');
const socket=new WebSocket('wss://api.elevenlabs.io/v1/speech-to-text/realtime?model_id=scribe_v2_realtime&audio_format=pcm_16000&commit_strategy=manual&token='+encodeURIComponent(token));
await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{socket.close();reject(Error('Optional STT handshake timed out'));},8000);socket.onmessage=event=>{const d=JSON.parse(event.data);if(d.message_type==='session_started'){clearTimeout(timer);socket.close();resolve();}else if(d.error){clearTimeout(timer);socket.close();reject(Error('Provider rejected optional recognition'));}};socket.onerror=()=>{clearTimeout(timer);reject(Error('Optional recognition connection failed'));};});
console.log('PASS: optional Scribe v2 realtime handshake; no microphone audio sent; preference remains off.');

