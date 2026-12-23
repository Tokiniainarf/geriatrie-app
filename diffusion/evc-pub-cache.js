---
layout: null
permalink: /sw.js
---
/* Cache de l’édition publique. L’ancienne bibliothèque reste sur l’appareil qui l’a téléchargée. */
'use strict';
const version="aad41b1ec47f953b";
const manifest={
  "brainfeed.js": "4b468525f3391c3db2b8e6b54af1daf426a1e559dbc696058158bf304fae9e51",
  "clinical-assistant.js": "bd49687225e2f83d223b8b129b74d589256b28648476ea9f954dfe9a2514fbe4",
  "clinical-entretien.css": "de128f910cacb599ebd6eb3d363fd13389e550aa9caed5a6ee6f135a9bbc2fb7",
  "clinical-entretien.js": "0c4dd1a7ca056b65511905c8bc4492eb53d680a30b8e6c0c351cbaf8f61bbe88",
  "clinical-pathways.js": "7a7254c4575510c5290fa28c05dc67e07b6f822a8f476fbd2e300807287c3086",
  "diffusion/evc-med-alginate.jpg": "527e95dc5144e307d016f0eb25b27df48779b99cc3ccd24613bc0c95f3c7598b",
  "diffusion/evc-med-atrophie.png": "020bd33ac8cdbd05c2f40f1c9151a29235d1eb13335f8a75e82f06270889c39b",
  "diffusion/evc-med-bassin.png": "14176d2c1b3e3463ca391042bf7c2e28764fb4476f449fa8a270fb13f5fe66e1",
  "diffusion/evc-med-bifasciculaire.png": "effbf5fcad7adafe5bf72efc1de22e1287aca696b36c0db2027930ba36355fb0",
  "diffusion/evc-med-bloc-complet.jpg": "7a9b212c12df4d7bd61efed36336a789766e0b085007acbed3bcd504f7f05978",
  "diffusion/evc-med-calcifications.jpg": "963f91a156405b415afbd492f3a72a16fd0f5e7c33aed695443a00082b27a20a",
  "diffusion/evc-med-ciment-lombaire.jpg": "e507a5a690e54b0fee6c32619150492db01ed89f943667df0e3e4ea38e208697",
  "diffusion/evc-med-ciment.png": "e8a4eda2e78a0257e3275b2d279935512710ee8b228879bb428cc9e5c1c663bb",
  "diffusion/evc-med-col-fleches.jpg": "cc185517d9ae75f2cb9ea2f4f476b16d2109ff32393c4be41191434fd9022ae8",
  "diffusion/evc-med-col-irm.jpg": "e2c43ef4dee81a8cfce37c319ec429a5dd4ffb30cc958c5c5e4a2b342f744213",
  "diffusion/evc-med-col.jpg": "744e941c6980759d1d0d817107c77fe8653740fb96d77848a9f3900c6d4f7df9",
  "diffusion/evc-med-coussin-air.jpg": "dd3ab9c49f402cfce94092cba09e1482d010ef2d7f5f48d863d9a42c441c602e",
  "diffusion/evc-med-coxarthrose.jpg": "fe02505260508c2371c8faa6570b2432aeccbcea5d2087bb9cb1a710e1adfeaa",
  "diffusion/evc-med-cristaux.jpg": "530fe27ce22fd270bbc5a2179c8c7d44faf86938ee3b41d04d3ea09c398f1177",
  "diffusion/evc-med-doppler-mitral.jpg": "bbd0806f963036996b5b84d4c4c93b5bb3b61aa451e8b79d599067b154600297",
  "diffusion/evc-med-drusen.jpg": "462c60762bf71c8786f8af69bac21f59dc1cdabdff3c6b386e20a57a00614dc0",
  "diffusion/evc-med-fecalome.png": "568175fb03695fb5a8670fd2764714bd3b13f947c0ffe30fde75ed460b2b794d",
  "diffusion/evc-med-femur-distal.jpg": "683046c5af2ccbab7ab8ac83fc6ecc014de7de32836cacdfc6c6c63c6dd31868",
  "diffusion/evc-med-fibres-gel.jpg": "bb98f4025a2d66e8383be7d17fa11276732ecc80d9610f1ba4d6a5282820c674",
  "diffusion/evc-med-fibres-seches.jpg": "e41719ce6056e49d5c70596f5af174d6c48a93a7d309a18c07f4e7f2abad1ca5",
  "diffusion/evc-med-fracture-adjacente.jpg": "d23a7a34e80a537574f8fe6e480745eab05836b441e53b0f8fa0a26777107cfa",
  "diffusion/evc-med-fracture-lombaire.jpg": "57dce0d3e1c79a698429b9fa84514fbdd28cda340a47fe2ba7be5877059f8525",
  "diffusion/evc-med-frontotemporal.webp": "0d6ee12aa2ba23f11494117558ddf9bbafd80361671f6f1615f97e7cc5ef3651",
  "diffusion/evc-med-gonarthrose.jpg": "0c0cfe33ba5f6a599caf620697aff61f1b268919128ea197701fba01eaf10052",
  "diffusion/evc-med-heberden.jpg": "bfdcef4f4063a9ff3912d4cf18c427df83a77ba7da21306d0445ea0f44fc390c",
  "diffusion/evc-med-hematome.png": "9c14cc6a6931aa793ac319f7e8856e5f53e6399108f1970a110197f44ded41d3",
  "diffusion/evc-med-hpn-angle.jpg": "67d6e2c7a475232daa572dc404a326cfe827673136c82f06f16cb7cd00ec4396",
  "diffusion/evc-med-hpn-flair.jpg": "0f3f6c1626de135cbd3bd404a7f064a6cbca902a23915d516a1e449cd7d5fd3a",
  "diffusion/evc-med-humerus.png": "37294db48b1f4481e870b9fbea602aef86cf21305b2a1584e9d0f958f43ba541",
  "diffusion/evc-med-hydrogel.jpg": "03a1ffd332cb4e99383f447cff235e9d73c1fd33bc2ae4db8dc6b39cf03e02b5",
  "diffusion/evc-med-kerley.jpg": "44887e76df71ffb06fb7c28350775775ff154ab0e35e763fe4df838faa1cbaa7",
  "diffusion/evc-med-lit-air.jpg": "53eb77cdf12090f3d5cb5662837fa2360c7d3ca9c60371b50aa158c0d5f49f7e",
  "diffusion/evc-med-microhemorragies.jpg": "3f210480e47d22f38f209c50afac4ef7953a03bde6bdaa6bad483757a2ba1a3b",
  "diffusion/evc-med-mousse-talon.jpg": "231a436766f9f43cdbca2bab07a2738b6a75088f97125a30ba91f610ecf7c793",
  "diffusion/evc-med-mousse.jpg": "f79b98ebb5c3ab3746a97388577e1448f142b8c98ac949864fc1ee9e5e6625ce",
  "diffusion/evc-med-odontoide.jpg": "280a6d41fc83f2826b5b29e2a46210ced0a4b86c93be31f490f1632bd5b8dc59",
  "diffusion/evc-med-patella.jpg": "6e2e23e506912eb8e47e25cef1ba5e86afc0cc3ca195d2feb7034fdc54bb1327",
  "diffusion/evc-med-plaie-pied.jpg": "16960cdbf5bfb73312d23bcec6096724265c4513a70b549f6371b579af3ea336",
  "diffusion/evc-med-pouce.jpg": "a71f52c8c54ffc56afe7e8971e08fc03542227888120d6cbfd61cad8959e894e",
  "diffusion/evc-med-prion.jpg": "c78f3be61a4b045a64c826c93a28609a1522de472bdde1e26e1a54c840bfcd5e",
  "diffusion/evc-med-prothese.jpg": "7c9d906be1ea4e0f4549ba7af71b95d68911f2baf64cd850b196af5fb3ba681e",
  "diffusion/evc-med-pseudo-obstruction.jpg": "fc4f2d18252288981cf49d1866dcc43d6c4d904eabfbe9099152af642e8e298a",
  "diffusion/evc-med-psoas-controle.jpg": "787ebcdd7ced0e07acdd007a5a7af754970126636338263cb89425eb6dbcbed5",
  "diffusion/evc-med-psoas-entree.jpg": "e4a46c8c48de1ab0a71c8bb359096c7ba6cec00d0ee054985978c7bd6f8d08ed",
  "diffusion/evc-med-psoas-suivi.jpg": "3801b18d1ddce07a119d57ab9ca2753442f39ca38fd4c51fac73353e51dd5fd7",
  "diffusion/evc-med-silicone.jpg": "a42a4895bda9bcdd9393b068b3f739ff0175b94c60fd0c55f2d3cef6b9a98471",
  "diffusion/evc-med-sous-dural.jpg": "8c33f808302dcefdb176b139988c3d46ba070475246210ebc63b495571d7a11e",
  "diffusion/evc-med-substance-blanche.jpg": "cc2cc1ab41233713413fa4648ef920787deae259661050b55f11d62aa4864c76",
  "diffusion/evc-med-superabsorbant.jpg": "bf31652fd5548bfbdb3fc8066cd32f20c0412ef3f49df913cdb6be179d4ccd1f",
  "diffusion/evc-med-tep-ad.jpg": "a4cb419e1c13ad80b1a56e6f2dd0854ee543b188625095c79869ef73aa2eb7de",
  "diffusion/evc-med-tep-temoin.jpg": "fe7efc8673aa6f28ab9f7b50d4e3f7129db047beb3059f53c84f4979f7abbe03",
  "diffusion/evc-med-thorax.jpg": "a1270e5a5744795ccb7123262e522f02c6873e4cc2327a13f883ee0e7d06c1cd",
  "diffusion/evc-med-trochanter.jpg": "e7018ea18d7f0dd673aa860efb0766052c2707dcde5a553c721b9723a3e269d6",
  "diffusion/evc-med-vertebre.png": "6bf66926246446c68c474a548cfe40fd2a60b496a9c789e2e2a59bb5ed98e7ea",
  "diffusion/evc-med-volume-reduit.jpg": "73b459471114bda3ce993239c5fe04cfc910a52a39b34d4ce45f4ba6daf53e71",
  "diffusion/evc-med-volume-temoin.jpg": "ccd16755fb063bcb3cc54a1b64df7e9bbdf400df33874c7b686578ff0e07139d",
  "diffusion/evc-pub-annales.js": "62a0f58d2fa0409883405223dbb5cd19693ae7fb00272e95a55e9aeaa1e960ba",
  "diffusion/evc-pub-app.webmanifest": "c501d3c568b02ba0362742ae7e0f78bcb7a82804995374157b2d78dde5d49b66",
  "diffusion/evc-pub-application.js": "c4cfa057b3c794434ac01e62fb77fc3ee8b3f324bcc1dacea8f6723f695318d4",
  "diffusion/evc-pub-base.js": "5d66a7e58ae1d8ed698daf3b6e41c15451736f1193e74d17042b818acd917818",
  "diffusion/evc-pub-cartes.js": "da3c82476a71c9eba26df68148acef3aea9ee82ae76911f8e7818831e57e97d5",
  "diffusion/evc-pub-cognition.js": "f831f3eceaa1fa60fedc6424dc10d1e42f89ab99928da2cd2de0ebb1d8d210fa",
  "diffusion/evc-pub-cours.js": "f13d3aaf1376ed1a7d6945ff6560e7f812ac2c18aa46730c54d363d66645a7b1",
  "diffusion/evc-pub-ecg.png": "c88d4d12d1cb417a6d759d004cc229bc8af89e285f202cbd66a2fb38bf5e799a",
  "diffusion/evc-pub-edition.js": "de63ab242471b0e79a1c835a43d0287511ad62dbc7ee7528e272dd8d1bbf9434",
  "diffusion/evc-pub-export.js": "2ae62c10a058482c0f9f166b0f829b83733c633456caac7193305f59fc4657e8",
  "diffusion/evc-pub-fonctions.js": "2418326a6e0608adca6f65d3498eb4771fbca53276fc180e5ce6dac8622dcf19",
  "diffusion/evc-pub-icone.svg": "62d3757e8f616c8747c3046852c57ccd9ff23f073d1e15d7d034a0d4b51fbb8d",
  "diffusion/evc-pub-images.js": "3551884f2dae3e249a7f85e8b2fc211955e9cabc344fe69c803ba500cec56534",
  "diffusion/evc-pub-lecture.css": "157f3f3697901a215e9be2b9da8062159b5a4501af1e4df576ab8d124fdca74f",
  "diffusion/evc-pub-liaison.js": "b999a86270436fbd991eeb0be54a1af7211f6435784aa8c5148d7573c5b3d09a",
  "diffusion/evc-pub-manuel.js": "50e4ac948c3b53926cf32aabe341622da386f6d87bafb66aec3389cb617567fe",
  "diffusion/evc-pub-mouvement.js": "97f99339b352dfb8c40897ae054ff301afbba8fe4e7b1934014d3ebc0d421cf5",
  "diffusion/evc-pub-outils.js": "6377cc1e86232ca1decb15ef72643f239d49c95e8f02429435e51c6982e6da55",
  "diffusion/evc-pub-pharmacie.js": "b7981bde3c995cd437ad842ce63b712a9091e708eef527f131920f7aaab22b50",
  "diffusion/evc-pub-planches.js": "d682547576b506cc980437331dfc42ebe518abaf81877296feb83b81b1a35352",
  "diffusion/evc-pub-pptxgen.js": "ed06ddba7c1827b41f272e62a9430390a6c2e3e0559c2cfbd7625c3916e15f89",
  "diffusion/evc-pub-references.js": "3dca2f30e229f6fa4af45c6a9453ab837d3febbe7a60154247db065e12ffcccb",
  "diffusion/evc-pub-reperes.js": "03af4640a8f3ad5eddcaafa7707da7eb6ee221a74f9188e61536be9ccf90bef8",
  "diffusion/evc-pub-scores.js": "5cf6b4d22f1931bfa40e2ee6809a06753fcdbb7541c41fbe2e2d53d06a2651fe",
  "diffusion/evc-pub-soins.js": "5e0d76d14be58d71297e3207d6518c3d95c55e0575dd388798bcb461afbbe987",
  "diffusion/evc-pub-studio.css": "75fffbcdd90f0b93fd4afe06cee5cc257e7edfc4a992d93f101ce657f179fab9",
  "diffusion/evc-pub-supports.css": "3d342e3ee6f75d179e89d7a685ae83c19fcb36e8f72ca469eaa45937f6cfa554",
  "diffusion/evc-pub-supports.js": "848d0398fdef8eb7a736e9ca8a13545b951ba19969cd989cf2c63c77bc112cfc",
  "diffusion/evc-pub-talon-0.webp": "9fc971b27b94c65e7648f531453342d9240e4286f440ebe60fddb18bc21089d2",
  "diffusion/evc-pub-talon-1.webp": "560faa99dc2473a7e788c05dc802ea7e5cfdb4119315a1e3a93599f0f49b5968",
  "essentiels-a.js": "71d36916d276915e394774f1e54e8e916f2a04d6b3dd73786683592cea8d8d47",
  "essentiels-b.js": "1e43fbc4a8ef5ba41d96554166b8b5495c0cd8a5aa4323b9db86966c72874b1b",
  "essentiels-c.js": "d2468c89a2e2fba5c78602e725b5c5e56de079cb167f90968efd619d61d87eec",
  "essentiels.css": "ac4915ce47c9b68d93ae215e0078a4947064e4af3c4ae4ed0e256503de91756b",
  "evc-annales.css": "8f0b4e3d9f327efe455fee308e9352cea17ee3601183a1cda72616acdb91276c",
  "evc-annales.js": "a7399da8d294d4f2dfb245cb9504f231ec62e1a253daae542f5d6a6bd0371ae2",
  "evc-series.js": "82d9d4cababc6205dd1c3a3ce0130b0820573af7911cd90729e9c6700c955545",
  "fiches.js": "22e7dec3e6790c7572254a69086555b21e5fe4b4234862b1a670eb41e8eb6494",
  "manuel-evc.css": "ef2504bce78e3dc9543d785a22326ffa13a7c14e4b7a8210e810a4bc6b2b0192",
  "mobile.css": "f1bc2219637ec6981c93cf163c4fab56b5fec4cbd0c33ac5b316caa2257f6272",
  "neurogarde/game.js": "d3f17c0c9a837babf81461fbe916fd75e87ec31de3a0800caaa78e500c623633",
  "neurogarde/nunito-LICENSE.txt": "6632e6c45fcc18cc03909a0a53d84e9775185e06203ff80d6367cf93959b91a8",
  "neurogarde/nunito.woff2": "29e3890496844a9ea81975c52771c587c872b4eb317026422d1995b88d21b57d",
  "neurogarde/outfit-LICENSE.txt": "0e5fcef5d93bfcae273c11c00f0bb453d3b5491860e1ac8b658767b7577c938f",
  "neurogarde/outfit.woff2": "6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887",
  "neurogarde/scene.jpg": "dac77cfb70c239c57a03e24628b6152c3c095805233221623d444967002bce2a",
  "neurogarde/src/pansements.js": "4c71aab23cec46d4aae7284e9630d3f2a725ee6ad14501ec36d31cf5b941406b",
  "neurogarde/src/parcours.js": "2ac15732691c70a5c23b50f05f9b020c210d03b18bb0ec23076303b69d0d163c",
  "neurogarde/style.css": "f79a5a72b1691c677a72030f02b5361cf227d23e74a5a8745732cf8a86b3f6f9",
  "neurogarde/three-LICENSE.txt": "4c40a1ef62450b857c3b2aaf294936304cd552d965fbcd9d32d4c5bcf4ba4454",
  "notebook-interactive.js": "dd4c3cd94ca1f971a788f45f34cacfdf609d581560cef05660effb0a6b7e0180",
  "podcasts-app.js": "cc00dbc7b1fae948bb59743c5b6115140ffbf71e8bbf93a6381f9cf038d1360f",
  "podcasts.css": "25d32b4d408f612489074dfcc453b8a43f363d5ac24945bf9d1e63b3e30efade",
  "presentations.css": "fa13f2030b72c48ef74a28040a2bbf95fb4d99ae1121081345d1dc36cd556bdd",
  "protocoles-evc.css": "b28ed2efe4d56d8ff1ecc9a6fed9d750846581b7c4b3910719d0e9e0a1bda3ce",
  "protocoles-has-officiels.js": "4eb825ef090b7710cfe5d1693b11b03916a18e91ffd8778fdd45c5f6b54ad229",
  "pulse.css": "bc2a7fba841216c214aba69fca52532bd5683b698210ccec958fcee30c3df88b",
  "revision.css": "41672341b1fe6b8bec4b536a0f6be390bee376ab12c8559e3ae75e5bb292db82",
  "style.css": "484fd66b54b408d5cdfde16a6b5a573124960a604c3dc6217dcb269ef91085b8",
  "workspace.css": "db5203b118c0a7ddc539e5496090fbf16d26769b879c28c0984e101a224cb21a",
  "workspace.js": "cdcd953577fcab8a7a927eab0c5a0abfbafc4e21d2aa1ebe60fc87f54a220969",
  "index.html": "7f8890b5df5a8070cf71d404f2bbba44ab23b6c1f34c39d792cb5e59b92d0102",
  "neurogarde/index.html": "8c612f7df0878e71ef77a7b480d29a9d2cbbb589bab74418ee9939a783dd4c9f",
  "actualiser.html": "86986f85ba9c7c3d05c0d252f3975acddedd2abb1b9f511cac24330fdbd7e214"
};
const scope=self.registration.scope;
const prefix='geriatrie-public-'+new URL(scope).pathname+'-';
const cacheName=prefix+version;
const address=f=>new URL(f,scope).href;
const canonical=p=>p.replace(/^(neurogarde\/)?(index)?$/,'$1index.html');
const unavailable=()=>new Response('Ressource indisponible sur cet appareil.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
async function fetchVerified(f){
  const u=new URL(f,scope);
  u.searchParams.set('edition',manifest[f].slice(0,12));
  const response=await fetch(u,{cache:'reload',redirect:'error',credentials:'omit'});
  if(!response.ok)throw Error('Absent · '+f);
  const bytes=await response.arrayBuffer();
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==manifest[f])throw Error('Mise à jour incomplète · '+f);
  const headers=new Headers(response.headers);
  for(const name of ['Content-Encoding','Content-Length','Transfer-Encoding'])headers.delete(name);
  return new Response(bytes,{headers});
}
async function install(){
  const target=await caches.open(cacheName);
  const files=Object.keys(manifest);
  await Promise.all(Array.from({length:6},async()=>{
    while(files.length){
      const f=files.pop();
      await target.put(address(f),await fetchVerified(f));
    }
  }));
  await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  }
})()));
let personal;
async function existingEdition(){
  if(personal)return personal;
  const old=(await caches.keys()).filter(k=>/^geriatrie-v\d+$/.test(k)).sort((a,b)=>Number(b.split('-v')[1])-Number(a.split('-v')[1]));
  for(const key of old){
    const c=await caches.open(key);
    if(await c.match(address('index.html'))&&await c.match(address('data-bundle.js'))){personal=c;return c}
  }
}
self.addEventListener('message',e=>{
  if(e.data?.type==='SKIP_WAITING')return e.waitUntil(self.skipWaiting());
  if(e.data?.type==='edition')e.waitUntil(existingEdition().then(c=>e.ports[0]?.postMessage({version,personal:!!c})));
});
async function localEdition(file){
  // Read only. No fallback to a network, no copy into the public cache.
  if(!file||file==='index')file='index.html';
  if(file==='sw.js'||file==='clear-cache.html'||file.includes('..'))return unavailable();
  const c=await existingEdition();
  const response=await c?.match(address(file));
  if(!response?.ok)return unavailable();
  const headers=new Headers(response.headers);
  headers.set('Cache-Control','no-store');
  for(const h of ['content-length','content-encoding','transfer-encoding'])headers.delete(h);
  if(file==='index.html'){
    const html=(await response.text()).replace('</head>','<link rel="stylesheet" href="../diffusion/evc-pub-lecture.css"><script defer src="../diffusion/evc-pub-edition.js"></script></head>');
    headers.set('Content-Security-Policy',"default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'none'");
    return new Response(html,{headers});
  }
  return new Response(response.body,{headers});
}
async function publicAsset(file){
  const c=await caches.open(cacheName),key=address(file);
  const cached=await c.match(key);
  if(cached)return cached;
  const fresh=await fetchVerified(file);
  await c.put(key,fresh.clone());
  return fresh;
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(scope))return;
  const url=new URL(event.request.url);
  const file=canonical(url.pathname.slice(new URL(scope).pathname.length));
  if(file.startsWith('edition-locale/')){
    event.respondWith(localEdition(file.slice('edition-locale/'.length)));
  }else if(Object.hasOwn(manifest,file)){
    // An online update must reach the current network copy.
    if(file==='actualiser.html')event.respondWith(fetch(event.request,{cache:'no-store'}).catch(()=>publicAsset(file)));
    else event.respondWith(publicAsset(file));
  }
});
