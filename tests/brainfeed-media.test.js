const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function harness(pref) {
  const settings = new Map(pref == null ? [] : [['bf_sound_unmuted',pref]]);
  const listeners = {};
  const classes = { contains: () => true, add() {}, remove() {}, toggle() {} };
  const sound = {classList:classes, querySelector:()=>null,setAttribute(k,v){this[k]=v}};
  const media = { classList: classes, querySelector: s => s==='video'?active:s==='.bf-sound-toggle-btn'?sound:null };
  const makeVideo = () => ({ paused: false, muted: true, dataset: {}, plays: 0,
    pause() { this.paused = true; }, play() { this.paused = false; this.plays++; return Promise.resolve(); },
    closest() { return media; }, setAttribute() {}, getAttribute() { return 'reel.mp4'; } });
  const active = makeVideo(), inactive = makeVideo(), unrelated = makeVideo();
  inactive.paused = unrelated.paused = true;
  const slide = { classList: classes, dataset: { idx: '0' }, isConnected: true,
    querySelector: s => s === '.bf-reel-single-page' ? {} : s==='video'?active:null,
    querySelectorAll: s => s === 'video' ? [active] : [] };
  const feed = { querySelector: () => slide, querySelectorAll: s => s === 'video' ? [active, inactive] : [slide], removeEventListener() {}, addEventListener() {} };
  const document = { hidden: false,
    querySelectorAll: s => s === 'video' ? [active, inactive, unrelated] : s.includes('video') ? [active, inactive] : [],
    getElementById: id => id === 'bfFeed' ? feed : id === 'vFeed' ? { classList: classes } : null,
    addEventListener(type, fn) { listeners[type] = fn; }, removeEventListener(type) { delete listeners[type]; } };
  const sandbox = { document, window: {}, localStorage: { getItem: k=>settings.get(k)??null, setItem(k,v){settings.set(k,v)} },
    console, setTimeout, clearTimeout, navigator: {}, matchMedia: () => ({ matches: true }) };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../brainfeed.js'), 'utf8'), sandbox);
  return { api: sandbox.window.BrainFeed, active, inactive, unrelated, listeners, document, media, sound, settings };
}

test('enabling feed sound never starts inactive or unrelated videos', async () => {
  const h = harness();
  h.api.toggleSound();
  h.api.toggleSound();
  await Promise.resolve();
  assert.equal(h.inactive.plays, 0);
  assert.equal(h.unrelated.plays, 0);
  assert.equal(h.unrelated.muted, true);
});

test('destroy pauses every feed video but leaves unrelated media alone', () => {
  const h = harness();
  h.unrelated.paused = false;
  h.api.destroy();
  assert.equal(h.active.paused, true);
  assert.equal(h.inactive.paused, true);
  assert.equal(h.unrelated.paused, false);
});

test('first touch cannot reference sound state outside its closure', () => {
  const h = harness();
  assert.doesNotThrow(() => h.listeners.touchstart?.({ target: {} }));
});

test('un refus de lecture sonore n’efface pas la préférence et un seul appui rend le son', async()=>{
  const {active,api,media,sound,settings}=harness('true');
  active.paused=true;
  const attempts=[];
  active.play=function(){
    attempts.push(this.muted);
    if(attempts.length===1)return Promise.reject({name:'NotAllowedError'});
    this.paused=false;
    return Promise.resolve();
  };
  api.toggleReelPlay(null,media);
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(attempts,[false,true]);
  assert.equal(sound['aria-pressed'],'false');
  assert.equal(sound['aria-label'],'Activer le son');
  assert.equal(settings.get('bf_sound_unmuted'),'true');
  api.toggleSound();
  assert.equal(active.muted,false);
  assert.equal(active.defaultMuted,false);
  assert.equal(sound['aria-pressed'],'true');
  assert.deepEqual(attempts,[false,true,false]);
  api.toggleSound();
  assert.equal(active.muted,true);
  assert.equal(settings.get('bf_sound_unmuted'),'false');
});

test('la lecture demandée a du son par défaut et respecte une mise en sourdine explicite',()=>{
  for(const pref of [undefined,'true','false']){
    const {api,active,media}=harness(pref);
    active.paused=true;
    api.toggleReelPlay(null,media);
    assert.equal(active.muted,pref==='false');
    assert.equal(active.plays,1);
  }
});

test('un ancien refus ne relance pas une vidéo après la sortie ou un second choix',async()=>{
  for(const exit of [false,true]){
    const {api,active,media}=harness();
    let fail;
    active.paused=true;
    active.play=function(){
      this.plays++;
      return new Promise((_,reject)=>{fail=reject});
    };
    api.toggleReelPlay(null,media);
    const rejectFirst=fail;
    if(exit)api.destroy();
    else {active.muted=true;api.toggleSound()}
    rejectFirst({name:'NotAllowedError'});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(active.plays,exit?1:2);
    assert.equal(active.muted,false);
  }
});
