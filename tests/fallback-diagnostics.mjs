import {mkdir,writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/** Keep the original assertion and retain its browser evidence before contexts close. */
export async function withFallbackDiagnostics(context,page,options,run){
 await context.tracing.start({screenshots:true,snapshots:true,sources:true});
 let failed=false;
 try{return await run();}
 catch(error){
  failed=true;
  const root=process.env.BROWSER_DIAGNOSTICS_DIR??path.join(os.tmpdir(),`personal-browser-${process.pid}`);
  const prefix=path.join(root,`fallback-${Date.now()}-${process.pid}`);
  try{await mkdir(root,{recursive:true});await writeFile(`${prefix}.json`,JSON.stringify({options,error:String(error)},null,2));}
  catch(captureError){console.warn(`Fallback diagnostics unavailable: ${captureError}`);}
  try{await page.screenshot({path:`${prefix}.png`,timeout:2000});}
  catch(captureError){console.warn(`Fallback screenshot unavailable: ${captureError}`);}
  try{await context.tracing.stop({path:`${prefix}.zip`});}
  catch(captureError){console.warn(`Fallback trace unavailable: ${captureError}`);}
  throw error;
 }finally{if(!failed)await context.tracing.stop();}
}
