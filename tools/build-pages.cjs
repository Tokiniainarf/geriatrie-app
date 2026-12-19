/* Offline copy of the exact Jekyll outputs for CI and local browser checks.
   Uses only the reviewed, committed target. No private source inputs or web requests. */
const fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),assert=require('node:assert/strict');
const {staticFiles,routes}=require('./prepare-pages.cjs');
const dest=path.resolve('dist-public');
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const rendered={};
for(const file of staticFiles)rendered[file]=fs.readFileSync(file);
for(const [key,file] of Object.entries(routes)){
 const body=fs.readFileSync('diffusion/evc-pub-'+key+path.extname(file),'utf8');
 const head='---\nlayout: null\npermalink: /'+file+'\n---\n';
 assert(body.startsWith(head),'Unexpected front matter · '+file);
 rendered[file]=Buffer.from(body.slice(head.length));
}
const manifest=JSON.parse(rendered['sw.js'].toString().match(/const manifest=(\{[^;]*\});/)[1]);
assert.deepEqual(Object.keys(manifest).sort(),Object.keys(rendered).filter(f=>f!=='sw.js').sort());
for(const [file,expected] of Object.entries(manifest))assert.equal(digest(rendered[file]),expected,'Stale public file · '+file);
assert(!Object.keys(rendered).some(f=>/^(?:app\.js|images\/|audio\/|assets\/|data(?:-bundle)?\.js|annales-texte\.js)/.test(f)));
assert(fs.readFileSync('_config.yml','utf8').includes('exclude: ["*","**/*"'));
fs.mkdirSync(dest,{recursive:true});
for(const f of fs.readdirSync(dest,{recursive:true})) {
 const stat=fs.lstatSync(path.join(dest,f));
 if(stat.isSymbolicLink()||(!stat.isDirectory()&&!Object.hasOwn(rendered,f)))throw Error('Use an empty dist-public directory · '+f);
}
for(const [file,bytes] of Object.entries(rendered)){
 const target=path.resolve(dest,file);
 assert(target.startsWith(dest+path.sep));
 fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);
}
console.log('Public build · '+Object.keys(rendered).length+' files checked.');
