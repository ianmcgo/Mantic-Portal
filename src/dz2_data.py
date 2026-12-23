import re

VERSION = {'id': 'v2', 'name': 'Second Edition', 'errata': '1.2'}

FACTIONS = {
'plague': ('Plague', '#7a2f3c', '''
L|Stage 1A|36|4|1-1|-|3+|4+|2|3|Tactician (2), Tough|Talons: RF, AP1|-|5|mutation
L|Stage 3A General|16|2|2-3|6+|5+|5+|0|1|Tactician (1)|Rifle: R6|Leader, Small Arms|4|infection
T|Stage 3D Hellhound|6|1|2-3|-|5+|5+|0|1|Beast|-|-
T|Stage 3A|10|1|2-3|6+|5+|5+|0|1|-|Rifle: R6|Small Arms
T|Stage 3Z Zombie|6|0|1-2|-|5+|5+|0|1|Horde, Tough, Vulnerable|-|-
T|Stage 2A|16|2|1-2|-|4+|4+|1|2|Rampage|-|-
T|Stage 3A Loader|12|1|2-3|6+|5+|5+|0|1|Loader|Pistol: R3|Small Arms
S|Stage 3A Specialist|10|1|2-3|5+|6+|5+|0|1|-|Rifle: R6|Small Arms, Light (All)
S|Aberration|40|4|1-2|-|3+|4+|1|4|Rampage|Talons: RF, AP2, Knockback|-
S|Plague Swarm|20|2|1-2|-|3+|5+|0|2|Agile, Tough|Acid Bite: RF, AP2|-
S|Plague Teraton|24|3|1-2|-|4+|5+|1|3|Teleport, Tough|Claws: RF, Knockback|-
S|Plague Enforcer|20|2|1-2|5+|5+|5+|1|1|Jump Pack|Experimental Weapon: R5, Experimental|Heavy (Automatic, Assault, Explosive)
S|Murderbirds|19|2|2-3|-|4+|5+|0|2|Tough, Beast, Flight, Scout|-|-|||nx
S|Stage 2B Burster|11|1|1-2|-|5+|4+|1|2|BOOM! (4)|-|-|||nx
V|Plague Strider|30|3|1-2|6+|4+|4+|3|4|Vehicle|-|2: Walker (All)
''', '''
Pistol*|0|0|R3|-|Small Arms
Rifle|2|0|R6|Rapid Fire|Small Arms
HMG|4|0|R6|Weight of Fire (1), Suppression|Light (Automatic)
Grenade Launcher|8|1|R5|Indirect (3)|Light (Explosive)
Mortar|12|1|R8|Indirect (4), Heavy, Slow Reload|Light (Artillery)
Experimental Weapon|5|1|R5|Experimental|Heavy (Automatic)
Assault Flamer|6|1|R2|Volatile, It Burns!|Walker (Assault)
Chainsaw|5|0|RF|AP1|Walker (Melee)
Polaris Cannon**|10|1|R10|AP4|Walker (Lance)
Heavy Burst Laser**|8|1|R10|Suppression, Weight of Fire (2)|Walker (Automatic)
''', 'Ammo 2, AP Ammo 4, Energy Shield (3) 12, Frag Grenade 6, Holo-Sight 8, Smoke Grenade 3'),
'enforcers': ('Enforcers', '#2f6db0', '''
L|Peacekeeper Captain|48|5|1-2|4+|5+|3+|2|2|Tactician (2), Jump Pack|DB Laser Rifle: R6, Weight of Fire (1), Rapid Fire; Wristblade: RF, AP1|Leader, Light (Melee), Heavy (Melee)|4|bastion
L|Enforcer Sergeant|28|3|1-2|4+|5+|4+|1|1|Tactician (1), Jump Pack|Pistol: R3; Energy Gauntlet: RF, Knockback|Leader, Small Arms, Light (Melee)|4|mobile
L|Pathfinder Sergeant|22|3|1-2|4+|5+|4+|0|1|Tactician (1)|Pistol: R3|Leader, Light (Melee), Heavy (Melee)|3|target
L|Enforcer Captain|34|4|1-2|4+|5+|4+|1|1|Tactician (2), Jump Pack|Pistol: R3; Energy Gauntlet: RF, Knockback|Leader, Small Arms, Light (Melee)|4|stalwart
T|Assault Enforcer|14|1|1-2|5+|5+|4+|1|1|Jump Pack|Pistol: R3; Wristblade: RF, AP1|Small Arms, Light (Melee)
T|Pathfinder|15|2|1-2|4+|6+|4+|0|1|Scout|Tag Rifle: R6, Tag|Small Arms, Recon
T|Enforcer|16|2|1-2|4+|6+|4+|1|1|Jump Pack|Laser Rifle: R6, Rapid Fire|Small Arms
S|Enforcer Specialist|16|2|1-2|4+|6+|4+|1|1|Jump Pack|Laser Rifle: R6, Rapid Fire|Small Arms, Light (Automatic, Explosive, Sniper, Assault)
S|Pathfinder Specialist|15|2|1-2|4+|6+|4+|0|1|Scout|Tag Rifle: R6, Tag|Small Arms, Recon, Light (Sniper)
S|Peacekeeper|30|3|1-2|4+|5+|4+|2|2|Jump Pack|DB Laser Rifle: R6, Weight of Fire (1), Rapid Fire; Energy Gauntlet: RF, Knockback|Light (Melee), Heavy (All)
S|Enforcer Medic|20|2|1-2|5+|6+|4+|1|1|Medic, Jump Pack|Pistol: R3|Small Arms
S|Enforcer Engineer|14|2|1-2|5+|6+|4+|1|1|Engineer, Jump Pack|Laser Rifle: R6, Rapid Fire|Small Arms
S|D.O.G. Drone|12|1|2-4|6+|-|6+|0|1|-|Burst Laser: R8, Weight of Fire (1), Suppression|-
V|Enforcer Jet Bike|24|2|1-5|4+|6+|4+|1|2|Vehicle|DB Laser Rifle: R6, Weight of Fire (1), Rapid Fire|-
V|Enforcer Strider|30|3|1-2|4+|5+|4+|3|4|Vehicle, Scout|-|2: Walker (All)
''', '''
Pistol*|0|0|R3|-|Small Arms
Laser Rifle|2|0|R6|Rapid Fire|Small Arms
Incinerator|4|0|R2|Volatile, It Burns!|Light (Assault), Heavy (Assault)
Burst Laser|4|0|R8|Weight of Fire (1), Suppression|Light (Automatic), Heavy (Automatic)
Thermal Rifle|7|1|R3|AP2|Light (Assault)
Fusion Gun|6|1|R4|Heavy, Frag (3)|Light (Assault)
Missile Launcher|8|1|R8|AP5, Heavy|Light (Explosive)
Sniper Rifle|12|1|R10|Heavy, Sniper Scope|Light (Sniper)
DB Laser Rifle (Dominator)|3|0|R6|Weight of Fire (1), Rapid Fire|Heavy (Automatic)
Energy Gauntlet|3|0|RF|Knockback|Light (Melee)
Tag Rifle|8|0|R6|Tag|Recon
Combat Shotgun|1|0|R2|Knockback|Small Arms
Wristblade|5|0|RF|AP1|Light (Melee)
Equalizer**|10|1|R12|AP4|Walker (Lance)
Assault Flamer|6|1|R2|Volatile, It Burns!|Walker (Assault)
Chainsaw|5|0|RF|AP1|Walker (Melee)
Heavy Burst Laser**|8|1|R10|Suppression, Weight of Fire (2)|Walker (Automatic)
Strider Aggressor Shield|10|1|-|Walker Shield|Walker (Shield)
Strider Grav-ram Spear|15|1|RF|AP2 / R4: AP2, Frag (3)|Walker (Explosive)
''', 'Ammo 2, AP Ammo 4, Defender Shield 5, Frag Grenade 6, Holo-Sight 8, Medi-Pack 5, Sentry Gun 8, Smoke Grenade 3, Thermal Mines 4, Scout Bike 12'),
'veermyn': ('Veer-Myn', '#7d8b2e', '''
L|Brood Mother|38|4|1-2|5+|5+|4+|2|2|Tactician (2)|Chem Staff: R1, AP1, It Burns!; Claws: RF, AP1|Leader, Small Arms, Light (All)|4|bodyguard
L|Progenitor|30|3|2-3|5+|5+|4+|0|1|Tactician (1)|Ray Gun: R4, Weight of Fire (1), Rapid Fire|Leader, Small Arms, Light (All)|3|surge
T|Crawler|12|1|2-3|6+|5+|5+|0|1|-|Ray Gun: R4, Weight of Fire (1), Rapid Fire|Small Arms
T|Stalker|10|1|2-3|7+|4+|5+|0|1|-|Ray Pistol: R2|Small Arms, Light (Melee)
S|Malignus Chem Thrower|18|2|2-3|5+|6+|5+|0|1|-|Chem Thrower: R1, AP1, Volatile, It Burns!|Small Arms, Light (All)
S|Night Terror with Scythes|26|3|2-3|-|4+|5+|0|2|Rampage|Scythes: RF, AP1, Frenzy (1)|-
S|Night Terror with Spitter|26|3|2-3|5+|5+|5+|0|2|Rampage|Heavy Chem Spitter: R5, AP3|-
S|Creeper|12|1|2-3|6+|5+|5+|0|1|Engineer|Ray Pistol: R2; Det Pack (Mag Lock): RF, AP2; Det Pack (Prox Fuse): R1, AP2|Small Arms, Light (Melee, Explosive)
S|Nightmare|23|2|1-2|6+|4+|4+|0|2|-|-|2: Small Arms, Light (Melee, Assault), Heavy (Assault, Melee)
V|Rumbler Weapon Platform|16|2|1-2|5+|-|5+|0|4|Vehicle|-|1: Vehicle (All)
V|Tangle|25|3|1-1|5+|6+|5+|1|4|Psychic, Vehicle|Visions of Glory: R4, Invigorate; Psychic Visions of Death: R5, Stun, Psychic|-
''', '''
Ray Pistol*|0|0|R2|-|Small Arms
Ray Gun|3|0|R4|Weight of Fire (1), Rapid Fire|Small Arms
Chem Staff|5|1|R1|AP1, It Burns!|Leader
Spitter Rifle|12|1|R6|AP1, Sniper Scope, Heavy|Leader
Chem Thrower|4|0|R1|AP1, Volatile, It Burns!|Light (Assault)
Chem Spitter|9|1|R6|AP2, Rapid Fire|Light (Automatic)
Chemical Grenade Launcher|12|1|R5|Indirect (4)|Light (Explosive)
Det Pack (Mag Lock)|4|0|RF|AP2|Light (Explosive)
Det Pack (Prox Fuse)|4|0|R1|AP2|Light (Explosive)
Big Drill|5|0|RF|AP1|Heavy (Melee)
Two-Handed Drill**|8|1|RF|AP3|Heavy (Melee)
Pair of Drills**|7|1|RF|AP1, Frenzy (1)|Heavy (Melee)
Heavy Chem Thrower**|9|1|R3|AP1, Volatile, It Burns!, Heavy|Heavy (Assault)
Super Heavy Chem Thrower|12|1|R3|AP2, Volatile, It Burns!, Heavy|Vehicle (Assault)
Super Heavy Chem Spitter|12|1|R8|AP2, Weight of Fire (1), Suppression, Heavy|Vehicle (Automatic)
''', 'Ammo 2, AP Ammo 4, Frag Grenade 6, Smoke Grenade 3'),
'forge': ('Forge Fathers', '#b3702a', '''
L|Steel Warrior Huscarl|32|3|1-2|3+|4+|4+|1|1|Tactician (1)|Hailstorm Pistol: R4, Weight of Fire (1), Rapid Fire; Forge Hammer: RF, AP1|Leader, Small Arms, Light (Melee)|4|stubborn
L|Chief Brokkr|26|1|1-2|5+|3+|4+|0|1|Tactician (1), Frenzy (1), Tough|Burst Pistol: R3, Rapid Fire|Leader, Small Arms, Light (Melee)|5|lucky
L|Forge Guard Huscarl|41|3|1-2|3+|4+|4+|2|1|Tactician (2), Life Support|Hailstorm Rifle: R6, AP1; Forge Hammer: RF, AP1|Leader, Heavy (Automatic), Light (Melee)|4|starforged
T|Steel Warrior|21|2|1-2|4+|5+|4+|1|1|-|Hailstorm Rifle: R6, AP1, Rapid Fire|Small Arms
T|Brokkr|16|1|1-2|5+|4+|4+|0|1|Frenzy (1)|Burst Pistol: R3, Rapid Fire|Small Arms, Light (Melee)
T|Militia|14|1|1-2|5+|5+|4+|0|1|-|Hailstorm Rifle: R6, AP1, Rapid Fire|Small Arms
S|Stormrage Veteran|21|2|1-2|4+|5+|4+|1|1|-|Hailstorm Rifle: R6, AP1, Rapid Fire|Small Arms, Light (Automatic, Explosive, Assault), Heavy (Automatic)
S|Forge Guard|30|3|1-1|4+|5+|4+|2|1|Life Support|Hailstorm Rifle: R6, AP1, Rapid Fire; Forge Hammer: RF, AP1|Heavy (Automatic, Assault), 1: Light (Explosive)
S|Bomb Bot|8|0|1-2|-|-|5+|0|1|Vehicle, Remote, BOOM! (5)|-|-
S|Brokkr Engineer|14|1|1-2|6+|5+|4+|0|1|Engineer|Burst Pistol: R3, Rapid Fire|Small Arms
S|Brokkr Specialist|16|1|1-2|5+|4+|4+|0|1|Frenzy (1)|Burst Pistol: R3, Rapid Fire|Small Arms, Light (Assault, Melee)
V|Inferno Drill|16|2|1-2|4+|-|3+|1|2|Vehicle, Remote|Mining Laser: R24, AP3, Heavy|-
V|Brokkr Bike|23|2|1-4|5+|5+|4+|1|2|Vehicle|Twin Hailstorm Rifles: R6, AP1, Weight of Fire (1), Rapid Fire|-
V|Iron Ancestor|44|3|1-1|4+|5+|4+|4|4|Vehicle, Fire Control|-|2: Walker (All)
V|Thor Pattern Iron Ancestor|62|5|1-2|-|5+|4+|4|4|Vehicle, Frenzy (1)|Twin Forge Hammers: RF, AP2|-
''', '''
Forge Hammer|5|0|RF|AP1|Light (Melee)
Hailstorm Rifle|3|0|R6|AP1, Rapid Fire|Small Arms
Burst Pistol*|0|0|R3|Rapid Fire|Small Arms
Hailstorm Pistol|3|0|R4|Weight of Fire (1), Rapid Fire|Light (Automatic)
Missile Launcher|8|1|R10|AP5, Heavy|Light (Explosive)
Magma Rifle|7|1|R3|AP2, It Burns!|Light (Assault)
Magma Cannon|8|1|R5|AP3|Heavy (Assault)
Twin Hailstorm Pistols|6|0|R4|Weight of Fire (2), Rapid Fire|Light (Automatic)
Twin Magma Cannon|8|1|R4|AP3, Weight of Fire (1)|Walker (Lance)
Power Claw and Flamer|13|1|RF|AP3 / R2: It Burns!|Walker (Assault)
Twin Hailstorm Autocannons|8|1|R8|AP1, Weight of Fire (1)|Walker (Automatic)
Dragon’s Breath|4|0|R2|It Burns!|Light (Assault)
Hailstorm Autocannon|8|1|R8|AP1, Weight of Fire (1), Suppression|Heavy (Automatic)
IA Forge Hammer|5|1|RF|AP2|Walker (Melee)
''', 'Ammo 2, AP Ammo 4, Frag Grenade 6, Smoke Grenade 3, Holo-Sight 8, Medi-Pack 5, Thermal Mines 4'),
'asterians': ('Asterians', '#2a9a94', '''
L|Overseer|30|3|1-2|5+|5+|5+|1|1|Tactician (2), Energy Shield (3)|Energy Pulse: R1, Knockback; Charge Glove: RF, Knockback; Staff of Command: RF, AP2|Leader, Small Arms, Light (Melee)|4|wheels
L|Cypher Prime|24|2|1-2|-|4+|5+|1|1|Tactician (1), Construct, Vulnerable, Toxic Smokescreen, Energy Shield (4)|Lightblade: RF, AP2|Leader, Small Arms, Light (Melee)|5|overcharge
T|Cypher|15|2|1-2|3+|5+|5+|1|1|Construct, Vulnerable, Toxic Smokescreen|Noh Rifle: R5|Small Arms
T|Marionette|10|1|1-2|5+|6+|5+|0|1|Construct|Noh Rifle: R5|Small Arms, Light (Automatic, Assault, Melee)
T|Kalyshi|15|2|2-3|5+|3+|5+|0|1|-|Energy Bow: R4; Glaive: RF, AP1, Frenzy (1)|Kalyshi
S|Cypher Specialist|15|2|1-2|3+|5+|5+|1|1|Construct, Vulnerable, Toxic Smokescreen|Noh Rifle: R5|Light (Automatic, Explosive), Heavy (Lance)
S|Drone|12|2|1-2|5+|-|6+|0|2|Construct, Beast|-|1: Platform (All)
S|Black Talon|20|2|1-2|3+|5+|5+|1|1|Construct, Vulnerable, Glide, Jump Pack, Energy Shield (2)|Noh Rifle: R5|Small Arms, Light (Melee)
S|Marionette Specialist|10|1|1-2|5+|6+|5+|0|1|Construct|Noh Rifle: R5|Small Arms, Light (Sniper, Assault, Explosive)
V|Sky Razor|20|2|2-4|4+|-|5+|0|2|Vehicle|Twin Noh Rifles: R5, Weight of Fire (1)|-
''', '''
Charge Glove (Energy Pulse)|1|0|R1|Knockback|Small Arms
Charge Glove|3|0|RF|Knockback|Small Arms
Lightblade|6|1|RF|AP2|Light (Melee)
Grenade Launcher|8|1|R5|Indirect (3)|Light (Explosive)
Phlogistor|5|0|R2|AP1, It Burns!|Light (Assault)
Sniper Rifle|13|1|R8|AP1, Heavy, Sniper Scope|Light (Sniper)
Force Rifle|3|0|R5|Blast|Light (Explosive)
Fission Beamer|12|1|R10|AP5, Heavy|Platform (Lance), Heavy (Lance)
Light Missile Launcher|8|1|R7|AP2|Light (Explosive)
Noh Rifle|2|0|R5|-|Small Arms
Noh Pistol|0|0|R3|-|Small Arms
Plasma Vortex|18|2|R4|AP1, Frag (5)|Platform (Explosive)
Pulse Bombard|18|2|R8|Indirect (4)|Platform (Artillery)
Shield Generator|12|1|-|Shield Generator (4)|Platform (Shield)
''', 'Ammo 2, AP Ammo 4, Energy Shield (2) 5, Energy Shield (3) 7, Energy Shield (4) 9, Frag Grenade 6, Holo-Sight 8, Smoke Grenade 3, Medi-Pack 5, Stun Grenade 4'),
'marauders': ('Marauders', '#4f7a34', '''
L|Commando Captain|22|2|1-2|6+|6+|4+|0|1|Tactician (2)|Pistol: R3|Leader, Small Arms|3|genius
L|Commando Sergeant|18|1|1-2|5+|4+|4+|0|1|Tactician (1)|Pistol: R3|Leader, Small Arms, Light (Melee)|4|numbers
L|Marauder Warlord|26|1|1-2|5+|3+|4+|0|2|Tactician (1), Tough|Heavy Pistol: R4, Weight of Fire (1); Claw: RF, AP1|Leader, Small Arms, Light (Melee)|5|rage
T|Commando|12|1|1-2|5+|5+|4+|0|1|-|Rifle: R6, Rapid Fire|Small Arms, Light (Melee)
T|Mawbeast|12|1|2-3|-|4+|5+|0|1|Beast|Chainmaw: RF, AP1|-
S|Commando Specialist|12|1|1-2|5+|5+|4+|0|1|-|Rifle: R6, Rapid Fire|Small Arms, Light (Automatic, Assault)
S|Goblin Sniper|14|2|1-2|5+|7+|6+|0|1|-|Heavy Rifle: R8, AP1, Heavy, Sniper Scope|Small Arms, Light (Sniper)
S|Hulk|28|3|1-2|4+|6+|4+|1|3|Tough|HEW Cannon: R12, AP5, Heavy, Weight of Fire (1)|Heavy (All), Hulk
S|Ripper Mauler|22|2|1-2|-|4+|4+|1|3|Tactician (1), Solid|Buzzsaw: RF, AP1, Frenzy (1); Ram: RF, Knockback|Heavy (Melee)
S|Ripper Rainmaker|22|2|1-2|5+|6+|4+|1|3|Solid|Rotary Cannon: R5, Weight of Fire (1); HEW Beamer: R7, AP3; Frag Launchers: R3, Frag (3); Rocket Salvo: R8, Indirect (3)|Heavy (Explosive, Lance, Automatic)
S|Mawbeast Bomber|14|1|2-3|-|4+|5+|0|1|Beast, BOOM! (4)|Chainmaw: RF, AP1|-
S|Sky Scraper|17|2|1-3|5+|5+|4+|0|1|Jump Pack|Rifle: R6, Rapid Fire|Small Arms, Light (Automatic, Melee)
V|Guntrack|13|2|1-1|5+|-|6+|1|4|Vehicle|-|1: Vehicle (All)
V|Stuntbot|26|4|1-2|5+|6+|5+|3|4|Vehicle|-|3: Walker (All)
''', '''
Pistol*|0|0|R3|-|Small Arms
Heavy Pistol|3|0|R4|Weight of Fire (1)|Small Arms
Claw|5|0|RF|AP1|Light (Melee)
Ripper Talon|8|0|RF|AP2|Light (Melee)
Thermal Cannon|3|0|R4|AP1|Walker (Assault)
Auxiliary Flamer|4|0|R2|One-Use, It Burns!|Walker (Assault)
Rifle|2|0|R6|Rapid Fire|Small Arms
Flamer|4|0|R2|Volatile, It Burns!|Light (Assault)
HMG|4|0|R6|Weight of Fire (1), Suppression|Light (Automatic)
Buzzsaw|7|1|RF|AP1, Frenzy (1)|Walker (Melee), Heavy (Melee)
Ram|3|0|RF|Knockback|Heavy (Melee)
Rotary Cannon|3|0|R5|Weight of Fire (1), Rapid Fire|Heavy (Automatic)
HEW Beamer|8|1|R7|AP3|Heavy (Lance)
Frag Launchers|6|1|R3|Frag (3)|Heavy (Explosive)
Rocket Salvo|10|1|R8|Indirect (3)|Heavy (Explosive)
HEW Cannon|10|2|R12|AP5, Heavy, Weight of Fire (1)|Vehicle (Lance), Hulk
Heavy Mortar|12|2|R10|Indirect (4), Heavy|Vehicle (Artillery)
Heavy Rifle|13|1|R8|AP1, Heavy, Sniper Scope|Light (Sniper)
''', 'Ammo 2, AP Ammo 4, Holo-Sight 8, Frag Grenade 6, Medi-Pack 5, Smoke Grenade 3'),
'rebs': ('Rebs', '#8a5a9c', '''
L|Rebel Commander|28|3|1-2|3+|5+|5+|0|1|Tactician (2)|Long Rifle: R8|Leader, Small Arms, Light (Sniper, Melee, Automatic)|4|short
L|Yndij Infiltrator Commander|20|2|1-2|5+|4+|5+|0|1|Tactician (1), Agile, Scout|Rifle: R6, Rapid Fire|Leader, Small Arms, Light (Sniper, Melee, Automatic)|5|shadows
T|Rebel Trooper|7|1|1-2|5+|6+|6+|0|1|-|Rifle: R6, Rapid Fire|Small Arms, Light (Melee)
T|Rebel Yndij|12|1|1-2|5+|5+|6+|0|1|Agile, Scout|Rifle: R6, Rapid Fire|Small Arms, Light (Melee)
T|Sphyr Loader|8|1|1-2|5+|6+|6+|0|1|Loader|Pistol: R3|Small Arms, Light (Melee)
S|Rebel Sorak|10|1|1-2|5+|6+|5+|0|1|-|Blaster: R4, Blast|Small Arms, Light (Melee, Automatic)
S|Rebel Specialist|7|1|1-2|5+|6+|6+|0|1|-|Rifle: R6, Rapid Fire|Small Arms, Light (Automatic, Assault, Explosive, Artillery)
S|Kraaw Warrior|10|1|1-2|6+|4+|6+|0|1|Glide, Scout|Wrist Blaster: R3, Blast|Small Arms, Light (Assault)
S|Zee Scavenger|6|0|1-2|7+|7+|6+|0|1|Scavenger|Pistol: R3|Small Arms
S|Survey Drone|7|0|2-3|-|-|4+|0|1|Construct, Agile|-|-
S|Judwan Medic|12|1|1-2|-|-|6+|0|1|Medic, Non-Combatant, Energy Shield (3)|-|-
S|Rebel Grogan|12|1|1-2|5+|5+|4+|0|1|-|Rifle: R6|Small Arms, Heavy (All)
S|Rebel Teraton|30|3|1-2|6+|4+|5+|1|3|Teleport, Tough|Ceremonial Blades: RF, AP1; Grenade Launcher: R3, One-Use, Frag (3); Hand Flamer: R2, One-Use, It Burns!|Small Arms, Light (Melee, Assault)
S|Sphyr Lancer|18|2|1-2|4+|6+|5+|0|1|-|Mata Magma Lance: R5, AP2|Small Arms, Light (Assault, Automatic)
S|Rin Nomad|17|2|1-2|4+|5+|5+|1|1|-|Twin Pistols: R3, Weight of Fire (1); Twin Knives: RF, Frenzy (1)|Small Arms, Light (Sniper, Automatic, Melee)
S|Rebel Sniper|16|2|1-2|4+|6+|6+|0|1|-|Sniper Rifle: R8, Sniper Scope|Small Arms, Light (Sniper)
V|Rebel Strider|30|3|1-2|5+|5+|4+|3|4|Vehicle|-|2: Walker (All)
''', '''
Pistol*|0|0|R3|-|Small Arms
Rifle|2|0|R6|Rapid Fire|Small Arms
Long Rifle|3|0|R8|-|Small Arms
Assault Flamer|6|1|R2|Volatile, It Burns!|Walker (Assault)
Chainsaw|5|1|RF|AP1|Walker (Melee)
Sniper Rifle|16|0|R8|Sniper Scope|Light (Sniper)
Polaris Cannon**|10|1|R10|AP4|Walker (Lance)
Onslaught Cannon|3|1|R5|Weight of Fire (1), Suppression|Heavy (Automatic)
Desolator|8|0|R8|AP2|Heavy (Lance)
Missile Launcher|8|1|R10|AP4, Heavy, Slow Reload|Light (Explosive)
Ceremonial Blades|5|1|RF|AP1|Light (Melee)
Grenade Launcher|3|0|R3|One-Use, Frag (3)|Light (Explosive)
Hand Flamer|4|0|R2|One-Use, It Burns!|Light (Assault)
Wrist Blaster|2|0|R3|Blast|Light (Assault)
Blaster|3|0|R4|Blast|Light (Automatic)
Combat Blades|5|0|RF|Frenzy (1)|Light (Melee)
Heavy Burst Laser**|8|1|R10|Suppression, Weight of Fire (2)|Walker (Automatic)
''', 'Ammo 2, AP Ammo 4, Holo-Sight 8, Frag Grenade 6, Medi-Pack 5, Smoke Grenade 3, Energy Shield (3) 12, Stun Grenade 4'),
}

