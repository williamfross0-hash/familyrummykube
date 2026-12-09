/* Runs after the family access code unlocks the game. */
async function openFamilyProfile(page, rememberDevice) {
  const api = 'https://wyusejjbbtlbpvqtjjvw.supabase.co';
  const key = 'sb_publishable_W7_gFMvBEG6Z9ORmxdYFwQ__CDe3zFd';
  const client = window.supabase.createClient(api,key,{auth:{storageKey:'family-games-login',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const main = document.querySelector('main');
  main.innerHTML = '<h1>Your Family Games profile</h1><p>Your email connects you to your coins, purchases and favorite designs. Use the same email on another device and your collection follows you.</p><p>Sign in once in this browser. It remembers you between game nights unless you sign out, clear site data or your session is revoked.</p><p>We use your account to save game progress. The profile feature does not track your browsing or use advertising analytics.</p><form><label>Email address<input type="email" required autocomplete="email"></label><label hidden>One-time code<input inputmode="numeric" autocomplete="one-time-code"></label><button>Send code</button></form><button id="different" hidden>Use another email</button><p role="status" aria-live="polite"></p>';
  const form = main.querySelector('form'), [email,code] = form.querySelectorAll('input');
  const submit = form.querySelector('button'), status = main.querySelector('[role=status]'), different=main.querySelector('#different');
  different.onclick=()=>{email.readOnly=false;code.parentElement.hidden=true;code.required=false;different.hidden=true;code.value='';submit.textContent='Send code';status.textContent='';};
  async function launch(session) {
    const id=session.user.id;
    const table=()=>client.from('family_game_profiles');
    let result=await table().upsert({user_id:id},{onConflict:'user_id',ignoreDuplicates:true});
    if(result.error) throw result.error;
    result=await table().select('profile,revision').eq('user_id',id).single();
    if(result.error) throw result.error;
    await rememberDevice();
    const row=result.data;
    let revision=row.revision, data={...row.profile}, chain=Promise.resolve(), failed=false;
    window.familyProfile={
      id,
      read(k){return data[k]??null;},
      write(k,v){
        if(data[k]===v || failed)return;
        data[k]=v;
        const next={...data};
        chain=chain.then(async()=>{
          if(failed)return;
          const saved=await table().update({profile:next,revision:revision+1,updated_at:new Date().toISOString()}).eq('user_id',id).eq('revision',revision).select('revision').maybeSingle();
          if(saved.error || !saved.data)throw Error('Save interrupted');
          revision=saved.data.revision;
        }).catch(()=>{failed=true;const d=document.createElement('dialog');d.innerHTML='<p>Your latest change could not be saved. Reopen the game to load your last saved profile before continuing.</p><button>Reopen game</button>';document.body.append(d);d.oncancel=e=>e.preventDefault();d.querySelector('button').onclick=()=>location.reload();d.showModal();});
      },
      async signOut(){await chain;const {error}=await client.auth.signOut({scope:'local'});if(!error)location.reload();}
    };
    const keys="['ftr_wallet_v1','ftr_player_name'].includes(key)";
    page=page.replace('function storageGet(key) {','function storageGet(key) { if ('+keys+') return window.familyProfile.read(key); if(key==="ftr_player_id")return window.familyProfile.id;')
      .replace('function storageSet(key, val) {','function storageSet(key, val) { if ('+keys+') return window.familyProfile.write(key,val); if(key==="ftr_player_id")return;')
      .replace("const raw = $('input-import-profile').value.trim();","return showToast('Online profiles are saved automatically.', 'info');")
      .replace("const savedName = storageGet('ftr_player_name');","const panel=document.querySelector('[data-shop-section=profile]');panel.textContent='Your coins and purchases are saved to your Family Games account.';const out=document.createElement('button');out.textContent='Sign out of this device';out.onclick=window.familyProfile.signOut;panel.append(out);const savedName=storageGet('ftr_player_name');");
    document.open();document.write(page);document.close();
  }
  async function start(){
    submit.disabled=true;
    try{
      const {data,error}=await client.auth.getSession();
      if(error)throw error;
      if(data.session)await launch(data.session);
    }catch(e){status.textContent=e.message;email.required=false;submit.textContent="Try again";}
    finally{submit.disabled=false;}
  }
  form.onsubmit=async e=>{
    e.preventDefault();submit.disabled=true;
    try{
      const current=await client.auth.getSession();
      if(current.data.session){await launch(current.data.session);return;}
      if(!code.required){
        const {error}=await client.auth.signInWithOtp({email:email.value.trim()});
        if(error)throw error;
        email.readOnly=true;code.parentElement.hidden=false;code.required=true;different.hidden=false;submit.textContent='Verify code';status.textContent='Check your email for your code.';code.focus();
      }else{
        const {data,error}=await client.auth.verifyOtp({email:email.value.trim(),token:code.value.trim(),type:'email'});
        if(error)throw error;
        await launch(data.session);
      }
    }catch(err){status.textContent=err.message;}
    finally{submit.disabled=false;}
  };
  await start();
}
