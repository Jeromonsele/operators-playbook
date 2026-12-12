import {build} from 'esbuild';
await build({entryPoints:['app/guide.worker.ts'],outfile:'public/guide-worker.js',bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,legalComments:'eof'});