MERCS = '''
Sergeant Howlett|27|3|1-2|5+|4+|3+|1|1|Tough, Frenzy (1), Rampage, Jump Pack|Claws: RF, AP2; Pistol: R3|enforcers
Aqissiaq|16|2|1-2|-|3+|5+|0|1|Tough, Frenzy (1), Rampage|Nuka: RF, AP2, Knockback|plague
Eddak P’Mera|30|3|2-3|4+|5+|5+|0|1|Agile, Tough, Scout, Tactician (1)|Crossbow: R6, AP1|rebs
Chief Radgrad|40|5|1-2|5+|4+|4+|1|3|Tough, Frenzy (1), Solid, Tactician (1)|Decapitator: RF, AP3; Twin Blasters: R4, AP2, Weight of Fire (1)|any
Boomer, Grenadier|18|2|1-2|4+|6+|6+|0|1|Engineer, Volatile, Tough, BOOM! (3)|Pistol: R3; Frag Grenades: R3, Frag (3), Grenade; Smoke Grenades: R3, Grenade, Smoke; Stun Grenades: R3, Grenade, Stun|any
The Helfather|22|2|1-2|5+|6+|5+|2|1|-|Xerxes Cannon: R6, AP3, Heavy, It Burns!|any
Freya|16|1|1-2|5+|5+|4+|0|1|Engineer|Hailstorm Pistol: R4, Weight of Fire (1)|any
Nastanza|25|2|1-2|3+|6+|5+|0|1|Energy Shield (1)|Sniper Rifle: R14, AP1, Sniper Scope|any
Wrath|32|3|1-2|3+|3+|3+|1|1|Rampage, Tough|Fusion Gauntlet: R4, Frag (3), One-Use; Praetorian Pistol: R4, AP1, It Burns!; Blade of the Seven: RF, AP1|-enforcers
Chovar Psychic|20|2|1-2|5+|-|6+|0|3|Psychic, Energy Shield (2)|Mind Storm: R4, Blast, Psychic; Blank: R4, Stun, Psychic; Passion: R4, Invigorate, Psychic|any
The Survivor|22|2|1-2|5+|5+|3+|1|1|Tough, Weight of Fire (1), Frenzy (1)|Sawn-Off: R2, Knockback; Pistol: R3|any
Project Oberon|28|3|1-2|4+|4+|4+|0|1|Scout, Weight of Fire (1), Energy Shield (1)|Needler: R4, AP1; Toxic Shards: RF, AP1, Toxic|any
Blaine|30|3|1-2|6+|3+|4+|1|1|Tough, Scout, Frenzy (1)|Raskan Punch-Blade: RF, AP2; Pistol: R3|any
Blaine on Jetbike|34|4|1-5|5+|3+|4+|1|2|Tough, Frenzy (1), Vehicle|Wicked Blades: RF, AP2; Pistol: R3|any
Teraton Shock Trooper|20|2|1-2|5+|5+|4+|1|2|Teleport|ARC Launcher: R4, AP1; Mace: RF, Frenzy (1)|-plague,veermyn
Ogre Terminator|28|3|1-2|5+|6+|4+|1|3|Solid|Mini-Gun: R5, Suppression, Weight of Fire (1); Shank Bayonet: RF, AP1|-plague
Hund Rebel Bounty Hunter|27|3|1-2|3+|5+|3+|1|1|Fire Control|Twin Pistols: R3, Weight of Fire (1); Sniper Rifle: R8, Sniper Scope|-plague
Recon Unit N32-19|30|3|1-2|4+|6+|3+|0|1|Tactician (1), Recon Drone, Holo-Sight|Tag Rifle: R6, Tag|enforcers|3|rope
Dr Simmonds|18|2|2-3|6+|5+|3+|0|1|Tough, Tactician (1), Medic|Rifle: R6, Rapid Fire|plague|4|knife
'''

