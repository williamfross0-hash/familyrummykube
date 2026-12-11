/* Runs after the family access code unlocks the game. */
async function openFamilyProfile(page, rememberDevice, entry, showLoading) {
  const api = 'https://wyusejjbbtlbpvqtjjvw.supabase.co';
  const key = 'sb_publishable_W7_gFMvBEG6Z9ORmxdYFwQ__CDe3zFd';
  const client = window.supabase.createClient(api,key,{auth:{storageKey:'family-games-login',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  entry.innerHTML = `
    <h2>Keep your coins and purchases</h2>
    <p>Choose an address you’ll remember. A made-up one works. I won’t send you an email or ask for a verification code.</p>
    <p>Use the same address on each device to get your coins, purchases, and favorite designs back. This browser remembers you until you sign out or clear its site data.</p>
    <p>Choose an address just for you. Anyone who knows it and can open the family game can use your coins. I don’t use your profile to track your browsing.</p>
    <form><label>Profile address<input type="email" required autocomplete="off" autocapitalize="none" spellcheck="false"></label>
    <button>Open my profile</button></form><p role="status" aria-live="polite"></p>`;
  const form = entry.querySelector('form'), email = form.querySelector('input');
  const submit = form.querySelector('button'), status = entry.querySelector('[role=status]');
  async function openAddress(address) {
    // Separate the database login from the address the player types. The address is the player's shared secret.
    async function digest(label) {
      const input = new TextEncoder().encode('family-games-profile-v1/' + label + '/' + address);
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', input));
      return Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
    }
    const credentials = {
      email: (await digest('login')).slice(0, 48) + '@profiles.invalid',
      password: await digest('access')
    };
    let result = await client.auth.signInWithPassword(credentials);
    if (result.error?.code === 'invalid_credentials' || (result.error?.status === 400 && result.error.message === 'Invalid login credentials')) {
      result = await client.auth.signUp(credentials);
      if (result.error?.code === 'user_already_exists')
        result = await client.auth.signInWithPassword(credentials);
    }
    if (result.error) throw result.error;
    if (!result.data.session) throw Error('Could not open your profile. Please try again.');
    return result.data.session;
  }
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
    function writeFields(changes){
        if(failed || Object.entries(changes).every(([k,v])=>data[k]===v))return;
        Object.assign(data,changes);
        const next={...data};
        chain=chain.then(async()=>{
          if(failed)return;
          const saved=await table().update({profile:next,revision:revision+1,updated_at:new Date().toISOString()}).eq('user_id',id).eq('revision',revision).select('revision').maybeSingle();
          if(saved.error || !saved.data)throw Error('Save interrupted');
          revision=saved.data.revision;
        }).catch(()=>{failed=true;const d=document.createElement('dialog');d.innerHTML='<p>Your latest change could not be saved. Reopen the game to load your last saved profile before continuing.</p><button>Reopen game</button>';document.body.append(d);d.oncancel=e=>e.preventDefault();d.querySelector('button').onclick=()=>location.reload();d.showModal();});
    }
    window.familyProfile={
      id,
      read(k){return data[k]??null;},
      write(k,v){writeFields({[k]:v});},
      writeFields,
      async flush(){await chain;if(failed)throw Error('Profile save interrupted');},
      async signOut(){await chain;const {error}=await client.auth.signOut({scope:'local'});if(!error)location.reload();}
    };
    const keys="['ftr_wallet_v1','ftr_player_name'].includes(key)";
    page=page.replace('function storageGet(key) {','function storageGet(key) { if ('+keys+') return window.familyProfile.read(key); if(key==="ftr_player_id")return window.familyProfile.id;')
      .replace('function storageSet(key, val) {','function storageSet(key, val) { if ('+keys+') return window.familyProfile.write(key,val); if(key==="ftr_player_id")return;')
      .replace("const raw = $('input-import-profile').value.trim();","return showToast('Online profiles are saved automatically.', 'info');")
      .replace("const savedName = storageGet('ftr_player_name');","const panel=document.querySelector('[data-shop-section=profile]');panel.textContent='Your coins, purchases, and optional birthdate are saved to your Family Games profile. Use the same profile address on another device to get them back.';const out=document.createElement('button');out.textContent='Sign out of this device';out.onclick=window.familyProfile.signOut;panel.append(out);const savedName=storageGet('ftr_player_name');");
    document.open();document.write(page);document.close();
  }
  async function start(){
    submit.disabled=true;
    try{
      const {data,error}=await client.auth.getSession();
      if(error)throw error;
      if(data.session)await launch(data.session);
      else showLoading(false);
    }catch(e){showLoading(false);status.textContent=e.message;email.required=false;submit.textContent="Try again";}
    finally{submit.disabled=false;}
  }
  form.onsubmit=async e=>{
    e.preventDefault();submit.disabled=true;showLoading(true);
    try{
      const current=await client.auth.getSession();
      if(current.data.session){await launch(current.data.session);return;}
      await launch(await openAddress(email.value.trim().toLowerCase()));
    }catch(err){showLoading(false);status.textContent=err.message;}
    finally{submit.disabled=false;}
  };
  await start();
}
