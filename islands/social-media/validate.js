import { NPC_RADIUS } from '../../shared/navGraph.js';

// Runs against actual mesh-derived obstacle footprints, not hand-authored routes.
export function validateKingdom({cyber,social}) {
 const graph=social.navGraph, ids=Object.keys(graph.islands), fail=message=>{throw new Error(message);};
 if(ids.length!==7)fail('Expected seven registered islands.');
 if(social.interactives.length!==16)fail('Expected sixteen social landmarks.');
 const adjacency=new Map(Object.keys(graph.nodes).map(id=>[id,[]]));
 for(const e of graph.edges){adjacency.get(e.from).push(e.to);adjacency.get(e.to).push(e.from);
   const a=graph.nodes[e.from],b=graph.nodes[e.to];
   if(e.kind!=='bridge' && (!a.islandId || a.islandId!==b.islandId || !graph.isSegmentWalkable(a.islandId,a.position,b.position)))fail(`Blocked walk edge: ${e.from}`);
 }
 const queue=[Object.keys(graph.nodes)[0]],seen=new Set(queue);
 for(let i=0;i<queue.length;i++)for(const n of adjacency.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n);}
 if(seen.size!==Object.keys(graph.nodes).length)fail('Disconnected navigation nodes.');
 const bridges=Object.values(graph.bridges);
 if(bridges.length!==9)fail('Expected nine kingdom bridges.');
 const cross=social.crossThemeBridge;
 if(!cross || !graph.bridges[cross.userData.navigationId])fail('Cross-theme bridge is not registered.');
 // Check deck width and entrance alignment for every physical bridge.
 for(const physical of [...cyber.bridges,...social.bridges]) {
   const link=graph.bridges[physical.userData.navigationId];
   if(!link || physical.userData.width<2*NPC_RADIUS)fail('Invalid bridge clearance.');
   const {a,b}=physical.userData.endpoints;
   for(const [point,id] of [[a,link.entranceA],[b,link.entranceB]]){
     const node=graph.nodes[id];if(Math.hypot(point.x-node.position.x,point.z-node.position.z)>1e-6)fail('Bridge and graph entrances disagree.');
   }
 }
 let routes=0;
 for(const a of ids)for(const b of ids)if(a!==b){
   if(!graph.findPath(graph.islands[a].nodeIds[0],graph.islands[b].nodeIds[0]).length)fail(`No route: ${a} to ${b}`);routes++;
 }
 let meshes=0,nightMeshes=0;
 social.group.traverse(o=>{
   if(!o.isMesh)return;meshes++;
   if(!o.material.isMeshStandardMaterial || !o.material.flatShading || !o.castShadow || !o.receiveShadow)fail('Incompatible social material or shadow flags.');
   if(o.userData.nightEmissive)nightMeshes++;
 });
 for(const l of social.interactives) {
   const d=l.userData;
   if(!d.id || !d.interactive || !['landmark','defense','hazard'].includes(d.type) || !/^[\x20-\x7e]+ \(.+\)$/.test(d.name) || !/ \(.+\)$/.test(d.island))fail('Invalid landmark metadata.');
 }
 return {islandCount:ids.length,landmarkCount:16,bridgeCount:bridges.length,nodeCount:seen.size,edgeCount:graph.edges.length,routes,meshes,nightMeshes,clearance:graph.islands[ids[0]].clearance};
}