SPECIAL = {
'mutation': ('Mutation', 'At the start of a model’s activation, roll a d8. For the rest of the Round it gains: 1-2 Agile, 3-4 Frenzy (1), 5-6 one more AP on its Fight weapon, 7-8 one more Armour.'),
'infection': ('Infection', 'When an enemy model is killed, it rises as a Pinned, activated Zombie on your side in the same cube.'),
'bastion': ('Bastion', 'One of your models gets +1 Armour against one attack. Choose before the attack is rolled.'),
'mobile': ('Mobile Infantry', 'At the start of an activation, a model with a Jump Pack that is not a Vehicle makes a free Sprint. It cannot Move or Sprint again this activation.'),
'target': ('Target Acquisition', 'Mark one enemy model as Tagged for the rest of the Round. No line of sight is needed.'),
'stalwart': ('Stalwart', 'Re-roll any number of your dice in one Survive test.'),
'bodyguard': ('Bodyguard', 'When the Brood Mother is shot at, a Crawler or Stalker next to the line of fire steps in and is the target instead.'),
'surge': ('Surge', 'A Veer-Myn model that had already activated at the start of this Turn moves 1 cube. This may start a Fight.'),
'stubborn': ('Too Stubborn To Die', 'The active model rolls 3 dice to Survive. With 3 successes it loses one Damage.'),
'lucky': ('Strike It Lucky', 'After your model picks up an item, swap it for a random unused item. Not for a Booby Trap.'),
'starforged': ('Starforged Armour', 'Lower the AP of an attack on your model by 1 for each result you spend.'),
'wheels': ('Wheels Within Wheels', 'Discard one of the enemy’s Command Dice.'),
'overcharge': ('Overcharge', 'At the start of an activation, the model’s Noh Rifle gains Rapid Fire and Weight of Fire (2) until the activation ends.'),
'genius': ('Tactical Genius', 'The active model uses and discards one of the enemy’s Move, Shoot or Fight Command Dice.'),
'numbers': ('By The Numbers', 'Re-roll the failed dice of one test made by a Commando.'),
'rage': ('Green Rage', 'One model has Frenzy (4) for the rest of the Round.'),
'short': ('Always Short', 'Put a random face-down item in an empty cube next to the active model.'),
'shadows': ('Hide in Shadows', 'At the end of a model’s activation it hides. No Shoot action can target it for the rest of the Round.'),
'rope': ('Rope-a-dope', 'When an enemy moves into a cube with one of your models that has not activated, move that model 1 cube away with no breaking away test.'),
'knife': ('Under the Knife', 'The active model, if not a Vehicle, gains one of these until the Round ends: AP2 Claws in a Fight, +1 Move Speed, or Jump Pack and Glide.'),
}

