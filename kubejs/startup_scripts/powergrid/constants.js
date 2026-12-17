// priority: 100
"use strict";

global.PG_CFG = {
	gtParallels: true, createParallels: true,
	removeGTWires: true, removeGTCables: true, removeGTCablesMod: false,
	restoreCircuitComponents: false, // PG parts removed via reliable_remover -> use GTCEu components
	porcelainTemp: 1399, glassTemp: 1250
};

// ---- tier casings (note 4) ----
global.PG_CASING_LV = 'gtceu:lv_machine_casing';
global.PG_CASING_MV = 'gtceu:mv_machine_casing';
global.PG_CASING_HV = 'gtceu:hv_machine_casing';
global.PG_CASING_EV = 'gtceu:ev_machine_casing';

// ---- wire gauge from TIER, not material (note 2) ----
global.PG_AWG_ORDER = [24, 20, 16, 12, 8, 4, 2, 1, 0];
global.PG_TIER_GAUGE = { ulv: 12, lv: 12, mv: 8, hv: 4, ev: 2, iv: 1, luv: 0, zpm: 0, uv: 0, uhv: 0 };
global.PG_AMP_SHIFT = { single: 0, double: 1, quadruple: 2, octal: 3, hex: 4 };
global.PG_TIER_BUNDLE = { zpm: 2, uv: 4, uhv: 8 };

global.PG_GT_WIRE_TIER = {
	tin: 'lv', copper: 'lv', annealed_copper: 'lv', lead: 'lv', iron: 'lv', nickel: 'lv',
	cupronickel: 'mv', electrum: 'mv', silver: 'mv', gold: 'mv', steel: 'mv', invar: 'mv',
	aluminium: 'hv', kanthal: 'hv', nichrome: 'hv', graphene: 'hv',
	platinum: 'ev', tungsten: 'ev',
	osmium: 'iv', iridium: 'iv', osmiridium: 'iv', tungstensteel: 'iv',
	niobium_titanium: 'luv', vanadium_gallium: 'luv',
	yttrium_barium_copper_oxide: 'zpm', europium: 'zpm', naquadah: 'zpm',
	samarium_iron_arsenic_oxide: 'uv', indium_tin_barium_titanium_cuprate: 'uv',
	uranium_triplatinum: 'uv', naquadah_alloy: 'uv', neutronium: 'uhv',
	black_steel: 'mv', red_steel: 'mv', blue_steel: 'mv'
};

// only purge where PG has a physically equivalent conductor (note 1)
global.PG_WIRE_PURGE = { copper: 'copper', annealed_copper: 'copper', gold: 'gold', iron: 'iron' };

global.PG_HIDDEN_ITEMS = [
	'powergrid:creative_voltage_source', 'powergrid:creative_current_source',
	'powergrid:creative_resistor', 'powergrid:debug', 'powergrid:portable_battery_placeable',
	'powergrid:magnet',
	'powergrid:incomplete_electrical_gizmo', 'powergrid:incomplete_transformer_core',
	'powergrid:incomplete_unetched_circuit', 'powergrid:incomplete_punch_card',
	'powergrid:incomplete_battery', 'powergrid:incomplete_bjt_npn',
	'powergrid:incomplete_bjt_pnp', 'powergrid:incomplete_solar_panel',
	'powerplantgrid:incomplete_transformer_core', 'powerplantgrid:incomplete_lamination_pair',
	'powerplantgrid:incomplete_transformer', 'powerplantgrid:incomplete_sf6_tank_medium'
];

global.PG_AWG = [
	{ g: 24, rods: 1,  out: 64, ins: 0.0622 },
	{ g: 20, rods: 1,  out: 25, ins: 0.0991 },
	{ g: 16, rods: 1,  out: 10, ins: 0.1572 },
	{ g: 12, rods: 1,  out: 4,  ins: 0.2500 },
	{ g: 8,  rods: 2,  out: 3,  ins: 0.3975 },
	{ g: 4,  rods: 8,  out: 5,  ins: 0.6321 },
	{ g: 2,  rods: 5,  out: 2,  ins: 0.7975 },
	{ g: 1,  rods: 16, out: 5,  ins: 0.8957 },
	{ g: 0,  rods: 4,  out: 1,  ins: 1.0050 }
];

