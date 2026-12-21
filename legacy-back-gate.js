// The background renderer cannot pause a CSS/SMIL timeline inside an external
// SVG image. Only pairs audited at Rig56 are registered; use the original
// still artwork when hidden/reduced, not a blank card or a disguised timer.
(() => {
  const holidays = new Set(['new-year','valentine','st-patrick','easter','memorial','independence','labor','thanksgiving']);
  // The remaining 31 Sunrise base SVGs contain one static WebP photo; they
  // need no "#still" target. All 52 have an aN/sN light-overlay pair.
  const movingSunrisePhotos = new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
  // Independently authored scenic BACK cels; original stills and public scene indices remain unchanged.
  const scenicNative = {"cabins":[1,2,3,4,5,6,7,8,9,10,11,12,13],"saints":[1,2,3,4,5,6,7,8,9,10,11,12,13],"sunrise":[1,2,3,4,5,6,8,9,10,11,13,14,15,16,17,19,20,21,23,24,25,27,28,29,30,32,35,36,37,38,39,41,43,45,47,48,49,50,51,52],"lighthouses":[1,2,3,4,5,6,7,8,9,10,11,12],"fireworks":[1,2,3,4,5,6,7,8,9,10,11,12,13]};
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new Map();
  const css = url => 'url("' + url + '")';
  // Native scenic cards must have an opaque base before revealing any glow.
  // Use only exact existing asset URLs; no hidden native animation request.
  const loadingArt = 'linear-gradient(#342417, #342417)';
  const nativeScenicPair = (baseURL, nativeURL, overlayURL = '') => {
    const still = (overlayURL ? css(overlayURL)+', ' : '')+css(baseURL);
    return {still, moving:css(nativeURL)+', '+still, baseURL, nativeURL};
  };

  function pair(id, index, swatch) {
    if (!Number.isInteger(index) || index < 0) return null;
    const n = index+1;
    const suffix = '-scenes';
    if (n <= 13 && id.endsWith(suffix) && holidays.has(id.slice(0,-suffix.length))) {
      const folder = 'deck-art/holidays/' + id.slice(0,-suffix.length) + '/';
      const path = folder+'scenes.svg#';
      // Authored localized hearth/lantern cels retain the exact original still.
      // Every other holiday scene keeps its legacy source, public index and gate.
      if (id==='thanksgiving-scenes' && (n===4 || n===11)) {
        return {still:css(path+'still'+n), moving:css(folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig63-holiday-flame')};
      }
      // Original reflection and candle cels; rank-specific still and seed intact.
      if (id==='thanksgiving-scenes' && (n===9 || n===10)) {
        return {still:css(path+'still'+n), moving:css(folder+n+'-'+(swatch?'thumb':'game')+'.webp?v=rig64-holiday')};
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
        return nativeScenicPair(photo+(movingSunrisePhotos.has(n)?'#still':''),'deck-art/sunrises/sunrise-'+n+'-'+(swatch?'thumb':'game')+'.webp?v='+(n===11?'rig92-sunrise11':n>=28?'rig78-sunrise':n>=16?'rig77-sunrise':'rig76-scenes'),glow+'s'+n);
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
      state[kind+(ok?'Ready':'Failed')] = true;
      image.onload = image.onerror = null;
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