ELITE = {
'n3219': ('Recon Unit N32-19', 'enforcers', 'Recon Unit N32-19', '''
T|Pathfinder|15|2|1-2|4+|6+|4+|0|1|Scout|Tag Rifle: R6, Tag|Small Arms, Recon
S|Pathfinder Specialist|15|2|1-2|4+|6+|4+|0|1|Scout|Tag Rifle: R6, Tag|Small Arms, Recon, Light (Sniper)
S|Assault Enforcer|14|1|1-2|5+|5+|4+|1|1|Jump Pack|Pistol: R3; Wristblade: RF, AP1|Small Arms, Light (Melee)
S|Enforcer Engineer|14|2|1-2|5+|6+|4+|1|1|Engineer, Jump Pack|Laser Rifle: R6, Rapid Fire|Small Arms
S|D.O.G. Drone|12|1|2-4|6+|-|6+|0|1|Construct, Beast|Burst Laser: R8, Weight of Fire (1), Suppression|-
V|Enforcer Jet Bike|24|2|1-5|4+|6+|4+|1|2|Vehicle|DB Laser Rifle: R6, Weight of Fire (1), Rapid Fire|Heavy (Automatic), Light (Explosive)
''', 'Ammo 2, AP Ammo 4, Defender Shield 5, Frag Grenade 6, Medi-Pack 5, Sentry Gun 8, Smoke Grenade 3, Thermal Mines 4, Scout Bike 12'),
'simmonds': ('Dr Simmonds', 'plague', 'Dr Simmonds', '''
T|Stage 3A|10|1|2-3|6+|5+|5+|0|1|-|Rifle: R6, Rapid Fire|Small Arms
T|Stage 3Z Zombie|6|0|1-2|-|5+|6+|0|1|Horde, Vulnerable|-|-
S|Stage 2A|16|2|1-2|-|4+|4+|1|2|Rampage|-|-
S|Stage 3A Specialist|10|1|2-3|5+|6+|5+|0|1|-|Rifle: R6, Rapid Fire|Small Arms, Light (All)
S|Plague Enforcer|20|2|1-2|5+|5+|5+|1|1|Jump Pack|Experimental Weapon: R5, Experimental|Heavy (Automatic, Assault, Explosive)
S|Plague Teraton|24|3|1-2|-|4+|5+|1|3|Teleport, Tough|Claws: RF, Knockback|-
V|Plague Strider|30|3|1-2|6+|4+|4+|3|4|Vehicle|-|2: Walker (All)
''', 'Ammo 2, AP Ammo 4, Frag Grenade 6, Holo-Sight 8, Medi-Pack 5, Smoke Grenade 3, Energy Shield (3) 12'),
}