global.PG_STRANDS = [
	{ g: 1, from: 4, n: 2, jacket: 2 },
	{ g: 0, from: 8, n: 7, jacket: 2 }
];

global.PG_DRAW_LADDER = [
	{ g: 16, n: 1, out: 2,  mode: 'cut' },
	{ g: 20, n: 1, out: 6,  mode: 'cut' },
	{ g: 24, n: 1, out: 16, mode: 'cut' },
	{ g: 8,  n: 3, out: 1,  mode: 'press' },
	{ g: 4,  n: 7, out: 1,  mode: 'mech' },
	{ g: 2,  n: 4, out: 1,  mode: 'mech', from: 8 }
];

global.PG_METALS = {
	copper: { base: 'powergrid:wire',        insBase: 'powergrid:insulated_copper_wire', rod: '#tfg:pg/rods/copper', plate: '#forge:plates/copper', stem: 'copper' },
	gold:   { base: 'powergrid:golden_wire', insBase: null,                              rod: '#tfg:pg/rods/gold',   plate: '#forge:plates/gold',   stem: 'golden' },
	iron:   { base: 'powergrid:iron_wire',   insBase: null,                              rod: '#tfg:pg/rods/steel',  plate: '#tfg:pg/plates/iron',  stem: 'iron' }
};

global.PG_MAGNET = ['gtceu:magnetic_steel_ingot', 'gtceu:magnetic_iron_ingot', '#forge:ingots/steel'];
global.PG_ZINC_PLATE = ['createdeco:zinc_sheet', 'create:zinc_sheet', 'gtceu:zinc_plate'];

