// priority: 80
"use strict";

ServerEvents.recipes(function (event) {
	// porcelain firing must be converted BEFORE removal
	var seen = {};
	var types = ['minecraft:blasting', 'minecraft:smelting'];
	for (var t = 0; t < types.length; t++) {
		event.forEachRecipe({ mod: 'powerplantgrid', type: types[t] }, function (r) {
			var j = r.json;
			if (!j || !j.has('ingredient') || !j.has('result')) return;
			var ing = j.getAsJsonObject('ingredient');
			var input = ing.has('item') ? ing.get('item').getAsString()
				: (ing.has('tag') ? '#' + ing.get('tag').getAsString() : null);
			var res = j.get('result');
			var output = res.isJsonPrimitive() ? res.getAsString() : null;
			if (!input || !output || seen[output]) return;
			seen[output] = true;
			var temp = output.indexOf('glass') >= 0 ? global.PG_CFG.glassTemp : global.PG_CFG.porcelainTemp;
			global.pgHeat(event, input, temp, output, output.split(':')[1]);
		});
	}
	event.remove({ mod: 'powerplantgrid', type: 'minecraft:blasting' });
	event.remove({ mod: 'powerplantgrid', type: 'minecraft:smelting' });

	// magnet + magnetizer are cut from the pack
	event.remove({ type: 'powergrid:magnetization' });

	var killed = [
		'powergrid:zinc_sheet', 'powergrid:magnet', 'powergrid:empty_circuit', 'powergrid:acid_bucket',
		'powergrid:conductive_casing', 'powergrid:copper_plating', 'powergrid:copper_plating_stairs',
		'powergrid:copper_plating_slab',
		'powerplantgrid:rubber', 'powerplantgrid:rubber_sheet', 'powerplantgrid:rubber_planks',
		'powerplantgrid:rubber_wood', 'powerplantgrid:stripped_rubber_wood', 'powerplantgrid:sulfur_dust',
		'powerplantgrid:tree_tap', 'powerplantgrid:copper_rod', 'powerplantgrid:gold_rod', 'powerplantgrid:iron_rod',
		'powerplantgrid:electrolyzer', 'powerplantgrid:wire_mill', 'powerplantgrid:rolling_mill'
	];
	if (!global.PG_CFG.restoreCircuitComponents) killed.push('powergrid:resistor', 'powergrid:diode', 'powergrid:capacitor');
	for (var k = 0; k < killed.length; k++) event.remove({ output: killed[k] });

	event.remove({ type: 'powerplantgrid:wire_drawing' });
	event.remove({ type: 'powerplantgrid:rolling' });
	event.remove({ type: 'powerplantgrid:electrolysis' });

	var gone = [
		'powergrid:mixing/acid',
		'powergrid:pressing/zinc_sheet',
		'powergrid:item_application/conductive_casing',
		'powergrid:deploying/copper_plating',
		'powergrid:copper_plating_slab_from_copper_plating_stonecutting',
		'powergrid:copper_plating_stairs_from_copper_plating_stonecutting',
		'powergrid:crafting/insulated_copper_wire',
		'powergrid:crafting/copper_cord',
		'powergrid:cutting/empty_circuit_slabs',
		'powerplantgrid:mixing/rubber',
		'powerplantgrid:mixing/sulfuric_acid',
		'powerplantgrid:mixing/hydrogen_fluoride',
		'powerplantgrid:compacting/latex_from_rubber_log',
		'powerplantgrid:compacting/latex_from_rubber_wood',
		'powerplantgrid:crushing/sulfur_from_coal',
		'powerplantgrid:milling/sulfur_from_netherrack',
		'powerplantgrid:pressing/rubber_sheet',
		'gtcables:assembler/assemble_connectors_from_iron'
	];
	for (var g = 0; g < gone.length; g++) event.remove({ id: gone[g] });
});