EXTRA = '''
T|Recon Drone|0|0|2-3|5+|6+|4+|0|1|Scout, Beast, Construct|Electro Shock: RF, Knockback; Rangefinder: R10, Tag, Non-Lethal|-
T|Sentry Gun|0|0|0-0|4+|-|5+|0|1|Construct, Vulnerable, Emplaced|Heavy Rifle: R8, Weight of Fire (1)|-
'''

QUICK = {
'plague': [['Plague', ['Stage 1A', 'Stage 2A', 'Stage 3A', 'Stage 3A', 'Stage 3D Hellhound', 'Stage 3D Hellhound', 'Stage 3A Specialist+HMG']]],
'enforcers': [['Rulebook team', ['Enforcer Captain', 'Assault Enforcer', 'Enforcer', 'Enforcer Specialist+Burst Laser', 'D.O.G. Drone']]],
'veermyn': [['Veer-Myn', ['Progenitor', 'Crawler', 'Crawler', 'Stalker', 'Malignus Chem Thrower', 'Creeper']]],
'forge': [['Rulebook team', ['Steel Warrior Huscarl', 'Steel Warrior', 'Steel Warrior', 'Stormrage Veteran+Dragon’s Breath']]],
'asterians': [['Asterians', ['Overseer', 'Cypher', 'Cypher', 'Marionette', 'Marionette', 'Cypher Specialist+Force Rifle']]],
'marauders': [['Marauders', ['Commando Sergeant', 'Commando', 'Commando', 'Mawbeast', 'Commando Specialist+HMG', 'Hulk']]],
'rebs': [['Rebs', ['Rebel Commander', 'Rebel Trooper', 'Rebel Trooper', 'Rebel Yndij', 'Kraaw Warrior', 'Rebel Sorak', 'Rebel Grogan+Onslaught Cannon']]],
}

