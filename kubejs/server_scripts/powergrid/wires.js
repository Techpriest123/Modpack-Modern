// priority: -100
"use strict";

ServerEvents.recipes(function (event) {
	if (!global.PG_CFG.removeGTWires) return;
	var FR = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
	var order = global.PG_AWG_ORDER;
	var subs = {};
	var ids = [];

	var it = FR.ITEMS.getKeys().iterator();
	while (it.hasNext()) {
		var rl = it.next();
		if (rl.getNamespace() !== 'gtceu') continue;
		var m = rl.getPath().match(/^(.+)_(single|double|quadruple|octal|hex)_(wire|cable)$/);
		if (!m) continue;
		if (m[3] === 'cable' && !global.PG_CFG.removeGTCables) continue;
		var metal = global.PG_WIRE_PURGE[m[1]];
		if (!metal) continue;
		var tier = global.PG_GT_WIRE_TIER[m[1]] || 'lv';
		var idx = order.indexOf(global.PG_TIER_GAUGE[tier]);
		if (idx < 0) idx = order.indexOf(12);
		idx = Math.min(order.length - 1, idx + (global.PG_AMP_SHIFT[m[2]] || 0));
		var pg = global.pgWire(metal, order[idx], m[3] === 'cable');
		if (!global.pgItemExists(pg)) continue;
		var bundle = global.PG_TIER_BUNDLE[tier] || 1;
		var id = rl.toString();
		subs[id] = (bundle > 1 ? bundle + 'x ' : '') + pg;
		ids.push(id);
	}
	if (!ids.length) { console.info('[PG] wire purge: nothing to do'); return; }

	var replaced = 0, removed = 0;

	// walk JsonElements directly; getAsString() on a primitive returns the stored String (no copy)
	var scanFor = function (el, hits) {
		if (!el) return;
		if (el.isJsonArray()) {
			var arr = el.getAsJsonArray();
			for (var i = 0; i < arr.size(); i++) scanFor(arr.get(i), hits);
		} else if (el.isJsonObject()) {
			var o = el.getAsJsonObject();
			var kit = o.keySet().iterator();
			while (kit.hasNext()) {
				var v = o.get(kit.next());
				if (v.isJsonPrimitive() && v.getAsJsonPrimitive().isString()) {
					var s = v.getAsString();
					var rep = subs[s];
					if (typeof rep === 'string') hits[s] = rep;
				} else scanFor(v, hits);
			}
		}
	};

	var handle = function (r) {
		var j = r.json;
		if (!j) return;
		var hits = {};
		scanFor(j, hits);
		for (var id in hits) {
			try { if (r.replaceInput(id, hits[id])) replaced++; } catch (e) { }
			try {
				var res = r.getOriginalRecipeResult();
				if (res && !res.isEmpty() && String(res.getId()) === id) { r.remove(); removed++; }
			} catch (e2) { }
		}
	};

	event.forEachRecipe({}, handle);
	var rit = event.addedRecipes.iterator();
	while (rit.hasNext()) handle(rit.next());

	console.info('[PG] wire purge: ' + ids.length + ' ids, ' + replaced + ' inputs remapped, ' + removed + ' recipes removed');
});

ServerEvents.tags('item', function (event) {
	if (!global.PG_CFG.removeGTWires) return;
	var FR = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
	var it = FR.ITEMS.getKeys().iterator();
	while (it.hasNext()) {
		var rl = it.next();
		if (rl.getNamespace() !== 'gtceu') continue;
		var m = rl.getPath().match(/^(.+)_(single|double|quadruple|octal|hex)_(wire|cable)$/);
		if (!m || !global.PG_WIRE_PURGE[m[1]]) continue;
		event.add('c:hidden_from_recipe_viewers', rl.toString());
	}
});