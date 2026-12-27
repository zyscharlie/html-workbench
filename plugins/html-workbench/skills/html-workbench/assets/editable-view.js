/* html-workbench 2.1. Optional pure view reducer. Inline in offline pages. */
(function (root) {
  "use strict";
  function requireValue(ok, detail) { if (!ok) throw Error("Invalid view: " + detail); }
  function exact(obj, keys) {
    requireValue(obj && typeof obj === "object" && !Array.isArray(obj) &&
      Object.keys(obj).length === keys.length &&
      keys.every(k => Object.prototype.hasOwnProperty.call(obj, k)), "unexpected fields");
  }
  const clone = x => JSON.parse(JSON.stringify(x));
  function create(spec) {
    // The host owns this registry. Imports and model output can never replace it.
    const {id, zones, panels, required, options, initial} = clone(spec);
    const choices = Object.keys(options);
    const names = list => Array.isArray(list) && new Set(list).size === list.length &&
      list.every(k => typeof k === "string" && /^[a-zA-Z][a-zA-Z0-9_.-]{0,79}$/.test(k) &&
        !["constructor", "prototype", "__proto__"].includes(k));
    requireValue([zones, panels, required, choices].every(names) && zones.length && panels.length &&
      required.every(p => panels.includes(p)) && typeof id === "string" && id, "registry");
    for (const k of choices) requireValue(Array.isArray(options[k]) && options[k].length &&
      options[k].every(v => typeof v === "string" || typeof v === "boolean" || Number.isFinite(v)), k);

    function validate(view) {
      exact(view, ["slots", "prefs"]);
      exact(view.slots, zones);
      exact(view.prefs, choices);
      const used = new Set();
      for (const z of zones) {
        requireValue(Array.isArray(view.slots[z]), z);
        for (const p of view.slots[z]) {
          requireValue(panels.includes(p) && !used.has(p), "unknown or duplicate panel");
          used.add(p);
        }
      }
      requireValue(required.every(p => used.has(p)), "required panel missing");
      for (const k of choices) requireValue(options[k].includes(view.prefs[k]), k);
      return clone(view);
    }
    validate(initial);
    function apply(view, ops) {
      let next = validate(view);
      requireValue(Array.isArray(ops) && ops.length <= 16, "operations");
      for (const op of ops) {
        requireValue(Array.isArray(op), "operation");
        const [kind, key, val, index] = op;
        if (kind === "reset" && op.length === 1) next = validate(initial);
        else if (kind === "set" && op.length === 3) {
          requireValue(choices.includes(key) && options[key].includes(val), "unsupported preference");
          next.prefs[key] = val;
        } else if ((kind === "move" && op.length === 4) || (kind === "hide" && op.length === 2)) {
          requireValue(panels.includes(key) && !(kind === "hide" && required.includes(key)), "panel");
          for (const z of zones) next.slots[z] = next.slots[z].filter(p => p !== key);
          if (kind === "move") {
            requireValue(zones.includes(val) && Number.isInteger(index) &&
              index >= 0 && index <= next.slots[val].length, "destination");
            next.slots[val].splice(index, 0, key);
          }
        } else throw Error("Unsupported view operation");
      }
      return validate(next);
    }
    function pack(view) { return {version: "view.v1", profile: id, view: validate(view)}; }
    function unpack(file) {
      exact(file, ["version", "profile", "view"]);
      requireValue(file.version === "view.v1" && file.profile === id, "incompatible profile");
      return validate(file.view);
    }
    return {initial: () => validate(initial), validate, apply, pack, unpack,
      capabilities: () => clone({id, zones, panels, required, options})};
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {create};
  else root.WorkbenchView = {create};
})(globalThis);
