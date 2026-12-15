// priority: 50
"use strict";

ServerEvents.recipes(function (event) {
	var P = global.pgPick, J = global.pgJson, G = global.pgGT;
	var S = global.pgShaped, SG = global.pgShapedGT;
	var ironPlate = '#tfg:pg/plates/iron', ironRod = '#tfg:pg/rods/iron';
	var jacket = P(['#tfg:rubber_plates', '#tfg:pg/rubber'], '#tfg:pg/rubber');
	var rubber = P(['#tfg:pg/rubber'], 'gtceu:rubber_ingot');
	var moltenRubber = global.pgPickFluid(['gtceu:rubber', 'gtceu:silicone_rubber'], null);
	var fluorine = global.pgPickFluid(['gtceu:fluorine'], null);
	var sulfur = P(['tfc:powder/sulfur', 'gtceu:sulfur_dust'], 'gtceu:sulfur_dust');
	var silica = P(['#tfg:pg/silica', '#forge:gems/quartz'], '#tfg:pg/silica');
	var kaolin = P(['tfc:kaolin_clay', 'minecraft:clay_ball'], 'minecraft:clay_ball');
	var sodaAsh = P(['tfc:powder/soda_ash', 'minecraft:bone_meal'], 'minecraft:bone_meal');
	var kaolinite = P(['tfc:powder/kaolinite', 'minecraft:bone_meal'], 'minecraft:bone_meal');
	var i, j;

	event.remove({ id: 'powerplantgrid:mixing/porcelain_clay' });
	J(event, {
		type: 'create:mixing',
		ingredients: [{ item: kaolin }, { item: kaolin }, { item: silica }, { item: 'minecraft:bone_meal' }],
		results: [{ item: 'powerplantgrid:porcelain_clay', count: 4 }]
	}, 'tfg:ppg/mixing/porcelain_clay');

	event.remove({ id: 'powerplantgrid:mixing/glaze' });
	J(event, {
		type: 'create:mixing',
		ingredients: [{ fluid: 'minecraft:water', amount: 1000 }, { item: silica }, { item: sodaAsh }, { item: kaolinite }],
		results: [{ fluid: 'powerplantgrid:glaze', amount: 1000 }]
	}, 'tfg:ppg/mixing/glaze');

	event.remove({ id: 'powerplantgrid:mixing/sf6' });
	if (fluorine) {
		J(event, {
			type: 'create:mixing', heatRequirement: 'superheated',
			ingredients: [{ fluid: fluorine, amount: 750 }, { item: sulfur }],
			results: [{ fluid: 'powerplantgrid:sf6', amount: 250 }]
		}, 'tfg:ppg/mixing/sf6');
	}

	var sizes = ['small', 'medium'];
	for (i = 0; i < sizes.length; i++) {
		event.remove({ id: 'powerplantgrid:crafting/sf6_tank_' + sizes[i] });
		S(event, 'powerplantgrid:sf6_tank_' + sizes[i],
			sizes[i] === 'small' ? [' P ', 'PGP', ' P '] : ['PGP', 'P P', 'PGP'],
			{ P: ironPlate, G: jacket }, 'tfg:ppg/shaped/sf6_tank_' + sizes[i]);
	}

	var metalKeys = ['copper', 'gold', 'iron'];
	for (i = 0; i < metalKeys.length; i++) {
		var mk = metalKeys[i], mm = global.PG_METALS[mk];

		for (j = 0; j < global.PG_DRAW_LADDER.length; j++) {
			var step = global.PG_DRAW_LADDER[j];
			var dOut = global.pgWire(mk, step.g, false);
			var dSrc = step.from ? global.pgWire(mk, step.from, false) : mm.base;
			if (!global.pgItemExists(dOut) || !global.pgItemExists(dSrc)) continue;
			if (step.mode === 'cut') {
				J(event, {
					type: 'create:cutting', ingredients: [{ item: dSrc }], processingTime: 60,
					results: [{ item: dOut, count: step.out }]
				}, 'tfg:ppg/cutting/' + mm.stem + '_' + step.g + 'awg');
			} else if (step.mode === 'press') {
				J(event, {
					type: 'create:compacting', ingredients: [{ item: dSrc, count: step.n }],
					results: [{ item: dOut, count: step.out }]
				}, 'tfg:ppg/compacting/' + mm.stem + '_' + step.g + 'awg');
			} else {
				var dPat = step.n === 2 ? ['WW'] : (step.n === 4 ? ['WW', 'WW'] : [' WW', 'WWW', 'WW ']);
				J(event, {
					type: 'create:mechanical_crafting', acceptMirrored: true,
					pattern: dPat, key: { W: { item: dSrc } }, result: { item: dOut, count: step.out }
				}, 'tfg:ppg/mech/' + mm.stem + '_' + step.g + 'awg');
			}
		}

		for (j = 0; j < global.PG_STRANDS.length; j++) {
			var st = global.PG_STRANDS[j];
			var bOut = global.pgWire(mk, st.g, false), bIn = global.pgWire(mk, st.from, false);
			var iOut = global.pgWire(mk, st.g, true), iIn = global.pgWire(mk, st.from, true);
			if (!global.pgItemExists(bOut) || !global.pgItemExists(bIn)) continue;
			J(event, {
				type: 'create:mechanical_crafting', acceptMirrored: true,
				pattern: st.n === 7 ? [' WW', 'WWW', 'WW '] : ['WW'],
				key: { W: { item: bIn } }, result: { item: bOut }
			}, 'tfg:ppg/mech/strand_' + mm.stem + '_' + st.g + 'awg');
			if (!global.pgItemExists(iOut) || !global.pgItemExists(iIn)) continue;
			J(event, {
				type: 'create:compacting', heatRequirement: 'heated',
				ingredients: [{ item: iIn, count: st.n }, { item: jacket, count: st.jacket }],
				results: [{ item: iOut }]
			}, 'tfg:ppg/coater/insulated_' + mm.stem + '_' + st.g + 'awg');
			if (moltenRubber) {
				J(event, {
					type: 'create:filling',
					ingredients: [{ item: bOut }, { fluid: moltenRubber, amount: 144 * st.jacket }],
					results: [{ item: iOut }]
				}, 'tfg:ppg/filling/insulated_' + mm.stem + '_' + st.g + 'awg');
			}
		}

		for (j = 0; j < global.PG_AWG.length; j++) {
			var aw = global.PG_AWG[j];
			if (aw.g <= 1) continue;
			var bare = global.pgWire(mk, aw.g, false), ins = global.pgWire(mk, aw.g, true);
			if (!global.pgItemExists(bare) || !global.pgItemExists(ins)) continue;
			if (aw.g >= 12) {
				J(event, {
					type: 'create:deploying',
					ingredients: [{ item: bare }, { tag: 'tfg:rubber_foils' }],
					results: [{ item: ins }]
				}, 'tfg:ppg/deploying/insulated_' + mm.stem + '_' + aw.g + 'awg');
			} else {
				J(event, {
					type: 'create:compacting', heatRequirement: 'heated',
					ingredients: [{ item: bare }, { item: rubber }],
					results: [{ item: ins }]
				}, 'tfg:ppg/coater/insulated_' + mm.stem + '_' + aw.g + 'awg');
			}
		}
	}

	var MACH = [
		['coil_winder', ['RSR', ' B ', ' M '], { R: ironRod, S: 'create:shaft', B: 'create:brass_casing', M: 'create:precision_mechanism' }],
		['insulator_lathe', ['RSR', 'PAP'], { R: ironRod, S: 'create:shaft', P: ironPlate, A: 'create:andesite_casing' }],
		['string_assembler', [' D ', 'RBR', ' M '], { D: 'create:deployer', R: ironRod, B: 'create:brass_casing', M: 'create:precision_mechanism' }]
	];
	for (i = 0; i < MACH.length; i++) {
		event.remove({ id: 'powerplantgrid:crafting/' + MACH[i][0] });
		SG(event, 'powerplantgrid:' + MACH[i][0], MACH[i][1], MACH[i][2], 'tfg:ppg/shaped/' + MACH[i][0]);
	}

	var steelBlock = P(['create:industrial_iron_block', '#forge:storage_blocks/steel'], '#forge:storage_blocks/steel');
	var CASES = [['small', ['B B']], ['medium', [' B ', 'B B', ' B ']], ['large', ['BBB', 'B B', 'BBB']]];
	for (i = 0; i < CASES.length; i++) {
		event.remove({ id: 'powerplantgrid:crafting/transformer_casing_' + CASES[i][0] });
		S(event, 'powerplantgrid:transformer_casing_' + CASES[i][0], CASES[i][1], { B: steelBlock },
			'tfg:ppg/shaped/transformer_casing_' + CASES[i][0]);
	}

	var lam = P(['#forge:plates/steel', '#tfg:pg/plates/iron'], '#tfg:pg/plates/iron');
	global.pgReplace(event, { id: 'powerplantgrid:sequenced_assembly/lamination_pair' }, '#tfg:pg/plates/iron', lam);
	global.pgReplace(event, { id: 'powerplantgrid:sequenced_assembly/lamination_pair' }, '#forge:plates/iron', lam);

	if (global.pgFluidExists('tfg:latex') && global.pgFluidExists('tfg:vulcanized_latex')) {
		J(event, {
			type: 'create:mixing', heatRequirement: 'heated',
			ingredients: [{ fluid: 'tfg:latex', amount: 1000 }, { item: sulfur }],
			results: [{ fluid: 'tfg:vulcanized_latex', amount: 1000 }]
		}, 'tfg:ppg/mixing/vulcanized_latex');
	}
});