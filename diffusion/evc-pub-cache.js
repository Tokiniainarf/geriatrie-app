---
layout: null
permalink: /sw.js
---
/* Cache de l’édition publique. L’ancienne bibliothèque reste sur l’appareil qui l’a téléchargée. */
'use strict';
const version="6268f5a93b251c4b";
const manifest={
  "brainfeed.js": "504385e1b6898e6cab44a5f99b30e7fa2ced2859153d7d058a753b417765491c",
  "clinical-assistant.js": "bd49687225e2f83d223b8b129b74d589256b28648476ea9f954dfe9a2514fbe4",
  "clinical-entretien.css": "de128f910cacb599ebd6eb3d363fd13389e550aa9caed5a6ee6f135a9bbc2fb7",
  "clinical-entretien.js": "0c4dd1a7ca056b65511905c8bc4492eb53d680a30b8e6c0c351cbaf8f61bbe88",
  "clinical-pathways.js": "7a7254c4575510c5290fa28c05dc67e07b6f822a8f476fbd2e300807287c3086",
  "diffusion/coupes-3d.js": "3755383da7f3d76056c38d434826fe6f36b1272dc40e76165d59d6fb031291fb",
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
  "diffusion/evc-pub-annales.js": "2384f9ef0373f5f117afc31ec19774b04849538dfdb93d20f6773d3a4477a03e",
  "diffusion/evc-pub-app.webmanifest": "c501d3c568b02ba0362742ae7e0f78bcb7a82804995374157b2d78dde5d49b66",
  "diffusion/evc-pub-application.js": "6518ff420fdc4a1525bc6db0bdd5488c0fc9a4b640245f88718bcacdebe740d1",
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
  "diffusion/evc-pub-lecture.css": "44ecea4167fa0584a8bf58d17a0d9917798697c3e7ac0169af2616b05717ca23",
  "diffusion/evc-pub-liaison.js": "533a883cd3b81edd790ca2d969264840d8d2cee840c660fdb42387eeee38d074",
  "diffusion/evc-pub-manuel.js": "50e4ac948c3b53926cf32aabe341622da386f6d87bafb66aec3389cb617567fe",
  "diffusion/evc-pub-mouvement.js": "97f99339b352dfb8c40897ae054ff301afbba8fe4e7b1934014d3ebc0d421cf5",
  "diffusion/evc-pub-outils.js": "6377cc1e86232ca1decb15ef72643f239d49c95e8f02429435e51c6982e6da55",
  "diffusion/evc-pub-pharmacie.js": "99628f2a723acd165222646dd36c062454666638b190cfa3930bf682f3a24ac4",
  "diffusion/evc-pub-planches.js": "d682547576b506cc980437331dfc42ebe518abaf81877296feb83b81b1a35352",
  "diffusion/evc-pub-pptxgen.js": "ed06ddba7c1827b41f272e62a9430390a6c2e3e0559c2cfbd7625c3916e15f89",
  "diffusion/evc-pub-references.js": "3dca2f30e229f6fa4af45c6a9453ab837d3febbe7a60154247db065e12ffcccb",
  "diffusion/evc-pub-reperes.js": "03af4640a8f3ad5eddcaafa7707da7eb6ee221a74f9188e61536be9ccf90bef8",
  "diffusion/evc-pub-scores.js": "e3efa17ea90897f08383ccd62ac979fdb1a66f72fdcede744fcd6dd492786519",
  "diffusion/evc-pub-soins.js": "5e0d76d14be58d71297e3207d6518c3d95c55e0575dd388798bcb461afbbe987",
  "diffusion/evc-pub-studio.css": "879586e478955244e4c543767bbdbd3f2380018b50a9e035175063a936b9418e",
  "diffusion/evc-pub-supports.css": "3d342e3ee6f75d179e89d7a685ae83c19fcb36e8f72ca469eaa45937f6cfa554",
  "diffusion/evc-pub-supports.js": "848d0398fdef8eb7a736e9ca8a13545b951ba19969cd989cf2c63c77bc112cfc",
  "diffusion/evc-pub-talon-0.webp": "9fc971b27b94c65e7648f531453342d9240e4286f440ebe60fddb18bc21089d2",
  "diffusion/evc-pub-talon-1.webp": "560faa99dc2473a7e788c05dc802ea7e5cfdb4119315a1e3a93599f0f49b5968",
  "essentiels-a.js": "71d36916d276915e394774f1e54e8e916f2a04d6b3dd73786683592cea8d8d47",
  "essentiels-b.js": "1e43fbc4a8ef5ba41d96554166b8b5495c0cd8a5aa4323b9db86966c72874b1b",
  "essentiels-c.js": "d2468c89a2e2fba5c78602e725b5c5e56de079cb167f90968efd619d61d87eec",
  "essentiels.css": "ac4915ce47c9b68d93ae215e0078a4947064e4af3c4ae4ed0e256503de91756b",
  "evc-annales.css": "6df5add3af454916c85d14c89616a425b8c7b1b41a867f00ce66527e41f3ebd8",
  "evc-annales.js": "063dc905856f02c65bd8d4de3a70b07b414bd63516a837312212125a1af425d9",
  "evc-reperes.js": "3142be79bd2c246f8a59aa38b709fc7cfd176f8e854e26bf26eb2967d64a314d",
  "evc-series.js": "82d9d4cababc6205dd1c3a3ce0130b0820573af7911cd90729e9c6700c955545",
  "fiches.js": "e661fa20ceb79d5702003e1047b01ceef7647dbdf13b0a88fe7f7c8560bc563d",
  "manuel-evc.css": "ef2504bce78e3dc9543d785a22326ffa13a7c14e4b7a8210e810a4bc6b2b0192",
  "mobile.css": "f1bc2219637ec6981c93cf163c4fab56b5fec4cbd0c33ac5b316caa2257f6272",
  "neurogarde/credits-3d.txt": "a2645075dbd566429ead3f20df36b917785caf81c1e496cf915a82027658b23e",
  "neurogarde/game.js": "45992721fc953cbc50bb28b6c26e21a931825c7f4619efae283c78bc8245edcc",
  "neurogarde/marcel.bin": "29f91d9d5132f6f0f122bed3c8385b975499c3a6437792c2aec48f00ab2e43a2",
  "neurogarde/nunito-LICENSE.txt": "6632e6c45fcc18cc03909a0a53d84e9775185e06203ff80d6367cf93959b91a8",
  "neurogarde/nunito.woff2": "29e3890496844a9ea81975c52771c587c872b4eb317026422d1995b88d21b57d",
  "neurogarde/outfit-LICENSE.txt": "0e5fcef5d93bfcae273c11c00f0bb453d3b5491860e1ac8b658767b7577c938f",
  "neurogarde/outfit.woff2": "6c18d579fd87c3776be068b762cbc83fde3acb543d49eabd3ade842eb987e887",
  "neurogarde/patiente.glb": "734bf9e24248c8c97c2be373c5d098c3bdd6c6212364a83b4ab9400d4ae90089",
  "neurogarde/scene.jpg": "dac77cfb70c239c57a03e24628b6152c3c095805233221623d444967002bce2a",
  "neurogarde/son/beep.mp3": "20b0997657f29f88b2a6c500259476f012ca888f9599b4be60831a11010e86aa",
  "neurogarde/son/click.mp3": "a7a220e9d6fd517104c1de270f961a6051e59089db09515c0436106e87d375ff",
  "neurogarde/son/drawer.mp3": "90a23112a437c07833c7317c4fdb01d6c20d4ad14896c0a461a5167dceeaa59d",
  "neurogarde/son/fabric.mp3": "fe15634b7cbc755ccd22d1e7dc088260356c5bd73fab8f1b9e86851f2a100a39",
  "neurogarde/son/packet.mp3": "08b51732fbb1ea7cef2a81599402ed9cfb007bbcd9dce4193f09d27713a0d84c",
  "neurogarde/son/place.mp3": "95dac9d0d466d93426fba3b6df93d67e30e821340312ad5f92b43fa13414223e",
  "neurogarde/son/r001.mp3": "17055c5e246719bb44147c33addfb7eda58438e654d8258b52bde0135cecb794",
  "neurogarde/son/r002.mp3": "53627799de58009c6a5beaae04ddbed45f7648b80163d6442343a16e113d4f45",
  "neurogarde/son/r003.mp3": "37ba9219e909d0a66bb0ce06479f26b96fddcbd904c16476c8a3ce7633614ad3",
  "neurogarde/son/r004.mp3": "90ebbbd0bdbbf20e89618d5f9b6dd3c7873030eaeea04e38a1afe31bb0bc7e00",
  "neurogarde/son/r005.mp3": "2e33564b237760350936a97ef66d1e2e447da82185e459d2c47946476fa994e0",
  "neurogarde/son/r006.mp3": "afe20dcf38dd2616be6b9089a494473fbde503debf9e9dc6d67ba815d78d46f9",
  "neurogarde/son/r007.mp3": "a7c3570606bb956cff6ebe917314f0c0bc1154804d27888ce20793e92fda6698",
  "neurogarde/son/r008.mp3": "1752e425f3a6aa83d93109938ab8f92c16eb4f225b87d407d8df7400e7400c9e",
  "neurogarde/son/r009.mp3": "d8c9169df4a8fdeb92d460506d6636570efc82cc3c45bd394f7de259b128c6ca",
  "neurogarde/son/r010.mp3": "e1bf7943c9bdcd47581890ac9aa6c5bb2d97af1e26fe1bafcbaedbeb4d8eede9",
  "neurogarde/son/r011.mp3": "0c5b305459f1ba5892d703eb8f6a3523cfa3a8eae08cd120c434dc0e3e07b1cf",
  "neurogarde/son/r012.mp3": "616d01d323efaa991621df795041b5a9e453052f623c9ec54292604dc8f6c6e0",
  "neurogarde/son/r013.mp3": "591b84f02056c03461989db62a4fe68666c7de464fc35efebdb4911fa2ea32fb",
  "neurogarde/son/r014.mp3": "c09a3bdce11e249c7f8be54e07fef641a5ad43ffb9489d633300dafd14222bea",
  "neurogarde/son/r015.mp3": "f2d152e203bd2d76be5d81991ab38934ba26f9ff6524307be6d3586ec29e3f87",
  "neurogarde/son/r016.mp3": "85c499ec74bfecb016a713d88881522e3b66f5cb3774d53a3757b3b51282bf88",
  "neurogarde/son/r017.mp3": "94c9cb83fe17cf9c5ab2acd81800952351cf6e4a84389d28b1a6b47c18aee0a9",
  "neurogarde/son/r018.mp3": "97baa9daa11e616b46ef57429973f6be70e1afa5716390af946e16c1facb3ad7",
  "neurogarde/son/r019.mp3": "8f33f177df7588b6cab692aa5e6fc5f3373dccfa6c3f8785326940e7eab38235",
  "neurogarde/son/r020.mp3": "8bf63986a9c039e402cf5c6770148df8a31201c359f4a6c3edbc773e50fbbc4f",
  "neurogarde/son/r021.mp3": "6e5270a153e6c6b7dbe96995326015d9966eb44bd491b3bd8d80708838f31e76",
  "neurogarde/son/r022.mp3": "cbf597032cd1d5e87ea6711342ef8ab27813d7f106fa740a450433c2fec793bc",
  "neurogarde/son/r023.mp3": "ba47da83649233966876ab988fa636d8a83b9facd71a2079e8f895223534528f",
  "neurogarde/son/r024.mp3": "fddaa52446560b1f636318f9d52f1108824eed90b78222f1d2f9f695ad2771a7",
  "neurogarde/son/r025.mp3": "13fcb3e262162a6783950aa2279c158ade68a92c40e4a403bfd5ffafd2f78b9c",
  "neurogarde/son/r026.mp3": "02532d73fae6b0286cd07af71ccf124812515d4720c5000b298094bb130da4dc",
  "neurogarde/son/r027.mp3": "29ba5c11b04c14ba2fba5df6e6928787037006c65679db533e8df375fdc632bf",
  "neurogarde/son/r028.mp3": "cf92f59fcaee0b99b8c3c1f0c7f8e91277cf62b0bb1f53795d98d809a0dd2e0c",
  "neurogarde/son/r029.mp3": "710f5789818cc75a0b460d223a2ebe8a30415288d9b6e57e246e3b12f785bd46",
  "neurogarde/son/r030.mp3": "21a7d6cb33a9746d4b58eaecc9e4daf58e063e79fc53a34e625473664266aadc",
  "neurogarde/son/r031.mp3": "e025464d0ef2b15a7ace15861ad6c6929779a7c88da72b05ce8511280e67adb6",
  "neurogarde/son/r032.mp3": "a7669109a9c4a4f4607e21a2a7f654d3fcab057913e719915e16decb27b6fc32",
  "neurogarde/son/r033.mp3": "8362be0fa445d3f539a03545947377e9bacd9423390bcd0a9db68ef3fb3b86ed",
  "neurogarde/son/r034.mp3": "141b1c9cd67d0b0f3722871aafdc12638bd1ac1ba2559a3d2088ea2052b77bd2",
  "neurogarde/son/r035.mp3": "790f94c905f2eda03344476a4ace907152ecb43dd36389bad223a2f5fc31b257",
  "neurogarde/son/r036.mp3": "f15038da2f9e3b5c8e574c00eceaffa2680a3ad14d0f706cd05adf40c3ee8b99",
  "neurogarde/son/r037.mp3": "33792f50ed69643e029433a9d85ee5f0db7e06a30ee89e2308aad5a2dbb1f20c",
  "neurogarde/son/r038.mp3": "2482429b48f91541c5a1af547c771201ac1e8a37aebdb35c0ec64edfecba6a71",
  "neurogarde/son/r039.mp3": "11199a1d09971132686249b03a9360bc1f6f9938639d1f4a0cd8be518f98def3",
  "neurogarde/son/r040.mp3": "0ad57446b2b0b41e8019c6c503a6d77bf32237c9a38410b97d4ccf4901ae8cb9",
  "neurogarde/son/r041.mp3": "69346597c61a4b25aab0ccb5f094d957f68d7cf294c01ff4d16ef7894773017a",
  "neurogarde/son/r042.mp3": "5288ac42c8d725c7dbd9e451fbd9ed06217efbbd7c7cbfd47a261dadae91713f",
  "neurogarde/son/r043.mp3": "fe8e87bd7324f7539e15f9911cdb14ba21d3f27ab31f624709cb23beccfa8828",
  "neurogarde/son/r044.mp3": "2287f6900e0a4d6ac631e556d85289438e076d20697f23f3e715967a14bf32e1",
  "neurogarde/son/r045.mp3": "959b6231cb8a5819a7495954b7a47d517134f4363b5e030a969b2e395be13157",
  "neurogarde/son/r046.mp3": "5411b35865d595f961bae89bc551a48ee08ea6a65a1741152b444db56db66fce",
  "neurogarde/son/r047.mp3": "4ac8d773b6a670fbb948dd2133de5b3834b51b0d09542bcd7d027d3050c867cc",
  "neurogarde/son/r048.mp3": "21f69ee57bb38dd7ee29ff81fa067ee6840ee6948339859896229e7cfee4f120",
  "neurogarde/son/r049.mp3": "10bcacc44c9383c66933730aba32deee2e14f23024638f929ac69fb5d60b40de",
  "neurogarde/son/r050.mp3": "e7863ebd6d38aac958ddef79f17d8b647050bee49e8f0ae15a9474c026824021",
  "neurogarde/son/r051.mp3": "49c23fcaa81c3aab5ec9410fcdc2dab594e23bfda772a492762d23d34067a632",
  "neurogarde/son/r052.mp3": "9399571081de9f0e174dafa600271136d9824290a2badda68ac2fdeafc1ba838",
  "neurogarde/son/r053.mp3": "64277b7dd441cef3464671816095504c65fede9e9af6f35d027a34dff9649b92",
  "neurogarde/son/r054.mp3": "eb5277587a54ef1809afacacfd06438cc1d90f32f3e0f81e5d00077e9ca95c6d",
  "neurogarde/son/r055.mp3": "da1d18de8538b58068fe61ec741004392e6672317587b97fe86be57839fee1c6",
  "neurogarde/son/r056.mp3": "759def66f8abf0de91859bfeecc8d55383fb4f14a37f1bca02ceb6560d045d57",
  "neurogarde/son/r057.mp3": "df572c0dc6e7cf6ea1e39733eccea40ca5fe387531cb13ebf7beb46c587d26e8",
  "neurogarde/son/r058.mp3": "fc6b61f522e454bb8a42cbf431b6f52ea43671264467b31dc932ed3316f59eff",
  "neurogarde/son/r059.mp3": "f83cd7b3c76102b911f729ff8841a6a08b9f24d9a6eca50241ce2b2e03c2d384",
  "neurogarde/son/r060.mp3": "02ad6a65c1668f94bebbb4f7a855410d6928144148e4f5b2f092fa72d06f3639",
  "neurogarde/son/r061.mp3": "9388dca30f1f654f6eec8d427e124606c4531bb986e17ffa5ea14199ea2c948d",
  "neurogarde/son/r062.mp3": "f9c01e79c2cd2b71a7f4edf056ca8ee59acb10f611a03a133123b78843c40d1c",
  "neurogarde/son/r063.mp3": "e697ea5f16075aac5539192004398467854f7a1369d6049e070a764b29055fe2",
  "neurogarde/son/r064.mp3": "4cf63adc579835ab3f947f492ee040572539f887b72e4b42e0d89be79f749514",
  "neurogarde/son/r065.mp3": "2f781bd317d50ead4422a75ac5302c8ec5cd554ab742ae7a75d7e1f730b72c8a",
  "neurogarde/son/r066.mp3": "65749caed877533ec75fcadc818381982cb198e31b1eebb524ce3d84da93aa22",
  "neurogarde/son/r067.mp3": "c88929ba0dca70731740d9868a1c759f582ef4e295589dd91670d4b0a307a105",
  "neurogarde/son/r068.mp3": "3c876aa399318c509d2988f77a3cbb06c35a66186b2e277f762ff5e1a59c6820",
  "neurogarde/son/r069.mp3": "6a53d38a75e8a2ee5b311ece1ba9260cdc93453ed646931390427eac61317f62",
  "neurogarde/son/r070.mp3": "c25e06632f6f582951d804352d447d5384b16364dab412dc926acc24e31e6661",
  "neurogarde/son/r071.mp3": "33f77e6a64cfd73ff1a6a72796d7d0da8f7b8be311b078207ff24bce332a77f1",
  "neurogarde/son/r072.mp3": "8e9ff493c3e6b96251b6c5e8de8be6a7da2e463eabf10b8ab8cec0619042eaff",
  "neurogarde/son/r073.mp3": "e725a97a9b01e77a1240902c09d8af7b05c6a481ce35eb9941802dd32db0703c",
  "neurogarde/son/r074.mp3": "a100c4e07345db83f2d27f252410bc541a0684c056c080df1f30c202c671affc",
  "neurogarde/son/r075.mp3": "f561214328e71094473cf3c0fcb30753e987ecbba5ffcd9a6f4eeb196a25f622",
  "neurogarde/son/r076.mp3": "d85c36c1139e5fde23e2d826d4b2e688832d9a245fdf0f9c421e711ac74e12e7",
  "neurogarde/son/r077.mp3": "c28e62bc5c931362fbbe0de24ce919c65ac606c34f022741997e5cb9a10c2e57",
  "neurogarde/son/r078.mp3": "d934c4f2bff9c7c77a9982165e6cca0b953977b1e442668123fb7c7adfbb45c0",
  "neurogarde/son/r079.mp3": "96ec4a51c114f2d8e13d049e369f5af121c9cefe2948b0f54d8d66aff8d3cb02",
  "neurogarde/son/r080.mp3": "05779ae8d2871dfb3ec6a9fd338aef912fed271cd9d5043310fbb20ce6d1de06",
  "neurogarde/son/r081.mp3": "9c7a2c18b1b232e58acaff008ff763cc25728d42509f170fc3406c8c51b6c7c8",
  "neurogarde/son/r082.mp3": "9300b55c8751f7984345262c879d90caebcb05849d5049072c1b29c7472dfa40",
  "neurogarde/son/r083.mp3": "596cb3bb08fef8f320dadb24a80326c184fe28c5ca235eaf7c7bf1797894f025",
  "neurogarde/son/r084.mp3": "1de4d7d8da1f89a877a6e3207420c38aef861736f40ebe28215b9403db54d3c9",
  "neurogarde/son/r085.mp3": "89c03f06ae06f70e2bec39dd83a6be9af4b338f30b19f4782e726ebff0badbfb",
  "neurogarde/son/r086.mp3": "b02183a77066fe0f3db85010a9aba1923440ded9922eadfd41683f4d9db481d3",
  "neurogarde/son/r087.mp3": "beb61cd63a058c35ab17cdd5143f82791bacdd255e389746f923107dcd1c465a",
  "neurogarde/son/r088.mp3": "cd0b58322cbeaf59d6018497ac77c473941b301c6a36e644463466ad94c693e1",
  "neurogarde/son/r089.mp3": "914d5ed09584c2632069654b096643e4b7980bd86e9e972344b803c955f2455e",
  "neurogarde/son/r090.mp3": "3f305c90e0f7fd68b5a466e7316f4bdd1564fc1aaca79ddcf6d42740b59a62e6",
  "neurogarde/son/r091.mp3": "7c778a814b72522e432471f6d43da2f3895bdc182f0a188662e338167a1e8191",
  "neurogarde/son/r092.mp3": "85aa768f90931061395de31642750ce6883c5a06b40b01221d154510ba9736b9",
  "neurogarde/son/r093.mp3": "11444a2124034e1b59351c1b0607ec68825cea52493e4d5fb4756dafbd8711f4",
  "neurogarde/son/r094.mp3": "92505ddc59bd78e0ae8d4225adb35e910cda0a061b7e0929edee9dd325516b16",
  "neurogarde/son/r095.mp3": "39f8f4df91e89209b591dddff64fcaf1126279dd010ce031c3bc715eadf92c20",
  "neurogarde/son/r096.mp3": "a794db04dc18eb5984388e7a7741e46f83f51666cb23b4904bf70e2f3bd65300",
  "neurogarde/son/r097.mp3": "20bcb8fa3d2188dd115c55beb09edfb2fc8fa8d1e46feab4648f8731e4621b8f",
  "neurogarde/son/r098.mp3": "cba83a7923c3860e926667324a477ebd045af2235909f686577850f3978395c1",
  "neurogarde/son/r099.mp3": "ebf0b54b68db353db5ae1107eebd264eb8c3010352f0b4b3c0919155e83e1072",
  "neurogarde/son/r100.mp3": "f0a7ace3a0b85515eca6bb00bce04e562585a6691c19dc3aad34778a8eb1a947",
  "neurogarde/son/r101.mp3": "8eae61bc3040c94be8d997ae38d8693ff9c6fa979c8268140dfe450d5efb2542",
  "neurogarde/son/r102.mp3": "cb3dd80bfdb22a96d0f93ab392f71d2c00a60b42fd8a36c6d1ed9b3a72489e60",
  "neurogarde/son/r103.mp3": "b591164d10b794a27b7557dd70a48ed41ec7639e70a833a16f7c47dc20bfa477",
  "neurogarde/son/r104.mp3": "8ed49e532214e9573a6783954cf79599d14abdb7250b8bf25adbeb5d7de919d2",
  "neurogarde/son/r105.mp3": "0855bb47df2e422b68ac3b0399ff9356049b029556c6851acbba7feb18971528",
  "neurogarde/son/r106.mp3": "b20b1d5263aed91128a2581ca8944628d500d8ecc48e7214cdbbf278198e0f17",
  "neurogarde/son/r107.mp3": "184f2747bb4a879e41af9ab6d4892b3bd36b330a5560e6858dbc6b80b2c6e2a7",
  "neurogarde/son/r108.mp3": "f24df42e5c79ef51ef92a2cf325d3fb71f0ce118deb79d4c83a2d19630ce56ca",
  "neurogarde/son/r109.mp3": "3ec01211bf3eb19485a06574a20704b6c8e03715396a9c146209982dbf5e9ed1",
  "neurogarde/son/r110.mp3": "25154bc6cf686085d5bed9f03d15667668d82493a26ba0fd03afefe681f4ab87",
  "neurogarde/son/r111.mp3": "b957c6a1b2b57094d01848e7c1e636cd3c42c610c35e968ad24241821893f7a6",
  "neurogarde/son/r112.mp3": "1e16988c130f669f800df178f4a301b896183e86293f558a9963811f7c810a3f",
  "neurogarde/son/r113.mp3": "e5b4d3cd5444421a27e715dfe1e86a056226d4cf4bdc7a55c605bddae0204046",
  "neurogarde/son/repliques.json": "a494bb3c622c1d24b09c2bb9c0b2aa16a98fb95c64092247deee2d24d68ac438",
  "neurogarde/son/service.mp3": "13ed53d40102a46ca600c38e82f9b26685db383abf630f604593ab222ef81900",
  "neurogarde/son/shut.mp3": "b0f68af5c26c96364c6eb68b626a33d44f8774404eca5bc30761865d81516985",
  "neurogarde/son/stetho/F_AF_A.mp3": "3bb8e52aab060a937b3f7afb92bcdb38e37090a1c73670f9a8b0fdec8066ec71",
  "neurogarde/son/stetho/F_AF_LUSB.mp3": "ee76f6cf385d51aff101f774653d1ca39578ead772bd39411ab4b493245663b4",
  "neurogarde/son/stetho/F_CC_LLA.mp3": "6caf1417c72378deca74bfb794a6965cdc295c6e99bbd3de9f0541623c823d16",
  "neurogarde/son/stetho/F_CC_LMA.mp3": "b071b3a6b10ecb2199232b7fa9495e02ecaac3d33fe0255e7d49f37cebbabebd",
  "neurogarde/son/stetho/F_CC_LUA.mp3": "d6244988d37142cc15aad1a8fe08730d8917ed2749d0a28ef7996520ca84c21f",
  "neurogarde/son/stetho/F_CC_RLA.mp3": "a369c32aacc70794b6654ab9c092428f67c9db30554ac7b037185f7de9b6a37e",
  "neurogarde/son/stetho/F_CC_RMA.mp3": "eff217b52b763db27489e5766eedc957569d37c41a5c028dd85bd471990d6321",
  "neurogarde/son/stetho/F_ESM_LLSB.mp3": "aecf90e0065c3805911c844fa5052350132c28eb247041c73142d1725a41facb",
  "neurogarde/son/stetho/F_ESM_LUSB.mp3": "ed9cc774152b12ea9feb91af294d07b77d4c931392e81af29c99d9304223ecd5",
  "neurogarde/son/stetho/F_ESM_RUSB.mp3": "2dabe72fd82b8fa3119be96ce0a41104c505ff536aa017a09459f2307831d021",
  "neurogarde/son/stetho/F_FC_LUA.mp3": "3af55c122c63056841b16da09a5174f7540634b01ac0f2f84dd31e063aad9ea6",
  "neurogarde/son/stetho/F_FC_RLA.mp3": "9356b2d5c3ec4f9de6fcb26f7e07b0004b4d8409f1f9aaf2e5fb17c81c916382",
  "neurogarde/son/stetho/F_LDM_A.mp3": "3af0d89aa09b9f7767a24b0852eb7fb3ab7e26b392695d6a2e0b9c697a2c68d7",
  "neurogarde/son/stetho/F_LDM_LLSB.mp3": "3e5be638a73601c8f2457191a8f893ff3f0197252fed5f7f8072c6f00b7fb9df",
  "neurogarde/son/stetho/F_LDM_LUSB.mp3": "378beb0bcee35867e3a2b61b82f58aaafaaf6538b3d46848f7831f6edfcd1e03",
  "neurogarde/son/stetho/F_LSM_A.mp3": "4a1a6dcdec71cd8c16466ff71a1dd279dfc037f1da87301fd7c32286c55b979d",
  "neurogarde/son/stetho/F_LSM_LLSB.mp3": "011fd85931668f3c9244e131cbee8ba19b9f1e78bbcee5c37622da9aa90541d2",
  "neurogarde/son/stetho/F_LSM_LUSB.mp3": "751d610751ffb3d95ce574077e9cb89bd3ae4d3cf14e183a054e7055ffbcaaf9",
  "neurogarde/son/stetho/F_MSM_A.mp3": "95eb343867856872fb2378a02e11057fedcfad38103f49419e2ebfdd1ffe6115",
  "neurogarde/son/stetho/F_MSM_LLSB.mp3": "6c1a946036e5c6557ec9e2fd1a04b2600fd909c96f1a9510a644cfc6f6691e94",
  "neurogarde/son/stetho/F_MSM_LUSB.mp3": "06ef85f6cb3b96b09d289a693e8d7ca9dc624b413b8baddbe6422d2f629474e6",
  "neurogarde/son/stetho/F_N_A.mp3": "e2b1d949742f93ce949b557b491811bfdf7b33e81db7bb86cf27eef1daaf5f9f",
  "neurogarde/son/stetho/F_N_LC.mp3": "999459b2634eff5dd94d0de5402c43ffb7d7c112cdb387da1e35112c4eec66a3",
  "neurogarde/son/stetho/F_N_LLA.mp3": "5305b809801ffd6fad34e9a91836ec03029e2ad6057425ea9665244289a5c1ef",
  "neurogarde/son/stetho/F_N_LLSB.mp3": "88d1c323d02f0dae0b4e5a2f4f58d497e079c940c78647fefdae1bda17cebb75",
  "neurogarde/son/stetho/F_N_LMA.mp3": "32bbc58be0eb33617f75a5e34834af442671daffd688ceacc5801b37f7d65ebf",
  "neurogarde/son/stetho/F_N_LUA.mp3": "c31448e4bb386e2ba27b105641cf70ce4e73445ed756a704463121e45683a8d7",
  "neurogarde/son/stetho/F_N_LUSB.mp3": "7d1c148c4db9111d77f38165b2d55631bac8a65cfdce4518094e4701abb9a246",
  "neurogarde/son/stetho/F_N_RC.mp3": "de3a6be55206b05721fbe555398afd31173e5eb8fd1abe2cc9aa02587a9f01e0",
  "neurogarde/son/stetho/F_N_RLA.mp3": "30fb6cf7edd2b904042859aa40d761db53a0984cc6a423081e76ab5314d447f0",
  "neurogarde/son/stetho/F_N_RMA.mp3": "ed77de6bc566abdc863cdd8e0119e070bd6f43790e65ae910e18527d9b3bf117",
  "neurogarde/son/stetho/F_N_RUA.mp3": "529488391b26d856f8aef18895aa0451d281a88e3f08914b9fad1ee358baf967",
  "neurogarde/son/stetho/F_N_RUSB.mp3": "0ea56ffbcc3f313b5d58eb6ddea23b16c4c10b069bed57fe4f1835caa1345041",
  "neurogarde/son/stetho/F_PR_LLA.mp3": "461e501188377a3e01745f49eee446c9db80d6d176160fd0a96882e6a551ec4d",
  "neurogarde/son/stetho/F_PR_LMA.mp3": "9381d57204cc9e71b3d1b5f956367b4d3cac0661f76088e7fdf64644cef5f886",
  "neurogarde/son/stetho/F_PR_LUA.mp3": "97f65dcdb5bb7c632060c3e433cbbd191a8c9fe2a6654b29f34d1629cadaf471",
  "neurogarde/son/stetho/F_R_LMA.mp3": "c6c7c571e0a97b9e307649c8c48d1752f29a51408d50c556bda56c65a7105d7a",
  "neurogarde/son/stetho/F_R_LUA.mp3": "4d76d666baec504864e3f8d65da1b532825cd3c3192982545b8b2c7f25221554",
  "neurogarde/son/stetho/F_R_RLA.mp3": "6c21586840a8c1d650e10c0031b19ea8c885d3a869e10265bdf1d39dcff13cd7",
  "neurogarde/son/stetho/F_S3_A.mp3": "9ada5ce3435fed34140d56bfbd407e50b9038b873e98b135b99372119ede3f7d",
  "neurogarde/son/stetho/F_S3_LC.mp3": "a9be6a737d571384c6637da01b9b55ef86e54159eb9843d25f0a4df4145aa3c6",
  "neurogarde/son/stetho/F_S3_LLSB.mp3": "1efb348871579a3500738aecd262e939bb805809b64fa7d4866587c065011b57",
  "neurogarde/son/stetho/F_S4_RC.mp3": "3a59e46b0f3f61c5bc9b25b897d8db813bfa7b5d304c171f486a9a39e0ca15e4",
  "neurogarde/son/stetho/F_T_A.mp3": "ae567a75dd048c22bcc366a753954f090ed96151dd25788a61fa19c036849c7a",
  "neurogarde/son/stetho/F_W_RUA.mp3": "d73be4586f382a50c0a6539f323adcb3ca71efd2194e4453d1521eb2bd4f36f6",
  "neurogarde/son/stetho/M_AF_LC.mp3": "e74f680bbfe0e6d41a408c4253bdd55b03b925206fdb2dcc1000a7678295b1b3",
  "neurogarde/son/stetho/M_AF_RUSB.mp3": "5a6b311e59e68f32e4f27ac6c47e5efe1c91fe95eb04a971f5b963d389a3a2c7",
  "neurogarde/son/stetho/M_AVB_A.mp3": "786e4c0410c0f119c00cd8035822e80946a2ad41cee763fba7e542fb10807654",
  "neurogarde/son/stetho/M_AVB_LLSB.mp3": "673345ae6e892749d4230695638fe8e620808a9a4e5e0dbe878229a6015b316f",
  "neurogarde/son/stetho/M_AVB_RC.mp3": "3a49ac55756df4a74bd0c1aeab73e83597da14689182d68fbc91aae33b85a6dd",
  "neurogarde/son/stetho/M_CC_LLA.mp3": "2128176fb6ca7f6f56f9040641dd88dffe851f65e0e3d4b16afab7362489105e",
  "neurogarde/son/stetho/M_CC_LMA.mp3": "dab4001bfd5f0b720390c8d12c10e84a911f362c397e07e1886877dae611b803",
  "neurogarde/son/stetho/M_CC_LUA.mp3": "dd82c2311f1a8ce992250d1c18fa71c3e80a077b1a4495943749171f064c9712",
  "neurogarde/son/stetho/M_CC_RLA.mp3": "dfb648bede2d54fafaa4880eb511efef12adc3809367ef5fa03d490ff0d1642b",
  "neurogarde/son/stetho/M_ESM_A.mp3": "ef3ffc0b489771c274d5c60f672e0acf48f5f14cc5171baad84acbe5f8155ada",
  "neurogarde/son/stetho/M_ESM_LUSB.mp3": "8548bc25b6d7305922da51c88d3de96c10085b59536c1df519c302b143b3dbb8",
  "neurogarde/son/stetho/M_ESM_RUSB.mp3": "96134fb088417b53d10fdf390daa4a97cf484e4fdf9d2f3514e219ae0a72acaf",
  "neurogarde/son/stetho/M_FC_LUA.mp3": "96ee78bec9ef4b44603a8b5b1f31c34be7a092ffdd2c7d6b60053fd22d4ac620",
  "neurogarde/son/stetho/M_FC_RLA.mp3": "7a5c7c7f8b7ce8594e4d75ae8940270b8f28596037c25e194250b01d6b3e6c6e",
  "neurogarde/son/stetho/M_FC_RUA.mp3": "0283401f842bc6b67a3649036943ffc3bffd7e672ab92f2277cabae09c9a76e9",
  "neurogarde/son/stetho/M_LDM_LC.mp3": "fb9b6aee672383d216346d14ffc82ef0420884ef1f35f74dba9b84f1b0920641",
  "neurogarde/son/stetho/M_LDM_LLSB.mp3": "5da78ad53612a8fee43095090cd0a936f255951d2b32bda82666cc8a1ab14634",
  "neurogarde/son/stetho/M_LDM_LUSB.mp3": "b8a3e79522b6f498fddccab3a1d83fa1a6aa5778dce797221817d5cb04cd3c02",
  "neurogarde/son/stetho/M_LSM_LUSB.mp3": "248d3aa674a2b48d65add637aa0aa87d048935ee4525e84d6c16e11385f00068",
  "neurogarde/son/stetho/M_LSM_RUSB.mp3": "c00ca4cd1f359ba53936eefccb693f6c7c4fb8324e4887af379c8aab25c65cf3",
  "neurogarde/son/stetho/M_MSM_A.mp3": "a716fec9a1b399c64030bb8d9a82643f19432e78e9976c12a92b4f33b188a7d7",
  "neurogarde/son/stetho/M_MSM_LUSB.mp3": "d646c4b198e52c5ab98651b72708f4f5841ac28896f335ebab6fa6e88a5a0265",
  "neurogarde/son/stetho/M_MSM_RC.mp3": "29d85e3674b28568e59438e873dc72f743ecf0091338d491d298cb3c06b235ea",
  "neurogarde/son/stetho/M_MSM_RUSB.mp3": "83b7cee5948242d127bc7e9a39310b9ff1ba1b560c888bf3a63277bb2964a050",
  "neurogarde/son/stetho/M_N_LC.mp3": "7cb1f117b79d59280309e65144a245a3095569bb67310103e51da9926a1d1259",
  "neurogarde/son/stetho/M_N_LLA.mp3": "5d1b76cc6045506b4fbfcaea0954797cbbe3770c58ba816ba4d54ec17b5e092b",
  "neurogarde/son/stetho/M_N_LLSB.mp3": "f80fa6e57ea958478909926fc5543e0874cd0a2df1dfc7dadc09dc96d95c576f",
  "neurogarde/son/stetho/M_N_LMA.mp3": "237a2449503db8b38a61a8e8743d60f0f404defae98f913034a176f9178b0f72",
  "neurogarde/son/stetho/M_N_LUA.mp3": "1670704d432e61168fa1f35041bd48075fb0908847e0655b10dd52d977601641",
  "neurogarde/son/stetho/M_N_RLA.mp3": "9b1c6c88d6caa27ff4bb57f4f9f6ad6d0e5106911457b5836b7db3b34e58c78a",
  "neurogarde/son/stetho/M_N_RMA.mp3": "4904f3de95ee85cfb99ca64a2e03cb334899e0bfea2c8eea959a7a532a183ed4",
  "neurogarde/son/stetho/M_N_RUA.mp3": "005428ea40dab3426f6844d201130d5c52b90f37a165fb5b4def0d6915df208c",
  "neurogarde/son/stetho/M_N_RUSB.mp3": "7b67a6846308e6be0000cd86fd5a108df4760c473ffd3b19d8ca326c9869ada7",
  "neurogarde/son/stetho/M_PR_LLA.mp3": "eccd5ae19dbe728acc8725c8a45c859c35a2db458278e49dda5963eb364d23b9",
  "neurogarde/son/stetho/M_PR_LMA.mp3": "863a275abd245d3ccb733293dcb78573ec4a8030d454543a85ec2946eeb86cc1",
  "neurogarde/son/stetho/M_PR_LUA.mp3": "998db6f596f591ef68db71f5c7baaa518777713d73060bdb3a4f496822ec77c4",
  "neurogarde/son/stetho/M_PR_RLA.mp3": "79ffe96a4050ab6314bd0c61a4790903581dda32cabcc6c6c943c83b61b2e1fc",
  "neurogarde/son/stetho/M_PR_RMA.mp3": "fd6b41af7cc5f0cc2d23773eacd3cdf52fa39987ecca30e8d6c8af122ff9bc40",
  "neurogarde/son/stetho/M_PR_RUA.mp3": "2b954dde696738f97b2dbaa8e181fe8fbc60c73364360bf4a933db106ee8f8ef",
  "neurogarde/son/stetho/M_R_LLA.mp3": "84be1e23803e8679ca0c12986a39a213baf5e1d8b47111347c3b70afc925389f",
  "neurogarde/son/stetho/M_R_LMA.mp3": "e4931d189cd1dbe750fdfc12fd0f0db18afb1cf479676f9e1c658d5d6a94cbbc",
  "neurogarde/son/stetho/M_R_LUA.mp3": "205ede71803d3b3507362dcff6b301640f411848862a74dd773ac55e55c1a121",
  "neurogarde/son/stetho/M_R_RLA.mp3": "f440fe6f678d269423cb855525ac512fb71315c9c114f9875557cf705f44ce36",
  "neurogarde/son/stetho/M_R_RUA.mp3": "0fe888bfecd5913807ab08f40f366543c8625a0d34fc7a04a54472f1e90d7371",
  "neurogarde/son/stetho/M_S3_LLSB.mp3": "b576b5a9462d1bf71fe88e7d63f8899a7162d12297a42dea97fabb2e5029a9f1",
  "neurogarde/son/stetho/M_S3_LUSB.mp3": "4caf3c2a2343320c09fb1349be37da33e81231baea2fc2406d973578472790ad",
  "neurogarde/son/stetho/M_S4_LUSB.mp3": "ebb4c1fa10e3913bb490817a5df9982a23962eae5dc908854c72042917f26a5b",
  "neurogarde/son/stetho/M_T_LUSB.mp3": "0f5415410b3843d327354a75d99d91b95896fb461cec341c8baee978daad9e19",
  "neurogarde/son/stetho/M_W_LLA.mp3": "21e5bd0e31f3e450f1e8df5b307bddcf490acc62ec2887d2ec2644406f80b322",
  "neurogarde/son/stetho/M_W_LMA.mp3": "cabfd3fce9f230ddbcb5017dded20be9acb92b5537892a25ab9294294fc6a717",
  "neurogarde/son/stetho/M_W_LUA.mp3": "8c11d1f22c69a949f65792e934c26bacbd50cc6b3b8268f4c98d35747ab32b5c",
  "neurogarde/son/stetho/M_W_RLA.mp3": "e0080a8b6e1b53bf187a2a9d26db73ccd4911beb46aa9588e808dc3056aadc80",
  "neurogarde/son/stetho/M_W_RMA.mp3": "1a7dcef13860503aab6e3f2de75be4ab860e49f39229e9bf5ecaaf1d93c81c9a",
  "neurogarde/son/stetho/M_W_RUA.mp3": "6977553ecb3f340f4f786559408b32b4050de69f3bb31a903998e10a440f7cb7",
  "neurogarde/son/stetho/NOTICE.txt": "217664e11746506a04f9fb7e0b7e73f93d96b6fc020251eddb646621684b866e",
  "neurogarde/son/stetho/sources.json": "a7c9e3c966bc3c755a18b19a63a5fa211bbed7e9a878a8fc27e08e87aeaea7dc",
  "neurogarde/src/pansements.js": "4c71aab23cec46d4aae7284e9630d3f2a725ee6ad14501ec36d31cf5b941406b",
  "neurogarde/src/parcours.js": "2ac15732691c70a5c23b50f05f9b020c210d03b18bb0ec23076303b69d0d163c",
  "neurogarde/style.css": "c46fb0026f2241470525e6ee6c54cc78ee03422f688296f3d6fe3ee236a5064b",
  "neurogarde/three-LICENSE.txt": "4c40a1ef62450b857c3b2aaf294936304cd552d965fbcd9d32d4c5bcf4ba4454",
  "notebook-interactive.js": "28065c729f2d8da83185322678380eff1aec0e3ffabd919a68b924fdbc3fabc6",
  "podcasts-app.js": "6444e3f0c69e2f177c3979a4004da8ae1bd162d662ffb1a89b63fc4838584995",
  "podcasts.css": "4185a7a5b79f5e505804782015afa79ac7231b8688a4fcd8d045efe1148ccf5f",
  "presentations.css": "fa13f2030b72c48ef74a28040a2bbf95fb4d99ae1121081345d1dc36cd556bdd",
  "protocoles-evc.css": "b28ed2efe4d56d8ff1ecc9a6fed9d750846581b7c4b3910719d0e9e0a1bda3ce",
  "protocoles-has-officiels.js": "4eb825ef090b7710cfe5d1693b11b03916a18e91ffd8778fdd45c5f6b54ad229",
  "pulse.css": "bc2a7fba841216c214aba69fca52532bd5683b698210ccec958fcee30c3df88b",
  "revision.css": "41672341b1fe6b8bec4b536a0f6be390bee376ab12c8559e3ae75e5bb292db82",
  "style.css": "484fd66b54b408d5cdfde16a6b5a573124960a604c3dc6217dcb269ef91085b8",
  "workspace.css": "db5203b118c0a7ddc539e5496090fbf16d26769b879c28c0984e101a224cb21a",
  "workspace.js": "cdcd953577fcab8a7a927eab0c5a0abfbafc4e21d2aa1ebe60fc87f54a220969",
  "index.html": "e3ed2b908b12a7cb5286eab774f427e7f1e918ccd4f24c23e5ae65049d15ffdd",
  "neurogarde/index.html": "a241390a585b3a99cbfeda98639e0729a4de9886872d1c02832c366232f44a63",
  "actualiser.html": "97b2a73911e9fac4c371599f5406a31c1d89ee0ca9b9e917311631095ff17d40"
};
const scope=self.registration.scope;
const prefix='geriatrie-public-'+new URL(scope).pathname+'-';
const cacheName=prefix+version;
const address=f=>new URL(f,scope).href;
const canonical=p=>p.replace(/^(neurogarde\/)?(index)?$/,'$1index.html');
const unavailable=()=>new Response('Ressource indisponible sur cet appareil.',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
const reader=['diffusion/evc-pub-annales.js','evc-annales.js','diffusion/evc-pub-scores.js'].map(f=>manifest[f].slice(0,12)).join(':');
async function fetchVerified(f){
  const u=new URL(f,scope);
  u.searchParams.set('edition',manifest[f].slice(0,12));
  const response=await fetch(u,{cache:'reload',redirect:'error',credentials:'omit'});
  return verified(f,response);
}
async function verified(f,response){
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
  // Only reuse a file from this public edition after checking it against
  // the NEW digest. Personal downloads are never candidates.
  const prior=(await caches.keys()).filter(k=>k!==cacheName&&k.startsWith(prefix)&&/^[a-f0-9]{16}$/.test(k.slice(prefix.length))).pop();
  const previous=prior&&await caches.open(prior);
  const files=Object.keys(manifest);
  await Promise.all(Array.from({length:6},async()=>{
    while(files.length){
      const f=files.pop();
      let reuse;
      if(previous){
        try{
          const saved=await previous.match(address(f));
          if(saved)reuse=await verified(f,saved);
        }catch{/* Corrupt or outdated. Fetch and check a new copy below. */}
      }
      await target.put(address(f),reuse||await fetchVerified(f));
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
  if(e.data?.type==='edition')e.waitUntil(existingEdition().then(c=>e.ports[0]?.postMessage({version,reader,personal:!!c})));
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
    else if(file.endsWith('.mp3')&&event.request.headers.has('Range'))event.respondWith(partialSound(file,event.request.headers.get('Range')));
    else event.respondWith(publicAsset(file));
  }
});

// Lecture partielle hors connexion, y compris sur Safari mobile.
async function partialSound(file,range){
 const r=await publicAsset(file),m=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!r.ok||!m||(!m[1]&&!m[2]))return r;
 const b=await r.arrayBuffer(),n=b.byteLength;
 const a=m[1]?Number(m[1]):Math.max(0,n-Number(m[2]));
 const z=m[1]&&m[2]?Math.min(n-1,Number(m[2])):n-1;
 if(a>z||a>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(z-a+1),'Content-Range':'bytes '+a+'-'+z+'/'+n,'Accept-Ranges':'bytes'}});
}
