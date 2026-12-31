// Adapt Three's Basis Universal bindings for sites that disallow dynamic JS compilation.
// Keep the original WASM and implement the two Emscripten call bridges as closures.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
const lib = "node_modules/three/examples/jsm/libs/basis/";
const out = "public/basis/";
let src = readFileSync(lib + "basis_transcoder.js", "utf8");
function substitute(start, end, replacement) {
  const a = src.indexOf(start);
  const b = src.indexOf(end, a);
  if (a < 0 || b <= a)
    throw Error("Basis binding changed. Review tools/transcoder.mjs.");
  src = src.slice(0, a) + replacement + "\n" + src.slice(b);
}
substitute(
  "function newFunc(",
  "var __embind_register_class_constructor=",
  `
function craftInvokerFunction(humanName,types,classType,invoke,target) {
 const first=types[1]!==null && classType!==null ? 1 : 2;
 const stack=usesDestructorStack(types);
 return createNamedFunction(humanName,function(...values) {
   if(values.length!==types.length-2)throwBindingError('Unexpected arguments for '+humanName);
   const pending=stack?[]:null;
   const wired=[];
   for(let i=first;i<types.length;i++){
     wired.push(types[i].toWireType(pending,i===1?this:values[i-2]));
   }
   const result=invoke(target,...wired);
   if(stack)runDestructors(pending);
   else for(let i=first;i<types.length;i++){
     const dispose=types[i].destructorFunction;
     if(dispose)dispose(wired[i-first]);
   }
   if(types[0].name!=='void')return types[0].fromWireType(result);
 });
}
`,
);
substitute(
  "var __emval_get_method_caller=",
  "var __emval_get_module_property=",
  `
var __emval_get_method_caller=(count,address,kind)=>{
 const types=emval_lookupTypes(count,address);
 const ret=types.shift();
 return emval_addMethodCaller(function(obj,func,destructorsRef,pointer){
   const args=types.map(type=>{
     const value=type.readValueFromPointer(pointer);
     pointer+=type.argPackAdvance;
     return value;
   });
   const result=kind===1?Reflect.construct(func,args):func.apply(obj,args);
   if(!ret.isVoid)return emval_returnValue(ret,destructorsRef,result);
 });
};
`,
);
writeFileSync(
  out + "basis_transcoder.js",
  "/* Basis Universal, Apache 2.0. Modified Embind bridges. See tools/transcoder.mjs. */\n" +
    src,
);
copyFileSync(lib + "basis_transcoder.wasm", out + "basis_transcoder.wasm");
