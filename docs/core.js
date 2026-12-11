(function (root) {
  'use strict';
  const initial = () => ({ version: 1, done: 0, title: '字的旅程', layout: 'classic' });
  const cleanTitle = value => Array.from(String(value || '').replace(/[\u0000-\u001f\u007f]/g, '').trim()).slice(0, 16).join('') || '字的旅程';
  function restore(raw) {
    try {
      const s = JSON.parse(raw);
      if (!s || s.version !== 1 || !Number.isInteger(s.done) || s.done < 0 || s.done > 5) return initial();
      return { version: 1, done: s.done, title: cleanTitle(s.title), layout: s.layout === 'modern' ? 'modern' : 'classic' };
    } catch { return initial(); }
  }
  function complete(state, stage) {
    return { ...state, done: stage === state.done && stage < 5 ? stage + 1 : state.done };
  }
  function validOrder(order) { return Array.isArray(order) && order.length === 5 && order.every((v, i) => v === i); }
  const api = { restore, complete, validOrder, cleanTitle };
  if (typeof module !== 'undefined') module.exports = api;
  else root.TypeJourney = api;
})(globalThis);