ITEMS = {
'Ammo': ('ammo', 'c', 'One use. +1 dice on one Shoot action.'),
'AP Ammo': ('apam', 'r', 'One use. +1 dice and AP1 on one Shoot action.'),
'Defender Shield': ('dsh', 'r', '+1 Armour for the carrier and for friendly Size 1 or 2 models in its cube.'),
'Energy Shield (2)': ('es2', 'u', 'Rolls 2 dice, 6+ stops one Potential Damage. Breaks if it rolls more 1s than successes.'),
'Energy Shield (3)': ('es3', 'u', 'Rolls 3 dice, 6+ stops one Potential Damage. Breaks if it rolls more 1s than successes.'),
'Energy Shield (4)': ('es4', 'u', 'Rolls 4 dice, 6+ stops one Potential Damage. Breaks if it rolls more 1s than successes.'),
'Frag Grenade': ('frag', 'c', 'One use. R3, Frag (3), Grenade.'),
'Holo-Sight': ('holo', 'r', '+1 dice on Shoot actions. Not with Indirect or a Sniper Scope.'),
'Medi-Pack': ('medi', 'c', 'One use. Special action: remove all Damage from the carrier or a friend in its cube.'),
'Sentry Gun': ('sentry', 'r', 'An Engineer sets it up or packs it with a Special action. It then shoots once each Round.'),
'Smoke Grenade': ('smoke', 'c', 'One use. R3, Grenade. Smoke blocks line of sight through its cube.'),
'Stun Grenade': ('stun', 'r', 'One use. R3, Grenade. Every model in the cube is marked as activated.'),
'Thermal Mines': ('mines', 'r', 'One use. AP3 in one Fight.'),
'Scout Bike': ('bike', 'u', 'The carrier counts as a Vehicle with Speed 1-5.'),
}

