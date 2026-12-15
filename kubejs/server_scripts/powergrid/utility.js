// priority: 1000
"use strict";

var PG_RL = Java.loadClass('net.minecraft.resources.ResourceLocation');
var PG_FR = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');

global.PG_UNRESOLVED = {};
global.PG_ITEM_CACHE = {};
global.PG_FLUID_CACHE = {};

global.pgItemExists = function (id) {
	if (Object.prototype.hasOwnProperty.call(global.PG_ITEM_CACHE, id)) return global.PG_ITEM_CACHE[id];
	var ok;
	try {
		ok = PG_FR.ITEMS.containsKey(new PG_RL(id));
		global.PG_ITEM_CACHE[id] = ok;
	} catch (e) {
		var s = String(e);
		if (s.indexOf('OutOfMemory') >= 0 || s.indexOf('heap space') >= 0) {
			console.error('[PG] heap pressure while checking item ' + id + ' - raise -Xmx');
			return false; // transient: do NOT cache
		}
		global.PG_ITEM_CACHE[id] = false;
		ok = false;
	}
	return ok;
};

global.pgFluidExists = function (id) {
	if (Object.prototype.hasOwnProperty.call(global.PG_FLUID_CACHE, id)) return global.PG_FLUID_CACHE[id];
	var ok;
	try {
		ok = PG_FR.FLUIDS.containsKey(new PG_RL(id));
		global.PG_FLUID_CACHE[id] = ok;
	} catch (e) {
		var s = String(e);
		if (s.indexOf('OutOfMemory') >= 0 || s.indexOf('heap space') >= 0) return false;
		global.PG_FLUID_CACHE[id] = false;
		ok = false;
	}
	return ok;
};

/** Registry tags are not bound during ServerEvents.recipes - assume all tags exist. */
global.pgHas = function (id) {
	if (!id) return false;
	return id.charAt(0) === '#' ? true : global.pgItemExists(id);
};
global.pgValidId = function (s) {
	if (!s || typeof s !== 'string') return false;
	return global.pgHas(s.replace(/^\d+x\s*/, ''));
};

global.pgPick = function (candidates, fallback) {
	var list = typeof candidates === 'string' ? [candidates] : candidates;
	if (!list) return fallback === undefined ? null : fallback;
	for (var i = 0; i < list.length; i++) {
		if (list[i] && global.pgHas(list[i])) return list[i];
	}
	var key = list.join(' | ');
	if (!global.PG_UNRESOLVED[key]) {
		global.PG_UNRESOLVED[key] = true;
		console.warn('[PG] UNRESOLVED: ' + key);
	}
	return fallback === undefined ? null : fallback;
};
global.pgPickFluid = function (candidates, fallback) {
	var list = typeof candidates === 'string' ? [candidates] : candidates;
	for (var i = 0; i < list.length; i++) if (global.pgFluidExists(list[i])) return list[i];
	return fallback === undefined ? null : fallback;
};

global.pgReplace = function (event, filter, from, to) {
	if (!from || !to) return;
	try { event.replaceInput(filter, from, to); } catch (e) { }
};

global.pgWire = function (metal, gauge, insulated) {
	var m = global.PG_METALS[metal];
	if (gauge === 12 && !insulated && m.base) return m.base;
	if (gauge === 12 && insulated && m.insBase) return m.insBase;
	return 'powerplantgrid:' + (insulated ? 'insulated_' : '') + m.stem + '_wire_' + gauge + 'awg';
};
global.pgAwg = function (g) {
	for (var i = 0; i < global.PG_AWG.length; i++) if (global.PG_AWG[i].g === g) return global.PG_AWG[i];
	return null;
};
global.pgRubberMb = function (ins) { return Math.max(5, Math.round(ins * 144)); };

global.pgEachRecipe = function (event, mod, cb) {
	var filter = { mod: mod };
	if (typeof event.forEachRecipe === 'function') { event.forEachRecipe(filter, cb); return; }
	var it = event.findRecipes(filter).iterator();
	while (it.hasNext()) cb(it.next());
};

/** Walk a Java JsonElement tree (recipe.json). `!el` avoids Rhino shallowEq on Java objects. */
global.pgWalk = function (el, fn, path) {
	if (!el) return;
	var p = path || '';
	if (el.isJsonArray()) {
		var arr = el.getAsJsonArray();
		for (var ai = 0; ai < arr.size(); ai++) global.pgWalk(arr.get(ai), fn, p + '[]');
	} else if (el.isJsonObject()) {
		var obj = el.getAsJsonObject();
		fn(obj, p);
		var keys = obj.keySet().toArray();
		for (var ki = 0; ki < keys.length; ki++) global.pgWalk(obj.get(keys[ki]), fn, p + '.' + keys[ki]);
	}
};

