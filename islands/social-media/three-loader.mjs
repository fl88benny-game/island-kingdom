// Node-only acceptance test support; no package or global dependency changes.
export async function resolve(specifier,context,nextResolve) {
 if(specifier==='three')return {url:new URL('./vendor/three.module.js',import.meta.url).href,shortCircuit:true};
 return nextResolve(specifier,context);
}