KEYS = {'rapid fire': 'rf', 'heavy': 'hv', 'knockback': 'kb', 'blast': 'bl', 'volatile': 'vol', 'it burns!': 'burn', 'suppression': 'sup', 'sniper scope': 'scope', 'slow reload': 'slow', 'one-use': 'one', 'experimental': 'exp', 'tag': 'tag', 'stun': 'stun', 'psychic': 'psy', 'invigorate': 'inv', 'toxic': 'tox', 'grenade': 'gr', 'smoke': 'smk', 'non-lethal': 'nl', 'walker shield': 'ws',
        'agile': 'agile', 'beast': 'beast', 'construct': 'con', 'engineer': 'eng', 'fire control': 'fc', 'glide': 'glide', 'horde': 'horde', 'jump pack': 'jp', 'life support': 'ls', 'loader': 'load', 'medic': 'medic', 'non-combatant': 'nc', 'rampage': 'ramp', 'remote': 'rem', 'scavenger': 'scav', 'scout': 'scout', 'solid': 'solid', 'teleport': 'tele', 'tough': 'tough', 'toxic smokescreen': 'txs', 'vehicle': 'veh', 'vulnerable': 'vul', 'flight': 'fly', 'recon drone': 'rd', 'holo-sight': 'holo', 'emplaced': 'emp'}
NKEYS = {'weight of fire': 'wof', 'frag': 'frag', 'indirect': 'ind', 'frenzy': 'fz', 'tactician': 'tac', 'boom!': 'boom', 'energy shield': 'es', 'shield generator': 'sg'}


def split_top(s, sep=','):
    out, cur, d = [], '', 0
    for ch in s:
        if ch == '(':
            d += 1
        if ch == ')':
            d -= 1
        if ch == sep and d == 0:
            out.append(cur.strip())
            cur = ''
        else:
            cur += ch
    out.append(cur.strip())
    return [x for x in out if x]


def keys(s):
    k = {}
    if s.strip() in ('-', ''):
        return k
    for t in split_top(s):
        m = re.match(r'^AP(\d)$', t)
        if m:
            k['ap'] = int(m.group(1))
            continue
        m = re.match(r'^(.*?) \((\d)\)$', t)
        if m and m.group(1).lower() in NKEYS:
            k[NKEYS[m.group(1).lower()]] = int(m.group(2))
            continue
        k[KEYS[t.lower()]] = 1
    return k


def rng(s):
    s = s.strip()
    return 0 if s == 'RF' else (-1 if s == '-' else int(s[1:]))


