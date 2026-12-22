const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('persistent-radio.js', 'utf8');
class Target {
  listeners = new Map();
  addEventListener(event, callback) {
    if (!this.listeners.has(event)) this.listeners.set(event, []);
    this.listeners.get(event).push(callback);
  }
  emit(event) { for (const cb of this.listeners.get(event) || []) cb(); }
}
async function fixture(saved = false) {
  let now = 0, id = 0;
  const timers = new Map(), storage = new Map(), handlers = {};
  if (saved) storage.set('technorizon-radio-playing', '1');
  const window = new Target(), document = new Target();
  const audio = Object.assign(new Target(), {
    paused: true, ended: false, error: null, currentTime: 0, readyState: 4,
    plays: 0, loads: 0, pauses: 0, concurrent: 0, maxConcurrent: 0,
    mode: 'ok', pending: null,
    setAttribute() {},
    play() {
      this.plays++; this.concurrent++;
      this.maxConcurrent = Math.max(this.maxConcurrent, this.concurrent);
      if (this.mode === 'hang') {
        return new Promise((resolve, reject) => { this.pending = {resolve, reject}; });
      }
      this.concurrent--;
      if (this.mode === 'denied') return Promise.reject(Object.assign(new Error(), {name:'NotAllowedError'}));
      if (this.mode === 'fail') return Promise.reject(new Error('network'));
      this.paused = false; this.emit('play'); this.emit('playing');
      return Promise.resolve();
    },
    pause() {
      this.pauses++;
      if (this.pending) {
        this.concurrent--; this.pending.reject(new Error('aborted')); this.pending = null;
      }
      if (!this.paused) { this.paused = true; this.emit('pause'); }
    },
    load() { this.loads++; this.error = null; this.ended = false; this.currentTime = 0; },
    interrupt() { this.paused = true; this.emit('pause'); }
  });
  const button = {setAttribute(){}, innerHTML:''};
  document.hidden = false;
  document.getElementById = id => id === 'v2-audio' ? audio : button;
  const navigator = {onLine: true, mediaSession: {setActionHandler(a,h){handlers[a]=h;}}};
  const context = vm.createContext({window,document,navigator,MediaMetadata: class{},
    sessionStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
    Date:{now:()=>now},
    setTimeout:(f,ms)=>{const k=++id; timers.set(k,{f,at:now+ms,ms:0});return k;},
    clearTimeout:k=>timers.delete(k),
    setInterval:(f,ms)=>{const k=++id;timers.set(k,{f,at:now+ms,ms});return k;}
  });
  const flush = async()=> { for(let i=0;i<5;i++) await Promise.resolve(); };
  const advance = async(ms, progress=false) => {
    const end=now+ms;
    while(true) {
      const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
      if (!next) break;
      const [k,t]=next;
      if(progress&&!audio.paused) audio.currentTime+=(t.at-now)/1000;
      now=t.at;
      if(t.ms)t.at+=t.ms;else timers.delete(k);
      t.f();await flush();
    }
    if(progress&&!audio.paused)audio.currentTime+=(end-now)/1000;
    now=end;await flush();
  };
  vm.runInContext(source,context);await flush();
  return {audio,button,window,document,navigator,handlers,storage,advance,flush,context};
}

