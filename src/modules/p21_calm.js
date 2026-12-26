/* ---- sauvegardes : clients retirés et population ramenée à 15 ---- */
function calmFix(){const fix=m=>{if(m.client&&!CLI[m.client]){delete m.client;delete m.chain;}};for(const m of P.missions||[])fix(m);for(const k in boards)if(boards[k]&&boards[k].list)boards[k].list.forEach(fix);if(P.npc)trimNpc();}
const _sgC=startGame;startGame=function(c){_sgC(c);calmFix();};
calmFix();
