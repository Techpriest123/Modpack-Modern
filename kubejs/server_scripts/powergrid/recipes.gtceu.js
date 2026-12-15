// priority: 40
"use strict";

ServerEvents.recipes(function (event) {
	if (!global.PG_CFG.gtParallels) return;
	var G = global.pgGT, P = global.pgPick;
	var LV = GTValues.VA[GTValues.LV], MV = GTValues.VA[GTValues.MV];
	var ironPlate = '#tfg:pg/plates/iron';
	var zincPlate = '#tfg:pg/plates/zinc';
	var casing = global.pgCasing('lv');
	var acid = global.pgPickFluid(global.PG_FLUID_SUBS['powergrid:acid'], 'gtceu:sulfuric_acid');
	var i, j;
	var LVc = global.pgCasing('lv'), MVc = global.pgCasing('mv'), HVc = global.pgCasing('hv'), EVc = global.pgCasing('ev');

	var metals = ['copper', 'gold', 'iron'];
	for (i = 0; i < metals.length; i++) {
		var mtl = global.PG_METALS[metals[i]];
		var wireOut = metals[i] === 'copper' ? 'powergrid:wire' : mtl.base;
		G(event, 'wiremill', 'wire/' + metals[i], { in: [mtl.plate], out: ['4x ' + wireOut], dur: 100, eu: LV });
	}

	var moltenRubber = global.pgPickFluid(['gtceu:rubber', 'gtceu:silicone_rubber'], null);
	if (moltenRubber) {
		G(event, 'assembler', 'insulated_copper_wire', {
			in: ['powergrid:wire'], fin: [Fluid.of(moltenRubber, 36)],
			out: ['powergrid:insulated_copper_wire'], dur: 60, eu: LV, circuit: 1
		});
		G(event, 'assembler', 'copper_cord', {
			in: ['2x powergrid:insulated_copper_wire'], fin: [Fluid.of(moltenRubber, 36)],
			out: ['powergrid:copper_cord'], dur: 80, eu: LV, circuit: 2
		});
	}

	var ASM = [
		['copper_coil', ['4x powergrid:wire', 'create:cardboard'], 1, 'powergrid:copper_coil'],
		['resistive_coil', ['4x powergrid:iron_wire', '#forge:rods/wooden'], 1, 'powergrid:resistive_coil'],
		['pins', ['2x #forge:nuggets/copper'], 1, 'powergrid:pins'],
		['wire_connector', ['2x #forge:nuggets/copper', 'create:andesite_alloy'], 2, 'powergrid:wire_connector'],
		['device_connector', [zincPlate, '#forge:plates/copper', 'create:andesite_alloy'], 2, 'powergrid:device_connector'],
		['fuse_holder', [ironPlate, casing, '#forge:plates/copper'], 3, '2x powergrid:fuse_holder'],
		['socket', ['#forge:plates/copper', casing, '#tfg:pg/plates/brass'], 3, 'powergrid:socket'],
		['cord_junction', [casing, 'gtceu:steel_nugget', ironPlate], 3, '3x powergrid:cord_junction'],
		['grounding_rod', ['2x #forge:rods/copper', '#forge:plates/copper'], 1, 'powergrid:grounding_rod'],
		['generator_housing', ['2x ' + ironPlate, '#forge:plates/copper', casing], 4, 'powergrid:generator_housing'],
		['generator_clutch', ['create:clutch', 'create:andesite_alloy'], 1, 'powergrid:generator_clutch'],
		['relay', ['powergrid:copper_coil', ironPlate, 'create:andesite_alloy'], 2, 'powergrid:relay'],
		['relay_dpdt', ['powergrid:copper_coil', '2x ' + ironPlate, 'create:andesite_alloy'], 3, 'powergrid:relay_dpdt'],
		['contactor', ['4x #forge:plates/copper', "gtceu:steel_ingot", 'powergrid:copper_coil', casing], 4, 'powergrid:contactor'],
		['electromagnet', ['4x powergrid:copper_coil', ironPlate, casing], 4, 'powergrid:electromagnet'],
		['heating_coil', ['2x powergrid:resistive_coil', '4x ' + ironPlate, 'powergrid:pins'], 3, 'powergrid:heating_coil'],
		['power_resistor', ['#forge:storage_blocks/coal', '2x #forge:plates/copper', casing], 3, 'powergrid:power_resistor'],
		['hv_breaker', ['4x #forge:plates/copper', 'gtceu:steel_gear', "gtceu:steel_ingot", casing], 5, 'powergrid:hv_breaker'],
		['spark_gap', ['powergrid:pins', '2x ' + ironPlate, 'create:andesite_casing'], 2, 'powergrid:spark_gap'],
		['fe_inverter', ['powergrid:electrical_gizmo', 'powergrid:copper_coil', 'powergrid:pins', 'create:cardboard'], 4, 'powergrid:fe_inverter'],
		['electric_fan', ['powergrid:electric_motor', 'greate:steel_encased_fan'], 1, 'powergrid:electric_fan'],
		['electric_pump', ['powergrid:electric_motor', 'create:fluid_pipe'], 1, 'powergrid:electric_pump'],
		['servo', ['powergrid:electric_motor', 'powergrid:electrical_gizmo', 'create:precision_mechanism'], 3, 'powergrid:servo'],
		['constant_speed_motor', ['powergrid:electric_motor', 'create:precision_mechanism'], 2, 'powergrid:constant_speed_motor'],
		['display_module', ['create:andesite_alloy', 'powergrid:copper_coil', '2x ' + ironPlate, 'minecraft:paper'], 3, 'powergrid:display_module'],
		['modular_display', ['3x powergrid:pins', casing, ironPlate], 3, 'powergrid:modular_display'],
		['energy_meter', ['4x greate:steel_cogwheel', 'powergrid:pins', 'create:display_board', casing], 4, 'powergrid:energy_meter'],
		['redstone_converter', [casing, 'minecraft:comparator', 'powergrid:pins'], 2, 'powergrid:redstone_converter'],
		['lv_switch', ['minecraft:lever', 'powergrid:pins', casing], 1, 'powergrid:lv_switch'],
		['lv_button', ['#minecraft:buttons', 'powergrid:pins', casing], 1, 'powergrid:lv_button'],
		['mv_switch', ['minecraft:lever', '#forge:plates/copper', casing], 1, 'powergrid:mv_switch']
	];
	for (i = 0; i < ASM.length; i++) {
		var asmRow = ASM[i], asmIn = [], asmOk = true;
		for (j = 0; j < asmRow[1].length; j++) {
			if (!global.pgValidId(asmRow[1][j])) { asmOk = false; break; }
			asmIn.push(asmRow[1][j]);
		}
		if (!asmOk) continue;
		G(event, 'assembler', 'asm/' + asmRow[0], { in: asmIn, out: [asmRow[3]], circuit: asmRow[2], dur: 100, eu: LV });
	}

	var TUBES = [
		['triode', ['create:polished_rose_quartz', '#forge:dusts/glowstone', ironPlate]],
		['pentode', ['powergrid:triode', '#forge:gems/amethyst', ironPlate]],
		['vfet', ['#forge:plates/copper', 'create:polished_rose_quartz', ironPlate]],
		['regulator_tube', ['#forge:gems/amethyst', '#forge:dusts/glowstone', ironPlate]],
		['barretter_tube', ['#forge:gems/quartz', 'powergrid:iron_wire', ironPlate]],
		['neon_bulb', ['#forge:glass', '#forge:dusts/glowstone', ironPlate]],
		['thyratron', ['powergrid:heavy_wire_connector', 'minecraft:ender_pearl', ironPlate]],
		['lv_light_bulb', ['3x #forge:glass_panes', '#minecraft:coals', ironPlate]],
		['factory_light', [ironPlate, 'gtceu_steel_ingot', '#forge:glass_panes']],
		['light_fixture', [ironPlate, zincPlate, 'powergrid:pins']],
		['growth_lamp', ['4x #forge:glass_panes', '#forge:gems/quartz', 'powergrid:iron_wire', ironPlate]]
	];
	for (i = 0; i < TUBES.length; i++) {
		var tRow = TUBES[i], tOut = 'powergrid:' + tRow[0], tIn = [], tOk = true;
		for (j = 0; j < tRow[1].length; j++) {
			if (!global.pgValidId(tRow[1][j])) { tOk = false; break; }
			tIn.push(tRow[1][j]);
		}
		if (!tOk) continue;
		G(event, 'assembler', 'tube/' + tRow[0], { in: tIn, out: [tOut], circuit: 2, dur: 80, eu: LV });
	}

	G(event, 'chemical_bath', 'etch_circuit', {
		in: ['powergrid:unetched_circuit'], fin: [Fluid.of(acid, 100)],
		out: ['powergrid:incomplete_circuit'], dur: 200, eu: MV
	});
	G(event, 'forming_press', 'transformer_core', {
		in: ['6x ' + ironPlate, 'create:shaft'], out: ['powergrid:transformer_core'], dur: 200, eu: MV, circuit: 1
	});
});