const fs=require('node:fs');
const {buildSync}=require('esbuild');
process.chdir(__dirname);
const banner='/* Adaptation du pied MakeHuman hm08 sous CC0. Fémur schématique original du jeu. \n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n*/\n';
const result=buildSync({entryPoints:['chapitres/view.js'],bundle:true,format:'iife',minify:true,write:false,loader:{'.css':'text'},target:'es2021'});
fs.writeFileSync('../diffusion/coupes-3d.js',banner+result.outputFiles[0].text);
