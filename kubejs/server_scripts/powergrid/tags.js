// priority: 90
"use strict";

ServerEvents.tags('item', function (event) {
	// note 8: the "iron" unions are steel now
	event.add('tfg:pg/plates/iron', '#forge:plates/steel');
	event.add('tfg:pg/rods/iron', '#forge:rods/steel');
	event.add('tfg:pg/nuggets/iron', '#forge:nuggets/steel');
	event.add('tfg:pg/ingots/iron', 'gtceu:steel_ingot');
	event.add('tfg:pg/blocks/iron', '#forge:storage_blocks/steel');
	event.add('tfg:pg/rods/copper', '#forge:rods/copper');
	event.add('tfg:pg/rods/gold', '#forge:rods/gold');
	event.add('tfg:pg/rods/steel', '#forge:rods/steel');

	event.add('tfg:pg/plates/zinc', '#forge:plates/zinc', 'createdeco:zinc_sheet', 'create:zinc_sheet', 'gtceu:zinc_plate');
	event.add('forge:plates/zinc', 'createdeco:zinc_sheet');
	event.add('tfg:pg/plates/brass', '#forge:plates/brass', 'create:brass_sheet', 'gtceu:brass_plate');

	event.add('tfg:pg/rubber', 'gtceu:rubber_ingot', 'gtceu:silicone_rubber_ingot', 'gtceu:styrene_butadiene_rubber_ingot');
	event.add('forge:rubber', '#tfg:pg/rubber');
	event.add('tfg:pg/silica', 'gtceu:quartz_sand_dust', 'gtceu:nether_quartz_dust', 'gtceu:certus_quartz_dust');

	// note 3: GT wire cutters can cut PG wires
	event.add('powergrid:wire_cutters', '#forge:tools/wire_cutters');
	event.add('powergrid:wire_cutters', 'powergrid:wire_cutter');
	event.add('forge:tools/wire_cutters', 'powergrid:wire_cutter');

	event.add('forge:wires/copper', 'powergrid:wire', 'powergrid:insulated_copper_wire');
	event.add('forge:wires/gold', 'powergrid:golden_wire');
	event.add('forge:wires/iron', 'powergrid:iron_wire');
	event.add('forge:copper_coils', 'powergrid:copper_coil');

	for (var i = 0; i < global.PG_HIDDEN_ITEMS.length; i++) {
		if (global.pgItemExists(global.PG_HIDDEN_ITEMS[i])) event.add('c:hidden_from_recipe_viewers', global.PG_HIDDEN_ITEMS[i]);
	}
});

ServerEvents.tags('fluid', function (event) {
	event.add('c:hidden_from_recipe_viewers', 'powergrid:acid', 'powerplantgrid:latex',
		'powerplantgrid:sulfuric_acid', 'powerplantgrid:hydrogen_fluoride', 'powerplantgrid:fluorine');
});