global.pgSubstitute = function (recipe) {
	if (!recipe.json) return;
	var pgKeep = global.PG_CFG.restoreCircuitComponents;
	var pgResolve = function (id) {
		if (pgKeep && (id === 'powergrid:resistor' || id === 'powergrid:diode' || id === 'powergrid:capacitor')) return null;
		var e = global.PG_SUBS[id];
		return e ? global.pgPick(e) : null;
	};
	var pgDirty = false;
	global.pgWalk(recipe.json, function (obj, path) {
		var isResult = path.indexOf('result') >= 0;
		var fields = ['item', 'tag'];
		for (var fi = 0; fi < fields.length; fi++) {
			var field = fields[fi];
			if (!obj.has(field) || !obj.get(field).isJsonPrimitive()) continue;
			var rawVal = obj.get(field).getAsString();
			var lookupKey = field === 'tag' ? '#' + rawVal : rawVal;
			var mapped = pgResolve(lookupKey);
			if (!mapped || mapped === lookupKey) continue;
			if (mapped.charAt(0) === '#') {
				if (isResult) continue;
				obj.remove('item'); obj.remove('tag'); obj.addProperty('tag', mapped.substring(1));
			} else {
				obj.remove('tag'); obj.addProperty('item', mapped);
			}
			pgDirty = true;
		}
		if (obj.has('fluid') && obj.get('fluid').isJsonPrimitive()) {
			var fe = global.PG_FLUID_SUBS[obj.get('fluid').getAsString()];
			if (fe) {
				var fm = global.pgPickFluid(fe);
				if (fm) { obj.addProperty('fluid', fm); pgDirty = true; }
			}
		}
		if (obj.has('result') && obj.get('result').isJsonPrimitive()) {
			var rm = pgResolve(obj.get('result').getAsString());
			if (rm && rm.charAt(0) !== '#') { obj.addProperty('result', rm); pgDirty = true; }
		}
	});
	if (pgDirty) recipe.save();
};

global.pgGT = function (event, type, id, cfg) {
	var i;
	if (cfg.in) for (i = 0; i < cfg.in.length; i++) {
		if (!global.pgValidId(cfg.in[i])) { console.warn('[PG] skip gt ' + id + ' (input ' + cfg.in[i] + ')'); return null; }
	}
	if (cfg.out) for (i = 0; i < cfg.out.length; i++) {
		if (!global.pgValidId(cfg.out[i])) { console.warn('[PG] skip gt ' + id + ' (output ' + cfg.out[i] + ')'); return null; }
	}
	var rid = 'tfg:pg/' + id;
	var r;
	switch (type) {
		case 'assembler':        r = event.recipes.gtceu.assembler(rid); break;
		case 'wiremill':         r = event.recipes.gtceu.wiremill(rid); break;
		case 'bender':           r = event.recipes.gtceu.bender(rid); break;
		case 'cutter':           r = event.recipes.gtceu.cutter(rid); break;
		case 'mixer':            r = event.recipes.gtceu.mixer(rid); break;
		case 'alloy_smelter':    r = event.recipes.gtceu.alloy_smelter(rid); break;
		case 'chemical_reactor': r = event.recipes.gtceu.chemical_reactor(rid); break;
		case 'chemical_bath':    r = event.recipes.gtceu.chemical_bath(rid); break;
		case 'electrolyzer':     r = event.recipes.gtceu.electrolyzer(rid); break;
		case 'extractor':        r = event.recipes.gtceu.extractor(rid); break;
		case 'fluid_solidifier': r = event.recipes.gtceu.fluid_solidifier(rid); break;
		case 'macerator':        r = event.recipes.gtceu.macerator(rid); break;
		case 'compressor':       r = event.recipes.gtceu.compressor(rid); break;
		case 'forge_hammer':     r = event.recipes.gtceu.forge_hammer(rid); break;
		case 'forming_press':    r = event.recipes.gtceu.forming_press(rid); break;
		default: return null;
	}
	if (cfg.in) r.itemInputs(cfg.in);
	if (cfg.out) r.itemOutputs(cfg.out);
	if (cfg.fin) r.inputFluids(cfg.fin);
	if (cfg.fout) r.outputFluids(cfg.fout);
	if (cfg.nc) r.notConsumable(cfg.nc);
	if (cfg.circuit !== undefined && cfg.circuit !== null) r.circuit(cfg.circuit);
	r.duration(cfg.dur || 100).EUt(cfg.eu || GTValues.VA[GTValues.LV]);
	return r;
};