def weapons(s):
    out = []
    if s.strip() == '-':
        return out
    for w in split_top(s, ';'):
        n, r = w.split(': ', 1)
        p = split_top(r)
        out.append({'n': n, 'r': rng(p[0]), 'k': keys(', '.join(p[1:]))})
    return out


def groups(s):
    out = []
    for t in split_top(s):
        m = re.match(r'^(.*?) \((.*)\)$', t)
        if m:
            out += [m.group(1) + '/' + x.strip() for x in m.group(2).split(',')]
        else:
            out.append(t)
    return out


def options(s):
    o, hp = [], 0
    s = s.strip()
    if s in ('-', ''):
        return {}
    m = re.match(r'^(\d): (.*)$', s)
    if m:
        return {'hp': int(m.group(1)), 'hw': groups(m.group(2))}
    m = re.search(r', (\d): (.*)$', s)
    r = {}
    if m:
        r = {'hp': int(m.group(1)), 'hw': groups(m.group(2))}
        s = s[:m.start()]
    r['o'] = groups(s)
    return r


def st(x):
    return 0 if x == '-' else int(x.replace('+', ''))


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def unit(line, fid):
    p = [x.strip() for x in line.split('|')]
    p += [''] * (17 - len(p))
    t, n, pts, vp, sp, s, f, sv, ar, sz, ab, wp, op, rec, spc, src = p[:16]
    a, b = sp.split('-')
    u = {'id': fid + ':' + slug(n), 'n': n, 't': t, 'p': int(pts), 'vp': int(vp), 'sp': [int(a), int(b)], 's': st(s), 'f': st(f), 'sv': st(sv), 'ar': int(ar), 'sz': int(sz), 'ab': keys(ab), 'w': weapons(wp)}
    if t == 'V':
        u['ab']['veh'] = 1
    u.update(options(op))
    if rec:
        u['rec'] = int(rec)
        u['spl'] = spc
    if src:
        u['src'] = src
    return u


def weapon_rows(s):
    out = []
    for l in s.strip().split('\n'):
        n, pts, vp, r, k, g = [x.strip() for x in l.split('|')]
        two = n.endswith('**')
        keep = n.endswith('*') and not two
        w = {'n': n.rstrip('*'), 'p': int(pts), 'vp': int(vp), 'g': groups(g)}
        if two:
            w['two'] = 1
        if keep:
            w['keep'] = 1
        parts = k.split(' / ')
        w['w'] = [{'n': w['n'], 'r': rng(r), 'k': keys(parts[0])}]
        for x in parts[1:]:
            r2, k2 = x.split(': ', 1)
            w['w'].append({'n': w['n'], 'r': rng(r2), 'k': keys(k2)})
        out.append(w)
    return out


def items(s):
    return [[m.group(1), int(m.group(2))] for m in (re.match(r'^(.*) (\d+)$', x.strip()) for x in s.split(','))]


def quick(teams, us, ws):
    by, wb = {u['n']: u for u in us}, {w['n']: w for w in ws}
    out = []
    for n, ms in teams:
        l, tot = [], 0
        for m in ms:
            a = m.split('+')
            u = by[a[0]]
            tot += u['p'] + sum(wb[x]['p'] for x in a[1:])
            l.append([u['id'], a[1:], ''])
        out.append({'n': n, 'p': tot, 'l': l})
    return out


PIC_ALIAS = {
    'plague-enforcer': 'enforcer', 'dr-simmonds': 'dr-gayle-simmonds', 'stormrage-veteran': 'steel-warrior-specialist-stormrage-veteran', 'thor-pattern-iron-ancestor': 'iron-ancestor', 'yndij-infiltrator-commander': 'rebel-yndij',
}
PIC_URL = {
    'kalyshi': ('asterians', 'Kalyshi'), 'marionette': ('asterians', 'Marionette'), 'marionette-specialist': ('asterians', 'Marionette'),
}


def pictures(units):
    import json
    import os
    base = os.path.dirname(os.path.abspath(__file__))
    urls = json.load(open(os.path.join(base, 'dz_images.json'), encoding='utf-8'))
    for u in units:
        s = u['id'].split(':')[1]
        for n in (PIC_ALIAS.get(s), s):
            if n and os.path.exists(os.path.join(base, '..', 'images', 'units', n + '.webp')):
                u['img'] = 'images/units/' + n + '.webp'
                break
        else:
            if s in PIC_URL:
                u['img'] = urls.get(PIC_URL[s][0], {}).get(PIC_URL[s][1], '')


def dz2_data():
    fac = {}
    for fid, (n, col, us, ws, it) in FACTIONS.items():
        ul = [unit(l, fid) for l in us.strip().split('\n')]
        wl = weapon_rows(ws)
        fac[fid] = {'n': n, 'c': col, 'u': ul, 'w': wl, 'i': items(it), 'q': quick(QUICK[fid], ul, wl)}
    mercs = []
    for l in MERCS.strip().split('\n'):
        p = [x.strip() for x in l.split('|')]
        u = unit('C|' + '|'.join(p[:11]) + '|-' + ('|' + '|'.join(p[12:]) if len(p) > 12 else ''), 'm')
        u['for'] = p[11]
        mercs.append(u)
    elite = {}
    for eid, (n, fid, lead, us, it) in ELITE.items():
        elite[eid] = {'n': n, 'f': fid, 'lead': 'm:' + slug(lead), 'u': [unit(l, eid) for l in us.strip().split('\n')], 'i': items(it)}
    extra = [unit(l, 'x') for l in EXTRA.strip().split('\n')]
    for us in [f['u'] for f in fac.values()] + [mercs, extra] + [e['u'] for e in elite.values()]:
        pictures(us)
    return {'v': VERSION, 'f': fac, 'm': mercs, 'e': elite, 'x': extra, 'sp': {k: list(v) for k, v in SPECIAL.items()}, 'it': {k: list(v) for k, v in ITEMS.items()}}


if __name__ == '__main__':
    import json
    d = dz2_data()
    for k, f in d['f'].items():
        print(k, len(f['u']), 'units', len(f['w']), 'weapons', [(q['n'], q['p']) for q in f['q']])
    print(len(d['m']), 'mercs', len(json.dumps(d)))
