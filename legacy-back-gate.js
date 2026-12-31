// The background renderer cannot pause a CSS/SMIL timeline inside an external
// SVG image. Only pairs audited at Rig56 are registered; use the original
// still artwork when hidden/reduced, not a blank card or a disguised timer.
(() => {
  const holidays = new Set(['new-year','valentine','st-patrick','easter','memorial','independence','labor','thanksgiving']);
  // The remaining 31 Sunrise base SVGs contain one static WebP photo; they
  // need no "#still" target. All 52 have an aN/sN light-overlay pair.
  const movingSunrisePhotos = new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
  // Independently authored scenic BACK cels; original stills and public scene indices remain unchanged.
  const scenicNative = {"cabins":[1,2,3,4,5,6,7,8,9,10,11,12,13],"saints":[1,2,3,4,5,6,7,8,9,10,11,12,13],"sunrise":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],"lighthouses":[1,2,3,4,5,6,7,8,9,10,11,12],"fireworks":[1,2,3,4,5,6,7,8,9,10,11,12,13]};
  const holidayNative = {"new-year":[1,2,3,4,5,6,7,8,9,10,11,12,13],"valentine":[]};
  const holiday98Native = {"valentine":[],"st-patrick":[1,2,3,5],"easter":[1,4]};
  const holiday99Native = {"easter":[6,12],"independence":[],"labor":[]};
  const holiday101Native = {"memorial":[5,10,12],"independence":[]};
  const holiday103Native = {"valentine":[10,12],"memorial":[6]};
  const holiday104Native = {"labor":[6],"st-patrick":[10],"easter":[13]};
  const holiday105Native = {"easter":[10],"st-patrick":[4],"memorial":[7],"independence":[12]};
  const holiday106Native = {"easter":[2],"valentine":[4],"labor":[8]};
  const holiday107Native = {"easter":[3],"st-patrick":[13],"labor":[7]};
  const holiday108Native = {"memorial":[4],"valentine":[13]};
  const holiday109Native = {"easter":[11],"memorial":[9]};
  const holiday110Native = {"independence":[9],"labor":[5],"valentine":[7]};
  const holiday111Native = {"easter":[9],"independence":[13],"labor":[12]};
  const holiday112Native = {"independence":[4],"labor":[13],"st-patrick":[7],"valentine":[8]};
  const holiday113Native = {"easter":[8],"independence":[3,6],"valentine":[9]};
  const holiday114Native = {"easter":[5],"independence":[5],"valentine":[11]};
  const holiday115Native = {"easter":[7],"independence":[1],"labor":[10],"valentine":[5]};
  const holiday116Native = {"independence":[8,11],"labor":[1],"st-patrick":[12],"valentine":[2]};
  const holiday117Native = {"labor":[9],"memorial":[8,13],"st-patrick":[8],"valentine":[3]};
  const holiday118Native = {"independence":[7],"labor":[4],"memorial":[11],"st-patrick":[6],"valentine":[1]};
  const holiday119Native = {"labor":[3],"memorial":[2]};
  const holiday122Native = {"valentine":[6]};
  const holiday120Native = {"independence":[2],"labor":[2],"memorial":[1],"st-patrick":[11]};
  const holiday121Native = {"independence":[10],"labor":[11],"memorial":[3],"st-patrick":[9]};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  // Only decoded static posters, bounded per document. Never retain moving images.
  const posterCache = new Map();
  const posterLimit = 12;
  function posterKey(state) { return state.pair.baseURL+'|'+(state.pair.original?'direct':state.swatch?'thumb':'game'); }
  function rememberPoster(state,image) {
    const key = posterKey(state);
    posterCache.delete(key);
    posterCache.set(key,image);
    if (posterCache.size>posterLimit) posterCache.delete(posterCache.keys().next().value);
  }
  function warmPoster(state) {
    const key = posterKey(state), image = posterCache.get(key);
    if (!image) return;
    rememberPoster(state,image);
    state.baseReady = true;
  }
  const css = url => 'url("' + url + '")';
  // Native scenic cards must have an opaque base before revealing any glow.
  // Use only exact existing asset URLs; no hidden native animation request.
  const loadingArt = 'linear-gradient(#342417, #342417)';
  const nativeScenicPair = (baseURL, nativeURL, overlayURL = '') => {
    const still = (overlayURL ? css(overlayURL)+', ' : '')+css(baseURL);
    const original = {still, moving:css(nativeURL)+', '+still, baseURL, nativeURL};
    // Exact original decoded image bytes from a verified single-image SVG
    // still fragment; no re-encoding, no change to native or legacy ranks.
    const direct = !overlayURL && baseURL.match(/^(deck-art\/holidays\/(?:memorial|independence|labor|st-patrick|valentine|easter|new-year|thanksgiving)\/)scenes\.svg#still([1-9]|1[0-3])$/);
    if (!direct) return original;
    const poster = direct[1]+'poster-'+direct[2]+'.webp?v=rig129-exact-poster';
    const art = css(poster);
    return {still:art,moving:css(nativeURL)+', '+art,baseURL:poster,nativeURL,original};
  };

  function pair(id, index, swatch) {
    if (!Number.isInteger(index) || index < 0) return null;
    if (id === 'visual-illusions') {
      const scene = SHOP_CARD_BACKS.find(back => back.id === id)?.nativeScene?.(index, swatch);
      return scene ? nativeScenicPair(scene.still, scene.moving) : null;
    }
    const n = index+1;
    const suffix = '-scenes';
    if (n <= 13 && id.endsWith(suffix) && holidays.has(id.slice(0,-suffix.length))) {
      const folder = 'deck-art/holidays/' + id.slice(0,-suffix.length) + '/';
      const path = folder+'scenes.svg#';
      // Authored localized hearth/lantern cels retain the exact original still.
      // Every other holiday scene keeps its legacy source, public index and gate.
      if (id==='thanksgiving-scenes' && (n===4 || n===11)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig63-holiday-flame');
      }
      // Original reflection and candle cels; rank-specific still and seed intact.
      if (id==='thanksgiving-scenes' && (n===9 || n===10)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig64-holiday');
      }
      // New Thanksgiving BACK variants use the exact original static rank.
      if (id==='thanksgiving-scenes' && [1,2,3,5,6,7,8,12,13].includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig95-thanksgiving-back');
      }
      // Newly authored holiday scene cels (not FACE or Halloween static).
      if (holiday122Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig122-holiday-back');
      }
      if (holiday121Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig121-holiday-back');
      }
      if (holiday120Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig120-holiday-back');
      }
      if (holiday119Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig119-holiday-back');
      }
      if (holiday118Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig118-holiday-back');
      }
      if (holiday117Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig117-holiday-back');
      }
      if (holiday116Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig116-holiday-back');
      }
      if (holiday115Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig115-holiday-back');
      }
      if (holiday114Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig114-holiday-back');
      }
      if (holiday113Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig113-holiday-back');
      }
      if (holiday112Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig112-holiday-back');
      }
      if (holiday111Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig111-holiday-back');
      }
      if (holiday110Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig110-holiday-back');
      }
      if (holiday109Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig109-holiday-back');
      }
      if (holiday108Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig108-holiday-back');
      }
      if (holiday107Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig107-holiday-back');
      }
      if (holiday106Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig106-holiday-back');
      }
      if (holiday105Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig105-holiday-back');
      }
      if (holiday104Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig104-holiday-back');
      }
      if (holiday103Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig103-holiday-back');
      }
      if (holiday101Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig101-holiday-back');
      }
      if (holiday99Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig99-holiday-back');
      }
      if (holiday98Native[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig98-holiday-back');
      }
      if (holidayNative[id.slice(0,-suffix.length)]?.includes(n)) {
        return nativeScenicPair(path+'still'+n,folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig97-holiday-back');
      }
      return {still:css(path+'still'+n), moving:css(path+'r'+n)};
    }
    if (n <= 13 && (id === 'rocky-coast-light' || id === 'midnight-fireworks')) {
      const light = id === 'rocky-coast-light', theme = light ? 'lighthouses' : 'fireworks';
      const path = 'deck-art/collections/'+theme;
      if (scenicNative[theme]?.includes(n)) return nativeScenicPair(path+'-still.svg#r'+n,path+'-'+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig75-scenic');
      return {
        still:css(path+'-still.svg#r'+n),
        moving:swatch && n===1 ? css(path+'-thumb.svg#r1') : css(path+'.svg?v='+(light?'beam2':'clear')+'#r'+n)
      };
    }
    if (n <= 13 && id === 'christmas-cabins') {
      const path = 'deck-art/christmas/cabins/'+n;
      if (scenicNative.cabins?.includes(n)) return nativeScenicPair(path+'.webp','deck-art/christmas/cabins/cabins-'+n+'-'+(swatch?'thumb':'game')+'.webp?v='+(n<=6?'rig75-scenic':'rig76-scenes'));
      return {still:css(path+'.webp'), moving:css(path+'.svg')};
    }
    if (n <= 13 && id === 'catholic-saints') {
      const path = 'deck-art/featured/catholic-saints/back-stills.svg?v=halo#';
      if (scenicNative.saints?.includes(n)) return nativeScenicPair(path+'r'+n,'deck-art/featured/catholic-saints/saints-'+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig76-scenes');
      return {still:css(path+'r'+n), moving:css(path+'lit'+n)};
    }
    if (n <= 52 && id === 'bubble-sub') {
      const glow = 'deck-art/sunrises/glow.svg#';
      const photo = 'deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water';
      const still = css(glow+'s'+n)+', '+css(photo+(movingSunrisePhotos.has(n)?'#still':''));
      if (scenicNative.sunrise?.includes(n)) {
        return nativeScenicPair(photo+(movingSunrisePhotos.has(n)?'#still':''),'deck-art/sunrises/sunrise-'+n+'-'+(swatch?'thumb':'game')+'.webp?v='+([12,18,22,26,31,34,40,42,44,46].includes(n)?'rig94-sunrise-water-final':(n===7||n===33)?'rig93-sunrise7-33':n===11?'rig92-sunrise11':n>=28?'rig78-sunrise':n>=16?'rig77-sunrise':'rig76-scenes'),glow+'s'+n);
      }
      return {
        still,
        moving:swatch && n===1 ? css('deck-art/sunrises/glow-thumb.svg#a1')+', '+css('deck-art/sunrises/01-thumb.svg') : css(glow+'a'+n)+', '+css(photo)
      };
    }
    return null;
  }

  function applyArt(el,state,art) {
    if (state.last === art) return;
    state.last = art;
    if (state.swatch) el.style.backgroundImage = art;
    else el.style.setProperty('--card-back', art);
  }

  function cancel(state, kind) {
    const attempt = state[kind+'Pending'];
    if (!attempt) return;
    state[kind+'Pending'] = null;
    attempt.image.onload = attempt.image.onerror = null;
    attempt.image.removeAttribute('src');
  }

  function prepare(el,state,kind,url) {
    if (state[kind+'Pending'] || state[kind+'Ready'] || state[kind+'Failed']) return;
    const image = new Image(), attempt = {image};
    state[kind+'Pending'] = attempt;
    const valid = () => active.get(el)===state && state[kind+'Pending']===attempt
      && state.visible && el.isConnected && !document.hidden && (kind==='base' || !reduced.matches);
    const done = ok => {
      if (!valid()) return;
      state[kind+'Pending'] = null;
      image.onload = image.onerror = null;
      // A failed independent exact-poster request must fall back to the
      // original still fragment. Never start native before this is ready.
      if (!ok && kind==='base' && state.pair.original) {
        state.pair = state.pair.original;
        warmPoster(state);
        render(el,state);
        return;
      }
      state[kind+(ok?'Ready':'Failed')] = true;
      // A load-only fallback without decode() remains valid for this mount,
      // but is not evidence for sharing a decoded poster across mounts.
      if (ok && kind==='base' && typeof image.decode==='function') rememberPoster(state,image);
      render(el,state);
    };
    image.onload = () => {
      if (!valid()) return;
      if (!image.naturalWidth || !image.naturalHeight) { done(false); return; }
      // decode() covers delayed decoder work after the resource load event.
      // Older engines without decode() can only use the load event.
      if (typeof image.decode !== 'function') { done(true); return; }
      try { Promise.resolve(image.decode()).then(()=>done(true),()=>done(false)); }
      catch { done(false); }
    };
    image.onerror = () => done(false);
    image.src = url;
  }

  function render(el,state) {
    if (!state.pair.baseURL) {
      applyArt(el,state,state.visible && !reduced.matches ? state.pair.moving : state.pair.still);
      return;
    }
    const visible = state.visible && el.isConnected && !document.hidden;
    // Cold hidden cards never preload the animated image (or the static base).
    // Once decoded, an exact still remains the hidden/reduced-motion fallback.
    const enabled = visible && !reduced.matches;
    if (!visible) cancel(state,'base');
    if (!enabled) cancel(state,'native');
    applyArt(el,state,!state.baseReady ? loadingArt
      : enabled && state.nativeReady ? state.pair.moving : state.pair.still);
    if (!visible) return;
    if (!state.baseReady) { prepare(el,state,'base',state.pair.baseURL); return; }
    if (enabled) prepare(el,state,'native',state.pair.nativeURL);
  }

  function unmount(el) {
    const state = active.get(el);
    if (!state) return;
    active.delete(el);
    state.unobserve?.();
    if (state.pair.baseURL) { state.visible=false; render(el,state); }
  }

  function mount(el, id, index, swatch=false) {
    unmount(el);
    const artwork = pair(id,index,swatch);
    const gate = window.FGFrameMotion?.observeVisibility;
    if (!artwork || !gate) return false;
    const state = {pair:artwork, swatch, visible:false, last:null, unobserve:null};
    active.set(el,state);
    if (artwork.baseURL) warmPoster(state);
    render(el,state);
    state.unobserve = gate(el,(visible,removed)=>{
      if (active.get(el)!==state) return;
      state.visible=visible;
      render(el,state);
      if (removed) active.delete(el);
    });
    return true;
  }

  reduced.addEventListener('change',()=>{
    for (const [el,state] of active) render(el,state);
  });
  window.FGLegacyBackMotion = {mount,unmount};
})();
