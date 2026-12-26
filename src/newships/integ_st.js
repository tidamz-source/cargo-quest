/* ===== stations du Sablier et d'Aval ===== */
(function(){const S0={"hull":[1,1],"plate":[1,1.08],"mid":[1,0.84],"low":[1,0.7],"acc":[2,1],"accD":[2,0.75],"inD":0x24262b,"glassT":["t",0xcfe6ee,0.26],"sand":0xd8b47a,"sandL":["e",0xffd89a],"winL":["e",0xffd08a],"rust":0x8a4a2c,"tarp":0x6b6a4c,"sol":0x2c3d5c,"_st":1};
 const def=(k,o,pick)=>{STN[k]=Object.assign({id:'st_'+k,main:true,B:{xm:40,z0:-48,z1:42,y0:-36,y1:42},paint(){},baked:1,glow2:0xffa040,trim:0x5d6168,deep:0x1c1e22,metal:0x8a9099,eng:[],
   build(K){const [id,data]=pick();CQM.build(K,id,data,S0);const A=K.root.userData.anims=[];if(K.anim.cranes.length)A.push((dt,t)=>{for(const c of K.anim.cranes)c({t,gear:0,crane:0});});}},o);};
 def('sablier',{c1:0xb9ad94,c2:0x9a7a42,glow:0x86c8ff,len:96,cz:13},()=>['sablier',CQ2_SABLIER]);
 def('aval',{c1:0x8c5a44,c2:0xd59a3a,glow:0xffb070,len:96,cz:10},()=>{const y=(typeof decOn==='function'&&decOn()&&window.decAval)?decAval().y:999,g=y<25?0:y<80?1:2;return ['aval'+g,CQ2_AVAL[g]];});
 STMAP.sablier='sablier';STMAP.aval='aval';})();
