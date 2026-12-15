// priority: 60
"use strict";

// A. generic TFG material pass
ServerEvents.recipes(function (event) {
	var mods = ['powergrid', 'powerplantgrid'];
	for (var i = 0; i < mods.length; i++) {
		global.pgEachRecipe(event, mods[i], function (r) { global.pgSubstitute(r); });
	}
});

// B. hand-tuned PG recipes (no magnet / magnetizer anywhere)
ServerEvents.recipes(function (event) {
	if (!global.PG_CFG.createParallels) return;
	var P = global.pgPick, J = global.pgJson, G = global.pgGT;
	var ironPlate = '#tfg:pg/plates/iron', ironNugget = '#tfg:pg/nuggets/iron';
	var cuPlate = '#forge:plates/copper';
	var zinc = P(global.PG_ZINC_PLATE.concat(['#tfg:pg/plates/zinc']), '#tfg:pg/plates/zinc');
	var casing = global.pgCasing('lv');
	var foil = P(['#tfg:rubber_foils', '#tfg:pg/rubber'], '#tfg:pg/rubber');
	var board = P(['gtceu:coated_circuit_board', 'gtceu:phenolic_circuit_board'], 'gtceu:coated_circuit_board');
	var paper = P(['create:cardboard', 'minecraft:paper'], 'minecraft:paper');
	var compass = P(['firmaciv:firmaciv_compass', 'minecraft:compass'], 'minecraft:compass');
	var rose = P(['create:polished_rose_quartz'], 'create:polished_rose_quartz');
	var dough = P(['create:dough', 'tfg:dough', 'gtceu:dough'], 'minecraft:bread');
	var alloy = P(['create:andesite_alloy'], 'create:andesite_alloy');
	var acid = global.pgPickFluid(global.PG_FLUID_SUBS['powergrid:acid'], 'gtceu:sulfuric_acid');
	var magnet = P(global.PG_MAGNET, '#forge:ingots/steel');
	var i;
	var S = global.pgShaped, SG = global.pgShapedGT, SL = global.pgShapeless;
	var LVc = global.PG_CASING_LV, MVc = global.PG_CASING_MV, HVc = global.PG_CASING_HV, EVc = global.PG_CASING_EV;
	var stIngot = 'gtceu:steel_ingot', stPlate = '#forge:plates/steel', stRod = '#forge:rods/steel',
		stNugget = '#forge:nuggets/steel', stGear = '#forge:gears/steel', stScrew = '#forge:screws/steel';
	var glassTube = P(['gtceu:vacuum_tube', 'gtceu:glass_tube'], 'gtceu:glass_tube');
	var envelope = P(['gtceu:glass_tube'], 'gtceu:glass_tube');
	var vacuum = global.pgPickFluid(['tfg:vacuum', 'gtceu:vacuum'], null);
	var neon = global.pgPickFluid(['gtceu:neon'], null);
	var argon = global.pgPickFluid(['gtceu:argon', 'gtceu:nitrogen'], null);
	var hydrogen = global.pgPickFluid(['gtceu:hydrogen'], null);
	var LV = GTValues.VA[GTValues.LV], MV = GTValues.VA[GTValues.MV], HV = GTValues.VA[GTValues.HV];

	var metals = ['copper', 'gold', 'iron'];
	for (i = 0; i < metals.length; i++) {
		var mm = global.PG_METALS[metals[i]];
		var wout = metals[i] === 'copper' ? 'powergrid:wire' : mm.base;
		event.remove({ id: 'powergrid:cutting/' + (metals[i] === 'gold' ? 'gold' : metals[i]) + '_wire_cutting' });
		J(event, {
			type: 'create:cutting', ingredients: [{ tag: mm.plate.substring(1) }],
			processingTime: 50, results: [{ item: wout, count: 4 }]
		}, 'tfg:pg/cutting/' + metals[i] + '_wire');
	}

	J(event, {
		type: 'create:deploying',
		ingredients: [{ item: 'powergrid:wire' }, { tag: 'tfg:rubber_foils' }],
		results: [{ item: 'powergrid:insulated_copper_wire' }]
	}, 'tfg:pg/deploying/insulated_copper_wire');
	SL(event, 'powergrid:insulated_copper_wire', ['powergrid:wire', foil], 'tfg:pg/shapeless/insulated_copper_wire');
	SL(event, 'powergrid:copper_cord', ['powergrid:insulated_copper_wire', 'powergrid:insulated_copper_wire', foil], 'tfg:pg/shapeless/copper_cord');

	event.remove({ id: 'powergrid:crafting/copper_coil' });
	S(event, 'powergrid:copper_coil', [' WC', 'WSW', 'CW '], { W: 'powergrid:wire', C: paper, S: '#forge:rods/wooden' }, 'tfg:pg/shaped/copper_coil');

	event.remove({ id: 'powergrid:crafting/resistive_coil' });
	SL(event, 'powergrid:resistive_coil',
		['powergrid:iron_wire', 'powergrid:iron_wire', 'powergrid:iron_wire', 'powergrid:iron_wire', '#forge:rods/wooden'],
		'tfg:pg/shapeless/resistive_coil');

	event.remove({ id: 'powergrid:crafting/wire_connector' });
	SG(event, 'powergrid:wire_connector', [' C ', 'CAC'], { C: '#forge:nuggets/copper', A: alloy }, 'tfg:pg/shaped/wire_connector');

	event.remove({ id: 'powergrid:crafting/heavy_wire_connector' });
	SG(event, 'powergrid:heavy_wire_connector', [' I ', 'ITI', ' T '], {
		I: ironNugget, T: P(['powerplantgrid:insulator_1kv_a', 'tfc:ceramic/fire_brick', 'minecraft:terracotta'], 'minecraft:terracotta')
	}, 'tfg:pg/shaped/heavy_wire_connector');

	event.remove({ id: 'powergrid:crafting/fuse_holder' });
	SG(event, '2x powergrid:fuse_holder', ['I', 'E', 'C'], { I: ironPlate, E: casing, C: cuPlate }, 'tfg:pg/shaped/fuse_holder');

	event.remove({ id: 'powergrid:crafting/pins' });
	SL(event, 'powergrid:pins', ['#forge:nuggets/copper', '#forge:nuggets/copper'], 'tfg:pg/shapeless/pins');

	event.remove({ id: 'powergrid:crafting/grounding_rod' });
	SG(event, 'powergrid:grounding_rod', ['P', 'I', 'I'], { P: cuPlate, I: '#forge:rods/copper' }, 'tfg:pg/shaped/grounding_rod');

	event.remove({ id: 'powergrid:crafting/wire_cutter' });
	SG(event, 'powergrid:wire_cutter', ['IS', ' I'], { I: ironPlate, S: '#forge:tools/screwdrivers' }, 'tfg:pg/shaped/wire_cutter');

	event.remove({ id: 'powergrid:crafting/voltage_gauge' });
	S(event, 'powergrid:voltage_gauge', ['C', 'c', 'A'], { C: compass, c: 'powergrid:copper_coil', A: casing }, 'tfg:pg/shaped/voltage_gauge');

	event.remove({ id: 'powergrid:crafting/multimeter' });
	S(event, 'powergrid:multimeter', ['WGW', 'CEV'], {
		W: 'powergrid:wire', G: 'powergrid:electrical_gizmo', C: 'powergrid:current_gauge', E: casing, V: 'powergrid:voltage_gauge'
	}, 'tfg:pg/shaped/multimeter');

	event.remove({ id: 'powergrid:crafting/thermometer' });
	S(event, 'powergrid:thermometer', [' R ', 'CSI'], { R: compass, C: cuPlate, S: 'powergrid:resistive_coil', I: ironPlate }, 'tfg:pg/shaped/thermometer');

	event.remove({ id: 'powergrid:mechanical_crafting/electric_motor' });
	J(event, {
		type: 'create:mechanical_crafting', acceptMirrored: true,
		pattern: [' ICI ', 'CMSMC', ' ICI ', '  E  '],
		key: {
			I: { tag: 'gtceu:steel_plate' }, C: { item: 'powergrid:copper_coil' },
			M: (magnet.charAt(0) === '#' ? { tag: magnet.substring(1) } : { item: magnet }),
		},
		result: { item: 'powergrid:electric_motor' }
	}, 'tfg:pg/mech/electric_motor');

	var batteryResults = [{ item: 'powergrid:battery', chance: 100.0 }, { item: casing, chance: 5.0 }];
	var cuJunk = P(['create:copper_sheet', 'gtceu:copper_plate']);
	var znJunk = P(global.PG_ZINC_PLATE);
	if (cuJunk) batteryResults.push({ item: cuJunk, chance: 2.0 });
	if (znJunk) batteryResults.push({ item: znJunk, chance: 2.0 });
	event.remove({ id: 'powergrid:sequenced_assembly/battery' });
	J(event, {
		type: 'create:sequenced_assembly',
		ingredient: { item: casing },
		transitionalItem: { item: 'powergrid:incomplete_battery' },
		loops: 3,
		sequence: [
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_battery' }, { tag: 'forge:plates/copper' }], results: [{ item: 'powergrid:incomplete_battery' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_battery' }, { tag: 'tfg:pg/plates/zinc' }], results: [{ item: 'powergrid:incomplete_battery' }] },
			{ type: 'create:filling', ingredients: [{ item: 'powergrid:incomplete_battery' }, { fluid: acid, amount: 250 }], results: [{ item: 'powergrid:incomplete_battery' }] }
		],
		results: batteryResults
	}, 'tfg:pg/seq/battery');

	event.remove({ id: 'powergrid:sequenced_assembly/unetched_circuit_board' });
	J(event, {
		type: 'create:sequenced_assembly',
		ingredient: { item: 'powergrid:circuit_schematic' },
		transitionalItem: { item: 'powergrid:incomplete_unetched_circuit' },
		loops: 2,
		sequence: [
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_unetched_circuit' }, { item: board }], results: [{ item: 'powergrid:incomplete_unetched_circuit' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_unetched_circuit' }, { item: dough }], results: [{ item: 'powergrid:incomplete_unetched_circuit' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_unetched_circuit' }, { tag: 'forge:plates/copper' }], results: [{ item: 'powergrid:incomplete_unetched_circuit' }] },
			{ type: 'create:pressing', ingredients: [{ item: 'powergrid:incomplete_unetched_circuit' }], results: [{ item: 'powergrid:incomplete_unetched_circuit' }] }
		],
		results: [{ item: 'powergrid:unetched_circuit', chance: 100.0 }]
	}, 'tfg:pg/seq/unetched_circuit');

	event.remove({ id: 'powergrid:mixing/etched_circuit_board' });
	J(event, {
		type: 'create:mixing', heatRequirement: 'heated',
		ingredients: [{ item: 'powergrid:unetched_circuit' }, { fluid: acid, amount: 250 }],
		results: [{ item: 'powergrid:incomplete_circuit' }]
	}, 'tfg:pg/mixing/etched_circuit');

	if (global.PG_CFG.restoreCircuitComponents) {
		SL(event, 'powergrid:resistor', ['powergrid:resistive_coil', '#minecraft:coals'], 'tfg:pg/shapeless/resistor');
		S(event, 'powergrid:diode', ['RC'], { R: rose, C: cuPlate }, 'tfg:pg/shaped/diode');
		S(event, 'powergrid:capacitor', [' I ', 'ZPC', ' I '], {
			I: ironPlate, Z: zinc, P: 'minecraft:paper', C: cuPlate
		}, 'tfg:pg/shaped/capacitor');
	}

	// meters & displays
	event.remove({ id: 'powergrid:crafting/energy_meter' });
	S(event, 'powergrid:energy_meter', ['CPC', 'CDC', 'CAC'], {
		C: 'create:cogwheel', P: 'powergrid:pins',
		D: P(['create:display_board', 'gtceu:computer_monitor_cover'], 'gtceu:computer_monitor_cover'), A: LVc
	}, 'tfg:pg/shaped/energy_meter');
	G(event, 'assembler', 'energy_meter', {
		in: ['4x create:cogwheel', 'powergrid:pins', P(['create:display_board', 'gtceu:computer_monitor_cover'], 'gtceu:computer_monitor_cover'), LVc],
		out: ['powergrid:energy_meter'], circuit: 4, dur: 200, eu: LV
	});

	event.remove({ id: 'powergrid:crafting/display_module' });
	S(event, 'powergrid:display_module', [' A ', 'ICI', ' P '], {
		A: stPlate, I: stPlate, C: 'powergrid:copper_coil', P: 'minecraft:paper'
	}, 'tfg:pg/shaped/display_module');
	G(event, 'assembler', 'display_module', {
		in: ['powergrid:copper_coil', '3x ' + stPlate, 'minecraft:paper'],
		out: ['powergrid:display_module'], circuit: 3, dur: 100, eu: LV
	});

	// generator drivetrain
	event.remove({ id: 'powergrid:mechanical_crafting/generator_induction_rotor' });
	J(event, {
		type: 'create:mechanical_crafting', acceptMirrored: true,
		pattern: ['AMA', 'MSM', 'AMA'],
		key: { A: { item: stIngot }, M: { item: 'powergrid:copper_coil' }, S: { item: 'create:shaft' } },
		result: { item: 'powergrid:generator_induction_rotor' }
	}, 'tfg:pg/mech/generator_induction_rotor');
	G(event, 'assembler', 'generator_induction_rotor', {
		in: ['4x ' + stIngot, '4x powergrid:copper_coil', 'create:shaft'],
		out: ['powergrid:generator_induction_rotor'], circuit: 3, dur: 200, eu: MV
	});

	event.remove({ id: 'powergrid:mechanical_crafting/generator_large_induction_rotor' });
	J(event, {
		type: 'create:mechanical_crafting', acceptMirrored: true,
		pattern: ['  I  ', ' AMA ', 'IMRMI', ' AMA ', '  I  '],
		key: {
			I: { tag: 'forge:plates/steel' }, A: { item: stIngot },
			M: { item: 'powergrid:copper_coil' }, R: { item: 'powergrid:generator_induction_rotor' }
		},
		result: { item: 'powergrid:generator_large_induction_rotor' }
	}, 'tfg:pg/mech/generator_large_induction_rotor');
	G(event, 'assembler', 'generator_large_induction_rotor', {
		in: ['4x ' + stPlate, '4x ' + stIngot, '4x powergrid:copper_coil', 'powergrid:generator_induction_rotor'],
		out: ['powergrid:generator_large_induction_rotor'], circuit: 4, dur: 400, eu: MV
	});

	event.remove({ id: 'powergrid:mechanical_crafting/generator_commutator' });
	event.remove({ id: 'tfg:pg/mech/generator_commutator' });
	J(event, {
		type: 'create:mechanical_crafting', acceptMirrored: true,
		pattern: [' P ', 'GMG', 'ASA', ' C '],
		key: {
			P: { item: 'powergrid:pins' }, G: { tag: 'minecraft:coals' }, M: { tag: 'forge:plates/copper' },
			A: { tag: 'forge:rods/steel' }, S: { item: 'create:shaft' }, C: { item: 'create:andesite_casing' }
		},
		result: { item: 'powergrid:generator_commutator' }
	}, 'tfg:pg/mech/generator_commutator');

	event.remove({ id: 'powergrid:crafting/generator_clutch' });
	SL(event, 'powergrid:generator_clutch', ['create:clutch', stIngot], 'tfg:pg/shapeless/generator_clutch');
	G(event, 'assembler', 'generator_clutch', { in: ['create:clutch', stIngot], out: ['powergrid:generator_clutch'], circuit: 1, dur: 100, eu: LV });

	// switches / lighting
	event.remove({ id: 'powergrid:crafting/lv_button' });
	SL(event, 'powergrid:lv_button', ['minecraft:stone_button', 'powergrid:pins', LVc], 'tfg:pg/shapeless/lv_button');

	event.remove({ id: 'powergrid:crafting/factory_light' });
	S(event, 'powergrid:factory_light', ['I', 'C', 'G'], { I: stPlate, C: stIngot, G: '#forge:glass_panes' }, 'tfg:pg/shaped/factory_light');

	event.remove({ id: 'powergrid:crafting/electric_fan' });
	SL(event, 'powergrid:electric_fan', ['powergrid:electric_motor', 'create:encased_fan'], 'tfg:pg/shapeless/electric_fan');
	G(event, 'assembler', 'electric_fan', { in: ['powergrid:electric_motor', 'create:encased_fan'], out: ['powergrid:electric_fan'], circuit: 1, dur: 100, eu: LV });

	// connectors / passive components
	event.remove({ id: 'powergrid:crafting/device_connector' });
	S(event, 'powergrid:device_connector', [' Z ', 'CAC'], {
		Z: '#tfg:pg/plates/zinc', C: '#forge:plates/copper', A: stIngot
	}, 'tfg:pg/shaped/device_connector');

	event.remove({ id: 'powergrid:crafting/alarm_bell' });
	S(event, 'powergrid:alarm_bell', [' B ', 'BAB', ' CI'], {
		B: '#tfg:pg/plates/brass', A: stIngot, C: 'powergrid:copper_coil', I: stPlate
	}, 'tfg:pg/shaped/alarm_bell');

	event.remove({ id: 'powergrid:crafting/relay' });
	SL(event, 'powergrid:relay', ['powergrid:copper_coil', stPlate, stIngot], 'tfg:pg/shapeless/relay');
	G(event, 'assembler', 'relay', { in: ['powergrid:copper_coil', stPlate, stIngot], out: ['powergrid:relay'], circuit: 2, dur: 100, eu: LV });

	event.remove({ id: 'powergrid:crafting/relay_dpdt' });
	SL(event, 'powergrid:relay_dpdt', ['powergrid:copper_coil', stPlate, stPlate, stIngot], 'tfg:pg/shapeless/relay_dpdt');
	G(event, 'assembler', 'relay_dpdt', { in: ['powergrid:copper_coil', '2x ' + stPlate, stIngot], out: ['powergrid:relay_dpdt'], circuit: 3, dur: 120, eu: LV });

	event.remove({ id: 'powergrid:crafting/potentiometer' });
	S(event, 'powergrid:potentiometer', ['A', 'N', 'C'], { A: stIngot, N: '#forge:nuggets/copper', C: '#minecraft:coals' }, 'tfg:pg/shaped/potentiometer');

	event.remove({ id: 'powergrid:crafting/rheostat' });
	S(event, 'powergrid:rheostat', ['CS ', 'WWW', 'WEW'], {
		C: '#minecraft:coals', S: 'greate:steel_shaft', W: 'powergrid:resistive_coil', E: LVc
	}, 'tfg:pg/shaped/rheostat');

	event.remove({ id: 'powergrid:crafting/variac' });
	S(event, 'powergrid:variac', ['CS ', 'WTW', 'WEW'], {
		C: '#minecraft:coals', S: 'greate:steel_shaft', W: 'powergrid:copper_coil', T: 'powergrid:transformer_core', E: HVc
	}, 'tfg:pg/shaped/variac');
	G(event, 'assembler', 'variac', {
		in: ['#minecraft:coals', 'greate:steel_shaft', '4x powergrid:copper_coil', 'powergrid:transformer_core', HVc],
		out: ['powergrid:variac'], circuit: 5, dur: 300, eu: HV
	});

	// computing
	event.remove({ id: 'powergrid:mechanical_crafting/punch_card_reader' });
	J(event, {
		type: 'create:mechanical_crafting', acceptMirrored: true,
		pattern: [' ZMZ ', 'PPCPP', ' GSG '],
		key: {
			Z: { tag: 'tfg:pg/plates/zinc' }, M: { tag: 'forge:gears/steel' }, P: { item: 'powergrid:pins' },
			C: { item: LVc }, G: { item: 'greate:steel_cogwheel' }, S: { item: 'greate:steel_shaft' }
		},
		result: { item: 'powergrid:punch_card_reader' }
	}, 'tfg:pg/mech/punch_card_reader');

	event.remove({ id: 'powergrid:sequenced_assembly/solar_panel' });
	J(event, {
		type: 'create:sequenced_assembly',
		ingredient: { tag: 'forge:glass_panes' },
		transitionalItem: { item: 'powergrid:incomplete_solar_panel' },
		loops: 1,
		sequence: [
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }, { item: P(['gtceu:sticky_resin', 'tfc:glue'], 'tfc:glue') }], results: [{ item: 'powergrid:incomplete_solar_panel' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }, { item: P(['gtceu:silicon_wafer', 'gtceu:silicon_plate'], 'gtceu:silicon_plate') }], results: [{ item: 'powergrid:incomplete_solar_panel' }] },
			{ type: 'create:cutting', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }], results: [{ item: 'powergrid:incomplete_solar_panel' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }, { tag: 'forge:ingots/copper' }], results: [{ item: 'powergrid:incomplete_solar_panel' }] },
			{ type: 'create:pressing', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }], results: [{ item: 'powergrid:incomplete_solar_panel' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_solar_panel' }, { tag: 'forge:plates/copper' }], results: [{ item: 'powergrid:incomplete_solar_panel' }] }
		],
		results: [{ item: 'powergrid:solar_panel', chance: 100.0 }]
	}, 'tfg:pg/seq/solar_panel');

	event.remove({ id: 'powergrid:sequenced_assembly/electrical_gizmo' });
	J(event, {
		type: 'create:sequenced_assembly',
		ingredient: { tag: 'tfg:pg/plates/zinc' },
		transitionalItem: { item: 'powergrid:incomplete_electrical_gizmo' },
		loops: 1,
		sequence: [
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_electrical_gizmo' }, { item: 'powergrid:copper_coil' }], results: [{ item: 'powergrid:incomplete_electrical_gizmo' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_electrical_gizmo' }, { item: glassTube }], results: [{ item: 'powergrid:incomplete_electrical_gizmo' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_electrical_gizmo' }, { item: 'powergrid:integrated_circuit' }], results: [{ item: 'powergrid:incomplete_electrical_gizmo' }] },
			{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_electrical_gizmo' }, { tag: 'forge:nuggets/gold' }], results: [{ item: 'powergrid:incomplete_electrical_gizmo' }] }
		],
		results: [{ item: 'powergrid:electrical_gizmo', chance: 100.0 }]
	}, 'tfg:pg/seq/electrical_gizmo');
	G(event, 'assembler', 'electrical_gizmo', {
		in: ['#tfg:pg/plates/zinc', 'powergrid:copper_coil', glassTube, 'powergrid:integrated_circuit', '#forge:nuggets/gold'],
		out: ['powergrid:electrical_gizmo'], circuit: 4, dur: 200, eu: MV
	});
	var crystal = P(['gtceu:silicon_plate', 'gtceu:glass_tube'], 'gtceu:glass_tube');
	event.remove({ id: 'powergrid:crafting/triode' });
	S(event, 'powergrid:triode', ['Q', 'I', 'G'], { Q: envelope, G: 'powergrid:pins', I: stPlate }, 'tfg:pg/shaped/triode');
	var triFin = vacuum ? [Fluid.of(vacuum, 100)] : null;
	G(event, 'assembler', 'triode', {
		in: [envelope, 'powergrid:pins', stPlate], fin: triFin,
		out: ['powergrid:triode'], circuit: 1, dur: 150, eu: MV
	});

	event.remove({ id: 'powergrid:crafting/vfet' });
	S(event, 'powergrid:vfet', ['C', 'R', 'I'], { C: '#forge:plates/copper', R: crystal, I: stPlate }, 'tfg:pg/shaped/vfet');
	G(event, 'assembler', 'vfet', {
		in: ['#forge:plates/copper', crystal, stPlate], out: ['powergrid:vfet'], circuit: 2, dur: 120, eu: MV
	});

	var bjtSeq = function (id, outId, first, second) {
		event.remove({ id: 'powergrid:sequenced_assembly/' + id });
		J(event, {
			type: 'create:sequenced_assembly',
			ingredient: { tag: 'forge:plates/steel' },
			transitionalItem: { item: 'powergrid:incomplete_' + id },
			loops: 1,
			sequence: [
				{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_' + id }, { item: first }], results: [{ item: 'powergrid:incomplete_' + id }] },
				{ type: 'create:deploying', ingredients: [{ item: 'powergrid:incomplete_' + id }, { item: second }], results: [{ item: 'powergrid:incomplete_' + id }] },
				{ type: 'create:pressing', ingredients: [{ item: 'powergrid:incomplete_' + id }], results: [{ item: 'powergrid:incomplete_' + id }] }
			],
			results: [{ item: outId, chance: 100.0 }]
		}, 'tfg:pg/seq/' + id);
	};
	bjtSeq('bjt_npn', 'powergrid:bjt_npn', crystal, 'powergrid:golden_wire');
	bjtSeq('bjt_pnp', 'powergrid:bjt_pnp', 'powergrid:golden_wire', crystal);

	// gas-filled devices
	if (neon) {
		event.remove({ id: 'powergrid:crafting/neon_bulb' });
		G(event, 'assembler', 'neon_bulb', {
			in: [envelope, 'powergrid:pins'], fin: [Fluid.of(neon, 100)],
			out: ['powergrid:neon_bulb'], circuit: 1, dur: 100, eu: LV
		});
	}
	if (argon) {
		event.remove({ id: 'powergrid:crafting/light_bulb' });
		G(event, 'assembler', 'light_bulb', {
			in: ['#forge:glass_panes', 'powergrid:iron_wire', stPlate], fin: [Fluid.of(argon, 100)],
			out: ['powergrid:light_bulb'], circuit: 2, dur: 100, eu: LV
		});
	}
	if (hydrogen) {
		event.remove({ id: 'powergrid:crafting/barretter_tube' });
		G(event, 'assembler', 'barretter_tube', {
			in: [envelope, 'powergrid:iron_wire', stPlate], fin: [Fluid.of(hydrogen, 100)],
			out: ['powergrid:barretter_tube'], circuit: 2, dur: 120, eu: LV
		});
	}
	if (vacuum) {
		G(event, 'assembler', 'crt', {
			in: ['4x powergrid:copper_coil', '#forge:glass', glassTube], fin: [Fluid.of(vacuum, 500)],
			out: ['powergrid:crt'], circuit: 3, dur: 300, eu: MV
		});
	}
});