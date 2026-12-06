// MindFlow AI — public browser configuration. Never place AI secrets here.
export const CONFIG = Object.freeze({
  firebase: {apiKey:'AIzaSyCjgYGxeWFQSRhkn4Y7eMKQgVxoxPz2QfQ',authDomain:'mind-flow-20bbd.firebaseapp.com',projectId:'mind-flow-20bbd',appId:'1:1065629724006:web:836b744ba0478162e6aca7'},
  appsScriptURL:'https://script.google.com/macros/s/AKfycbyBMkOea55zMBrGgflkG62v1RLnyMiLZ9RBAucwJTFJzAFYIKXaPdbzp_JOvppnUDgb/exec',
  timeout:90000, maxText:6000, maxAttachmentBytes:5*1024*1024, maxAttachments:3,
  maxAttachmentChars:12000, googleSignIn:true, version:'1.1-sheets', pageSize:100
});
export const configured = !CONFIG.firebase.apiKey.startsWith('REPLACE') && !CONFIG.firebase.projectId.startsWith('REPLACE') && !CONFIG.firebase.appId.startsWith('REPLACE');
const base='https://www.gstatic.com/firebasejs/11.10.0/';
let init;
export function services(){
  if(!configured) return Promise.reject(new Error('Isi konfigurasi Firebase di config.js terlebih dahulu.'));
  if(!init) init=Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]).then(([app,A])=>{
    const instance=app.initializeApp(CONFIG.firebase); return {A,auth:A.getAuth(instance)};
  }).catch(e=>{init=null;throw e;});
  return init;
}
export function friendly(e){
 const codes={'auth/invalid-credential':'Email atau kata sandi tidak valid.','auth/email-already-in-use':'Email sudah terdaftar.','auth/weak-password':'Kata sandi terlalu lemah.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.','auth/network-request-failed':'Koneksi internet bermasalah.','auth/requires-recent-login':'Masuk kembali sebelum melakukan tindakan ini.','permission-denied':'Akses ditolak. Periksa verifikasi email dan izin backend.','unavailable':'Layanan sedang tidak tersedia.'};
 return codes[e?.code] || (e?.safe ? e.message : e?.name==='AbortError'?'Permintaan dihentikan atau melewati batas waktu.': 'Operasi gagal. Periksa koneksi dan konfigurasi, lalu coba kembali.');
}
export function safeError(message,code){return Object.assign(new Error(message),{safe:true,code});}
export async function api(action, data={}, signal){
 if(CONFIG.appsScriptURL.includes('REPLACE')) throw safeError('Atur URL Web App pada config.js.','CONFIG');
 const {auth}=await services(); const u=auth.currentUser;
 if(!u||!u.emailVerified) throw safeError('Silakan masuk dan verifikasi email.','AUTH');
 const token=await u.getIdToken(); const c=new AbortController();
 const cancel=()=>c.abort(); if(signal?.aborted)c.abort(); else signal?.addEventListener('abort',cancel,{once:true});
 const timer=setTimeout(cancel,CONFIG.timeout); const t=performance.now();
 try{
  const res=await fetch(CONFIG.appsScriptURL,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({...data,action,token}),redirect:'follow',credentials:'omit',signal:c.signal});
  if(!res.ok) throw safeError('Gateway tidak tersedia.','NETWORK');
  const out=await res.json().catch(()=>{throw safeError('Respons bukan JSON. Periksa deployment Apps Script dan CORS.','NETWORK');});
  if(!out.ok) throw safeError(out.message||'Permintaan gagal.',out.code);
  return out.data;
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);console.info('[MindFlow] API duration (ms)',Math.round(performance.now()-t));}
}
export const esc = v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
export const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export function downloadJSON(name,data){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
export function toast(message,type='info'){const box=document.getElementById('toast');if(!box)return;const el=document.createElement('div');el.className='toast '+type;el.textContent=message;box.append(el);setTimeout(()=>el.remove(),4500);}
