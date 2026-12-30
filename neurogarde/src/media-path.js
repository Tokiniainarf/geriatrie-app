// Le jeu et les coupes d’une fiche ne partent pas du même répertoire.
export function mediaPath(file){
 const inGame=/\/neurogarde\/(index\.html)?$/.test(location.pathname);
 return new URL((inGame?'./':'neurogarde/')+file,document.baseURI).href;
}