global.pgKeyOk = function (key) {
	for (var k in key) {
		var v = key[k];
		var list = Array.isArray(v) ? v : [v];
		var ok = false;
		for (var i = 0; i < list.length; i++) if (global.pgValidId(list[i])) { ok = true; break; }
		if (!ok) return false;
	}
	return true;
};
global.pgShaped = function (event, out, pattern, key, id) {
	if (!global.pgValidId(out) || !global.pgKeyOk(key)) { console.warn('[PG] skip shaped ' + id); return null; }
	return event.shaped(out, pattern, key).id(id);
};
global.pgShapedGT = function (event, out, pattern, key, id) {
	if (!global.pgValidId(out) || !global.pgKeyOk(key)) { console.warn('[PG] skip gt-shaped ' + id); return null; }
	return event.recipes.gtceu.shaped(out, pattern, key).addMaterialInfo().id(id);
};
global.pgShapeless = function (event, out, inputs, id) {
	if (!global.pgValidId(out)) { console.warn('[PG] skip shapeless ' + id); return null; }
	for (var i = 0; i < inputs.length; i++) {
		if (!global.pgValidId(inputs[i])) { console.warn('[PG] skip shapeless ' + id + ' (' + inputs[i] + ')'); return null; }
	}
	return event.shapeless(out, inputs).id(id);
};

global.pgHeat = function (event, input, temp, output, id) {
	if (!input || !output) return null;
	return event.recipes.tfc.heating(input, temp).resultItem(output).id('tfg:pg/heating/' + id);
};

/** Only plain JS objects/arrays are traversed - Java objects are never touched. */
global.pgJsKind = function (node) {
	try { return Object.prototype.toString.call(node); } catch (e) { return ''; }
};

global.pgJson = function (event, json, id) {
	var normalize = function (node) {
		var kind = global.pgJsKind(node);
		if (kind === '[object Array]') {
			for (var i = 0; i < node.length; i++) normalize(node[i]);
			return;
		}
		if (kind !== '[object Object]') return;
		if (typeof node.item === 'string' && node.item.charAt(0) === '#') {
			node.tag = node.item.substring(1);
			delete node.item;
		}
		for (var k in node) {
			if (Object.prototype.hasOwnProperty.call(node, k)) normalize(node[k]);
		}
	};
	normalize(json);

	var bad = [];
	var scan = function (node, path) {
		var kind = global.pgJsKind(node);
		if (kind === '[object Array]') {
			for (var i = 0; i < node.length; i++) scan(node[i], path + '[' + i + ']');
			return;
		}
		if (kind !== '[object Object]') return;
		for (var k in node) {
			if (!Object.prototype.hasOwnProperty.call(node, k)) continue;
			var v = node[k];
			if (k === 'item' || k === 'tag' || k === 'fluid' || k === 'result' || k === 'type') {
				if (v === null || v === undefined) bad.push(path + '.' + k);
				else if (k === 'item' && typeof v === 'string' && v.charAt(0) !== '#' && !global.pgItemExists(v)) bad.push(path + '.' + k + '=' + v);
			}
			scan(v, path + '.' + k);
		}
	};
	scan(json, '');
	if (bad.length) { console.warn('[PG] SKIPPED ' + (id || json.type) + ' -> ' + bad.join(', ')); return null; }
	var r = event.custom(json);
	if (id) r.id(id);
	return r;
};

global.PG_CASING_CACHE = {};
global.pgCasing = function (tier) {
	var t = String(tier).toLowerCase();
	if (global.PG_CASING_CACHE[t]) return global.PG_CASING_CACHE[t];
	var pick = global.pgPick([
		'gtceu:' + t + '_machine_casing',
		'gtceu:' + t + '_machine_hull',
		'create:brass_casing',
		'create:andesite_casing'
	], 'create:andesite_casing');
	global.PG_CASING_CACHE[t] = pick;
	console.info('[PG] casing ' + t + ' -> ' + pick);
	return pick;
};