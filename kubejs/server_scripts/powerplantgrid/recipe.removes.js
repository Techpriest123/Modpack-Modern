ServerEvents.recipes(function (event) {
	var P = global.pgPick;
	var S = global.pgShaped;
	var i;
	var stNugget = '#forge:nuggets/steel';
	var MVc = global.PG_CASING_MV, HVc = global.PG_CASING_HV, EVc = global.PG_CASING_EV;
	// ---------- note 6: leftover default PPG recipes ----------
	for (i = 0; i < global.PG_PPG_REMOVE.length; i++) event.remove({ id: global.PG_PPG_REMOVE[i] });

	// PPG porcelain insulator blank: kaolin, not vanilla clay
	var kaolin = P(['tfc:kaolin_clay', 'minecraft:clay_ball'], 'minecraft:clay_ball');
	S(event, 'powerplantgrid:green_insulator_1kv', ['C', 'n'], { C: kaolin, n: stNugget }, 'tfg:ppg/shaped/green_insulator_1kv');

	// ---------- note 4: PPG transformer enclosures by tier ----------
	var CASES = [['small', MVc, ['B B']], ['medium', HVc, [' B ', 'B B', ' B ']], ['large', EVc, ['BBB', 'B B', 'BBB']]];
	for (i = 0; i < CASES.length; i++) {
		event.remove({ id: 'powerplantgrid:crafting/transformer_casing_' + CASES[i][0] });
		event.remove({ id: 'tfg:ppg/shaped/transformer_casing_' + CASES[i][0] });
		S(event, 'powerplantgrid:transformer_casing_' + CASES[i][0], CASES[i][2], { B: CASES[i][1] },
			'tfg:ppg/shaped/transformer_casing_' + CASES[i][0]);
	}
}
)