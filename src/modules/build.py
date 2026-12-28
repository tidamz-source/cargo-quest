p='/home/claude/fret-neon/index.html';s=open(p).read()
css=open('/home/claude/rpg/style.css').read()
js=''.join(open('/home/claude/rpg/'+f).read() for f in ['p0_px.js','p1_data.js','p2_mods.js','p3_sys.js','p4_hooks.js','p5_ui.js','p6_map.js','p8_fleet.js','p9_hunt.js','p7_init.js','p10_fx.js','p11_menu.js','p12_combat.js','p13_clients.js','p14_scenes.js','p15_audio.js','p16_balance.js','p17_npc.js','p18_real.js','p19_text.js','p20_perf.js','p21_calm.js','p22_escale.js','p23_sidequests.js','p24_fix.js','p25_portals.js','p26_life.js','p27_combat2.js','p28_talents.js','p29_map.js','p30_tut.js','p31_company.js','p32_quit.js','p33_design.js','p34_ships.js','p34b_vaisseaux.js','p35_stations.js','p36_questui.js','p37_slots.js','p38_scrollfix.js','p39_ux.js','p40_kestrel.js','p42_realmobile.js','p46_espion.js','p44_campagne.js','p45_cloison.js','p47_niveaux.js','p47b_hangar.js','hg_givre.js','p50_hangars.js','p51_halo.js','p52_vesper.js','p53_forge.js','p48_drones.js','p49_robots.js','p54_pile.js','p55_combat2.js','p56_accostage.js','p57_voile.js','p58_lumen.js','p59_serre.js','p60_banquise.js','p61_cendre.js','p62_archives.js','p63_briefing.js'])
import re
# remove previous injection if any
s=re.sub(r'/\* RPG-CSS-START \*/.*?/\* RPG-CSS-END \*/','',s,flags=re.S)
s=re.sub(r'<script id="rpg">.*?</script>\n?','',s,flags=re.S)
i=s.index('</style>');s=s[:i]+'/* RPG-CSS-START */'+css+'/* RPG-CSS-END */\n'+s[i:]
s=re.sub(r'/\* RPG-JS-START \*/.*?/\* RPG-JS-END \*/\n?','',s,flags=re.S)
anchor='requestAnimationFrame(frame);\n}\n</script>'
assert anchor in s
s=s.replace(anchor,'requestAnimationFrame(frame);\n/* RPG-JS-START */'+js+'/* RPG-JS-END */\n}\n</script>')
sh=open('/home/claude/rpg/ships.js').read()
s=re.sub(r'/\* SHIPS-START \*/.*?/\* SHIPS-END \*/',lambda m:'/* SHIPS-START */'+sh+'/* SHIPS-END */',s,flags=re.S)
stn=open('/home/claude/rpg/stations.js').read()
s=re.sub(r'/\* STATIONS-START \*/.*?/\* STATIONS-END \*/',lambda m:'/* STATIONS-START */'+stn+'/* STATIONS-END */',s,flags=re.S)
open(p,'w').write(s);print('built',len(s))
