const mode=new URLSearchParams(location.search).get('mode');
if(['theorie','labo','mission','synapse'].includes(mode))import('./main.js');
else import('./sprint.js');
