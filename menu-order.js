/* Sort named display choices without changing the game's canonical arrays. */
(() => {
  const collator = new Intl.Collator('en', {sensitivity:'base', numeric:true});
  const compare = (a, b) => collator.compare(String(a).trim(), String(b).trim());
  const sorted = (items, label) => [...items].sort((a, b) => compare(label(a), label(b)));

  function list(parent, items, label) {
    const slots = [...items];
    if (slots.length < 2) return;
    const targets = new Set(slots);
    const order = sorted(slots, label);
    if (slots.every((node, i) => node === order[i])) return;
    let index = 0;
    const children = [...parent.children].map(node => targets.has(node) ? order[index++] : node);
    for (const [i, child] of children.entries()) {
      if (parent.children[i] !== child) parent.insertBefore(child, parent.children[i] || null);
    }
  }
  const functional = option => !option.value || option.value === 'all' ||
    option.hidden || /^choose\b.*[.…]$/i.test(option.label);

  function select(control, pinned = functional) {
    if (!control) return;
    const selected = [...control.selectedOptions];
    const groups = [...control.children].filter(node => node.tagName === 'OPTGROUP');
    list(control, groups, node => node.label);
    for (const parent of [control, ...groups]) {
      const choices = [...parent.children].filter(node => node.tagName === 'OPTION' && !pinned(node));
      list(parent, choices, node => node.label);
    }
    if (control.multiple) {
      const kept = new Set(selected);
      for (const option of control.options) option.selected = kept.has(option);
    } else if (control.selectedOptions[0] !== selected[0]) {
      control.selectedIndex = selected[0]?.index ?? -1;
    }
  }

  function watch(node, update) {
    if (!node) return;
    update(node);
    // The base UI may rebuild these specific menus on a lobby update.
    const watcher = new MutationObserver(() => {
      watcher.disconnect();
      update(node);
      observe();
    });
    const observe = () => watcher.observe(node, {childList:true, subtree:true, characterData:true});
    observe();
  }
  window.FGMenuOrder = {compare, sorted, list, select};
  window.addEventListener('DOMContentLoaded', () => {
    for (const id of ['select-game-mode','lobby-mode-select','phone-help-topic','phone-shop-section']) {
      watch(document.getElementById(id), node => select(node));
    }
    const helpTabs = document.querySelector('#modal-rules .help-tab-btn')?.parentElement;
    watch(helpTabs, node => list(node, node.querySelectorAll(':scope > button[data-tab]'), b => b.textContent));
    watch(document.getElementById('desktop-shop-tabs'), node =>
      list(node, node.querySelectorAll(':scope > button[data-shop-tab]'), b => b.textContent));
  });
})();
