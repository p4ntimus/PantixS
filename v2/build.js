import {build} from 'esbuild';
import {cpSync,rmSync} from 'node:fs';
const local = process.argv.includes('--local');
const staging=!local && process.env.PANTIXS_MODE==='staging';
let config=null, vapid='';
if(staging){
  const raw=JSON.parse(process.env.PANTIXS_WEB_CONFIG);
  config={};
  for(const field of ['apiKey','authDomain','projectId','appId','messagingSenderId']){
    if(typeof raw[field]!=='string'|| !raw[field].trim()) throw Error('Missing '+field);
    config[field]=raw[field];
  }
  if(config.projectId==='pantixs') throw Error('Production project blocked');
  vapid=process.env.PANTIXS_VAPID_PUBLIC||'';
  if(vapid && !/^B[\w-]{86}$/.test(vapid)) throw Error('Invalid public VAPID key');
}
const define={LOCAL:String(local),STAGING:String(staging),CONFIG:JSON.stringify(config),VAPID:JSON.stringify(vapid)};
rmSync('dist',{recursive:true,force:true});
cpSync('static','dist',{recursive:true});
await build({entryPoints:['src/app.js'], outfile:'dist/app.js', bundle:true,
  minify:true, target:'es2022', define});
cpSync('../public/icons/icon-512.png','dist/icon-512.png');
cpSync('../public/icons/icon-192.png','dist/icon-1024.png');
if(staging && vapid) await build({entryPoints:['src/worker.js'],outfile:'dist/push-worker.js',bundle:true,minify:true,define});
