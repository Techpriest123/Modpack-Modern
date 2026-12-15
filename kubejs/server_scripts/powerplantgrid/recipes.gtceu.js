// priority: 30
"use strict";

ServerEvents.recipes(function (event) {
	if (!global.PG_CFG.gtParallels) return;
	var G = global.pgGT, P = global.pgPick;
	var LV = GTValues.VA[GTValues.LV], MV = GTValues.VA[GTValues.MV],
		HV = GTValues.VA[GTValues.HV], ULV = GTValues.VA[GTValues.ULV];
	var sulfur = P(['tfc:powder/sulfur', 'gtceu:sulfur_dust'], 'gtceu:sulfur_dust');
	var silica = P(['#tfg:pg/silica', '#forge:gems/quartz'], '#tfg:pg/silica');
	var kaolin = P(['tfc:kaolin_clay', 'minecraft:clay_ball'], 'minecraft:clay_ball');
	var sodaAsh = P(['tfc:powder/soda_ash', 'minecraft:bone_meal'], 'minecraft:bone_meal');
	var moltenRubber = global.pgPickFluid(['gtceu:rubber', 'gtceu:silicone_rubber'], null);
	var fluorine = global.pgPickFluid(['gtceu:fluorine'], null);
	var hf = global.pgPickFluid(['gtceu:hydrofluoric_acid'], null);
	var ironNugget = '#tfg:pg/nuggets/iron';
	var i, j;

	var metalKeys = ['copper', 'gold', 'iron'];
	for (i = 0; i < metalKeys.length; i++) {
		var mk = metalKeys[i], mm = global.PG_METALS[mk];
		for (j = 0; j < global.PG_AWG.length; j++) {
			var aw = global.PG_AWG[j];
			if (aw.g <= 1) continue;
			var wOut = global.pgWire(mk, aw.g, false);
			if (!global.pgItemExists(wOut)) continue;
			G(event, 'wiremill', 'draw/' + mm.stem + '_' + aw.g + 'awg', {
				in: [aw.rods + 'x ' + mm.rod], out: [aw.out + 'x ' + wOut],
				dur: Math.max(20, 240 - aw.g * 4), eu: aw.g >= 12 ? LV : MV, circuit: aw.g
			});
			var wIns = global.pgWire(mk, aw.g, true);
			if (moltenRubber && global.pgItemExists(wIns)) {
				G(event, 'assembler', 'coat/' + mm.stem + '_' + aw.g + 'awg', {
					in: [wOut], fin: [Fluid.of(moltenRubber, global.pgRubberMb(aw.ins))],
					out: [wIns], dur: 60, eu: LV, circuit: 1
				});
			}
		}
		for (j = 0; j < global.PG_STRANDS.length; j++) {
			var st = global.PG_STRANDS[j];
			var sbIn = global.pgWire(mk, st.from, false), sbOut = global.pgWire(mk, st.g, false);
			var siIn = global.pgWire(mk, st.from, true), siOut = global.pgWire(mk, st.g, true);
			if (global.pgItemExists(sbOut) && global.pgItemExists(sbIn)) {
				G(event, 'assembler', 'strand/' + mm.stem + '_' + st.g + 'awg', {
					in: [st.n + 'x ' + sbIn], out: [sbOut], dur: 120, eu: MV, circuit: st.n
				});
			}
			if (moltenRubber && global.pgItemExists(siOut) && global.pgItemExists(siIn)) {
				G(event, 'assembler', 'jacket/' + mm.stem + '_' + st.g + 'awg', {
					in: [st.n + 'x ' + siIn], fin: [Fluid.of(moltenRubber, 144 * st.jacket)],
					out: [siOut], dur: 200, eu: MV, circuit: 2
				});
			}
		}
	}

	G(event, 'mixer', 'porcelain_clay', {
		in: ['2x ' + kaolin, silica, 'minecraft:bone_meal'],
		out: ['4x powerplantgrid:porcelain_clay'], dur: 100, eu: LV, circuit: 1
	});
	G(event, 'mixer', 'glaze', {
		in: [silica, sodaAsh, 'minecraft:bone_meal'], fin: [Fluid.of('minecraft:water', 1000)],
		fout: [Fluid.of('powerplantgrid:glaze', 1000)], dur: 100, eu: LV, circuit: 2
	});

	var FIRE = [
		['powerplantgrid:glazed_pin_white', 'powerplantgrid:fired_pin_white'],
		['powerplantgrid:glazed_disc_white', 'powerplantgrid:fired_disc_white'],
		['powerplantgrid:glazed_post_4kv_white', 'powerplantgrid:fired_post_4kv_white'],
		['powerplantgrid:glazed_post_section_white', 'powerplantgrid:fired_post_section_white'],
		['powerplantgrid:green_insulator_1kv', 'powerplantgrid:insulator_1kv_a']
	];
	for (i = 0; i < FIRE.length; i++) {
		if (!global.pgItemExists(FIRE[i][0]) || !global.pgItemExists(FIRE[i][1])) continue;
		G(event, 'alloy_smelter', 'fire/' + FIRE[i][1].split(':')[1], { in: [FIRE[i][0]], out: [FIRE[i][1]], dur: 200, eu: ULV });
	}

	if (hf) {
		G(event, 'electrolyzer', 'fluorine', {
			fin: [Fluid.of(hf, 1000)],
			fout: [Fluid.of('gtceu:hydrogen', 1000), Fluid.of('gtceu:fluorine', 1000)], dur: 200, eu: MV
		});
	}
	if (fluorine) {
		G(event, 'chemical_reactor', 'sf6', {
			in: [sulfur], fin: [Fluid.of(fluorine, 3000)],
			fout: [Fluid.of('powerplantgrid:sf6', 1000)], dur: 200, eu: HV
		});
	}

	var INS = [['insulator_1kv_a', 'powerplantgrid:fired_post_4kv_white'],
	           ['insulator_disc_glass', 'powerplantgrid:toughened_glass_disc_shell']];
	for (i = 0; i < INS.length; i++) {
		if (!global.pgItemExists(INS[i][1])) continue;
		G(event, 'assembler', 'insulator/' + INS[i][0], {
			in: [INS[i][1], ironNugget], out: ['powerplantgrid:' + INS[i][0]], dur: 60, eu: LV, circuit: 1
		});
	}
	G(event, 'assembler', 'lamination_pack', {
		in: ['4x powerplantgrid:lamination_pair'], out: ['powerplantgrid:lamination_pack'], dur: 100, eu: LV, circuit: 4
	});
	G(event, 'assembler', 'transformer_core_tiny', {
		in: ['4x powerplantgrid:lamination_pack'], out: ['powerplantgrid:transformer_core_tiny'], dur: 200, eu: MV, circuit: 1
	});
	var TANKS = ['small', 'medium'];
	for (i = 0; i < TANKS.length; i++) {
		var tk = 'powerplantgrid:sf6_tank_' + TANKS[i];
		if (!global.pgItemExists(tk)) continue;
		G(event, 'assembler', 'sf6_tank_' + TANKS[i], {
			in: [tk], fin: [Fluid.of('powerplantgrid:sf6', TANKS[i] === 'small' ? 1000 : 2000)],
			out: [tk + '_full'], dur: 100, eu: LV, circuit: 1
		});
	}
});