// ---- note 8: iron -> steel everywhere; note 4: casings ----
global.PG_SUBS = {
	'powergrid:zinc_sheet':            global.PG_ZINC_PLATE,
	'powergrid:magnet':                global.PG_MAGNET,
	'powergrid:empty_circuit':         ['gtceu:coated_circuit_board', 'gtceu:phenolic_circuit_board'],
	'powergrid:conductive_casing': 	   ['gtceu:lv_machine_casing', 'gtceu:lv_machine_hull', 'create:brass_casing'],
	'powergrid:copper_plating':        [global.PG_CASING_LV],
	'powergrid:copper_plating_stairs': [global.PG_CASING_LV],
	'powergrid:copper_plating_slab':   [global.PG_CASING_LV],
	'powergrid:acid_bucket':           ['gtceu:sulfuric_acid_bucket'],
	'powerplantgrid:rubber':           ['gtceu:rubber_ingot'],
	'powerplantgrid:rubber_sheet':     ['gtceu:rubber_plate'],
	'powerplantgrid:sulfur_dust':      ['tfc:powder/sulfur', 'gtceu:sulfur_dust'],
	'powerplantgrid:copper_rod':       ['gtceu:copper_rod'],
	'powerplantgrid:gold_rod':         ['gtceu:gold_rod'],
	'powerplantgrid:iron_rod':         ['gtceu:steel_rod'],
	'powergrid:resistor':              ['gtceu:resistor'],
	'powergrid:diode':                 ['gtceu:diode'],
	'powergrid:capacitor':             ['gtceu:capacitor', 'gtceu:smd_capacitor'],
	'#forge:plates/iron':              ['#forge:plates/steel'],
	'#forge:plates/wrought_iron':      ['#forge:plates/steel'],
	'#forge:rods/iron':                ['#forge:rods/steel'],
	'#forge:rods/wrought_iron':        ['#forge:rods/steel'],
	'#forge:nuggets/iron':             ['#forge:nuggets/steel'],
	'#forge:nuggets/wrought_iron':     ['#forge:nuggets/steel'],
	'#forge:ingots/iron':              ['gtceu:steel_ingot'],
	'#forge:ingots/wrought_iron':      ['gtceu:steel_ingot'],
	'#forge:storage_blocks/iron':      ['#forge:storage_blocks/steel'],
	'minecraft:iron_ingot':            ['gtceu:steel_ingot'],
	'minecraft:iron_nugget':           ['#forge:nuggets/steel'],
	'create:andesite_alloy':           ['gtceu:steel_ingot'],
	'create:precision_mechanism':      ['#forge:gears/steel', 'gtceu:steel_gear'],
	'create:electron_tube':            ['gtceu:vacuum_tube', 'gtceu:glass_tube'],
	'create:polished_rose_quartz':     ['gtceu:glass_tube', '#forge:lenses/pink'],
	'create:display_board':            ['create:display_board', 'gtceu:computer_monitor_cover'],
	'create:iron_sheet':               ['#forge:plates/steel'],
	'create:copper_sheet':             ['create:copper_sheet', 'gtceu:copper_plate'],
	'#forge:plates/zinc':              ['#tfg:pg/plates/zinc'],
	'#forge:plates/brass':             ['#tfg:pg/plates/brass'],
	'#forge:rods/copper':              ['#tfg:pg/rods/copper'],
	'#forge:wires/copper':             ['powergrid:wire'],
	'#forge:wires/gold':               ['powergrid:golden_wire'],
	'#forge:wires/iron':               ['powergrid:iron_wire'],
	'#forge:copper_coils':             ['powergrid:copper_coil'],
	'#forge:rubber':                   ['#tfg:pg/rubber'],
	'minecraft:compass':               ['firmaciv:firmaciv_compass', 'minecraft:compass'],
	'minecraft:quartz':                ['#forge:gems/quartz'],
	'minecraft:glowstone_dust':        ['#forge:dusts/glowstone'],
	'minecraft:slime_ball':            ['gtceu:sticky_resin', 'tfc:glue'],
	'minecraft:dried_kelp':            ['#tfg:rubber_foils'],
	'minecraft:potato':                ['tfc:food/potato', 'minecraft:potato'],
	'minecraft:terracotta':            ['powerplantgrid:insulator_1kv_a', 'minecraft:terracotta'],
	'minecraft:glass_pane':            ['#forge:glass_panes'],
	'minecraft:glass':                 ['#forge:glass'],
	'minecraft:stick':                 ['#forge:rods/wooden'],
	'minecraft:coal_block':            ['#forge:storage_blocks/coal'],
	'minecraft:brown_dye':             ['#forge:dyes/brown'],
	'minecraft:red_dye':               ['#forge:dyes/red'],
	'minecraft:yellow_dye':            ['#forge:dyes/yellow'],
	'minecraft:gray_dye':              ['#forge:dyes/gray'],
	'create:dough':                    ['create:dough', 'tfg:dough', 'gtceu:dough']
};

global.PG_FLUID_SUBS = {
	'powergrid:acid':                   ['gtceu:iron_iii_chloride', 'gtceu:sulfuric_acid'],
	'powerplantgrid:latex':             ['tfg:latex'],
	'powerplantgrid:sulfuric_acid':     ['gtceu:sulfuric_acid'],
	'powerplantgrid:hydrogen_fluoride': ['gtceu:hydrofluoric_acid'],
	'powerplantgrid:fluorine':          ['gtceu:fluorine']
};

// note 6: extra default PPG recipes to drop
global.PG_PPG_REMOVE = [
	'powerplantgrid:crafting/green_insulator_1kv',
	'powerplantgrid:crafting/insulator_stack_70kv',
	'powerplantgrid:crafting/insulator_stack_70kv_white',
	'powerplantgrid:crafting/insulator_disc_brown_from_stack',
	'powerplantgrid:crafting/insulator_disc_white_from_stack',
	'powerplantgrid:crafting/rubber_planks',
	'powerplantgrid:crafting/rubber_wood',
	'powerplantgrid:crafting/stripped_rubber_wood',
	'powerplantgrid:crafting/tree_tap',
	'powerplantgrid:crafting/wire_mill',
	'powerplantgrid:crafting/rolling_mill',
	'powerplantgrid:crafting/electrolyzer'
];