test('no autoplay without saved listening intent; skin toggles preserve audio element',async()=>{
  const f=await fixture();await f.advance(30000);assert.equal(f.audio.plays,0);
  f.button.onclick();await f.flush();assert.equal(f.audio.plays,1);
  f.button.onclick();await f.advance(30000);assert.equal(f.audio.plays,1);
});
test('healthy background playback is not reloaded when switching apps',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();
  f.document.hidden=true;f.document.emit('visibilitychange');await f.advance(30000,true);
  f.document.hidden=false;f.document.emit('visibilitychange');f.window.emit('focus');
  await f.advance(30000,true);assert.equal(f.audio.plays,1);assert.equal(f.audio.loads,0);
});
test('system pause resumes once after visible; focus and pageshow coalesce',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();
  f.document.hidden=true;f.document.emit('visibilitychange');f.audio.interrupt();
  await f.advance(20000);assert.equal(f.audio.plays,1);
  f.document.hidden=false;f.document.emit('visibilitychange');f.window.emit('focus');f.window.emit('pageshow');
  await f.advance(2000,true);assert.equal(f.audio.plays,2);assert.equal(f.audio.maxConcurrent,1);
});
test('silent stalled stream reloads same element',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();
  await f.advance(8000);assert.equal(f.audio.loads,1);assert.equal(f.audio.plays,2);
  await f.advance(25000,true);assert.equal(f.audio.loads,1);
});
test('brief buffering does not reconnect',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();f.audio.emit('waiting');f.audio.emit('stalled');
  await f.advance(4000);await f.advance(10000,true);assert.equal(f.audio.loads,0);
});
test('manual stop during deferred recovery cancels it',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();f.audio.interrupt();
  f.handlers.pause();await f.advance(30000);
  assert.equal(f.audio.plays,1);assert.equal(f.storage.get('technorizon-radio-playing'),'0');
});
test('network failures are bounded to three automatic retries',async()=>{
  const f=await fixture();f.audio.mode='fail';f.button.onclick();await f.advance(100000);
  assert.equal(f.audio.plays,4);
  f.window.emit('focus');f.window.emit('online');await f.advance(30000);assert.equal(f.audio.plays,4);
  f.audio.mode='ok';f.handlers.play();await f.flush();assert.equal(f.audio.plays,5);
});
test('autoplay rejection never loops and manual Play recovers',async()=>{
  const f=await fixture(true);f.audio.mode='denied';await f.advance(20000);
  assert.equal(f.audio.plays,1);f.window.emit('focus');await f.advance(20000);assert.equal(f.audio.plays,1);
  f.audio.mode='ok';f.button.onclick();await f.flush();assert.equal(f.audio.plays,2);
});
test('hung play is aborted before retry; repeated Play is serialized',async()=>{
  const f=await fixture();f.audio.mode='hang';f.handlers.play();f.handlers.play();f.window.emit('focus');
  await f.advance(12500);assert.equal(f.audio.plays,1);f.audio.mode='ok';
  await f.advance(2000,true);assert.equal(f.audio.plays,2);assert.equal(f.audio.maxConcurrent,1);
});
test('manual stop aborts pending play and stale rejection cannot restart',async()=>{
  const f=await fixture();f.audio.mode='hang';f.handlers.play();f.handlers.stop();
  await f.advance(100000);assert.equal(f.audio.plays,1);assert.equal(f.audio.concurrent,0);
});
test('offline pauses recovery; online resumes',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();f.navigator.onLine=false;f.window.emit('offline');f.audio.interrupt();
  await f.advance(20000);assert.equal(f.audio.plays,1);
  f.navigator.onLine=true;f.window.emit('online');await f.advance(2000,true);assert.equal(f.audio.plays,2);
});
test('pagehide aborts old transport and pageshow restores only intended listening',async()=>{
  const f=await fixture();f.button.onclick();await f.flush();f.window.emit('pagehide');
  assert.equal(f.audio.paused,true);await f.advance(20000);assert.equal(f.audio.plays,1);
  f.window.emit('pageshow');await f.advance(2000,true);assert.equal(f.audio.plays,2);
});
test('duplicate script evaluation does not register duplicate transport',async()=>{
  const f=await fixture();vm.runInContext(source,f.context);f.button.onclick();await f.flush();
  assert.equal(f.audio.plays,1);assert.equal(f.audio.listeners.get('pause').length,1);
});
test('quiz audio suspension suppresses recovery and resumes intended listening once',async()=>{
  const f=await fixture();f.handlers.play();await f.flush();
  f.window.technorizonRadio.suspend();assert.equal(f.audio.paused,true);
  f.window.emit('focus');await f.advance(30000);assert.equal(f.audio.plays,1);
  f.window.technorizonRadio.resume();await f.advance(2000,true);assert.equal(f.audio.plays,2);
});
test('user stop while quiz is playing prevents return from restarting radio',async()=>{
  const f=await fixture();f.handlers.play();await f.flush();f.window.technorizonRadio.suspend();
  f.handlers.pause();f.window.technorizonRadio.resume();await f.advance(30000);
  assert.equal(f.audio.plays,1);
});
