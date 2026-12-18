import {build} from 'esbuild';
import {cpSync,rmSync} from 'node:fs';
const local = process.argv.includes('--local');
rmSync('dist',{recursive:true,force:true});
cpSync('static','dist',{recursive:true});
await build({entryPoints:['src/app.js'], outfile:'dist/app.js', bundle:true,
  minify:true, target:'es2022', define:{LOCAL:JSON.stringify(local)}});
cpSync('../public/icons/icon-512.png','dist/icon-512.png');
cpSync('../public/icons/icon-192.png','dist/icon-1024.png');
