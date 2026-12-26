/* ===== nouveaux vaisseaux de l'Atelier Vantal et des Chantiers d'Aval ===== */
(function(){const SH=SHIPKIT.SHIPS,S0={"hull":[1,1],"plate":[1,1.06],"mid":[1,0.82],"dark":[1,0.58],"acc":[2,1],"accD":[2,0.72],"winL":["e",0xffd8a0]};
 const def=(id,o,data)=>{SH[id]=Object.assign({id,deep:0x1c1f24,glass:0x3b5466,trim:0x50555d,metal:0x8a9099,B:{xm:4,z0:-8,z1:8,y0:-1.5,y1:1.5},paint(){},baked:1,eng:data.engines,
   build(K){CQM.build(K,id,data,S0);}},o);};
 def('clepsydre',{name:'VX-2 Clepsydre',maker:'Atelier Vantal',cls:'Coursier de précision',c1:0xd6d2c8,c2:0x2f6f8f,glow:0x7fe3ff,len:12.4},CQ2_CLEPSYDRE);
 def('margrave',{name:'MG-6 Margrave',maker:'Atelier Vantal',cls:'Porte-conteneurs scellés',c1:0x6d6a64,c2:0xc88a2e,glow:0xffb35a,len:18.7},CQ2_MARGRAVE);
 def('aube',{name:'Aube',maker:'Chantiers d\'Aval',cls:'Paquebot à anneau',c1:0xe6ddcc,c2:0xb5482c,glow:0xffc070,len:14.4},CQ2_AUBE);
 Object.assign(K2MAP,{clepsydre:['clepsydre',1],margrave:['margrave',1],margrave2:['margrave',2],aube:['aube',1]});
 Object.assign(MKC,{clepsydre:[[0xd6d2c8,0x2f6f8f]],margrave:[[0x6d6a64,0xc88a2e],[0x2d3a44,0xd8d2c2]],aube:[[0xe6ddcc,0xb5482c]]});})();
