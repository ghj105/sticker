const {app,BrowserWindow,Tray,Menu,screen,globalShortcut,ipcMain,nativeImage,shell,dialog}=require('electron');
const path=require('path'),fs=require('fs');
const defaults={minSec:20,maxSec:90,maxCount:8,scale:1,opacity:1,sound:false,placement:'random',useDefaults:true,autoStart:false};
let settings={...defaults},wins=new Map(),tray=null,paused=false,hidden=false,count=0,settingsWin=null;
if(!app.requestSingleInstanceLock()){app.quit();}
const sfile=()=>path.join(app.getPath('userData'),'settings.json');
function load(){try{settings={...defaults,...JSON.parse(fs.readFileSync(sfile(),'utf8'))};}catch(e){settings={...defaults};}}
function save(){try{fs.writeFileSync(sfile(),JSON.stringify(settings));}catch(e){}}
function customDir(){const d=path.join(app.getPath('userData'),'stickers');fs.mkdirSync(d,{recursive:true});return d;}
function customStickers(){try{return fs.readdirSync(customDir()).filter(f=>/\.(png|webp)$/i.test(f)).map(f=>{const b=fs.readFileSync(path.join(customDir(),f));return 'data:image/'+(f.toLowerCase().endsWith('webp')?'webp':'png')+';base64,'+b.toString('base64');});}catch(e){return [];}}
function broadcast(ch,d){for(const w of wins.values())if(!w.isDestroyed())w.webContents.send(ch,d);}
function createOverlay(display){
 const b=display.bounds;
 const w=new BrowserWindow({x:b.x,y:b.y,width:b.width,height:b.height,transparent:true,frame:false,resizable:false,movable:false,focusable:false,skipTaskbar:true,hasShadow:false,alwaysOnTop:true,show:false,
  webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});
 w.setAlwaysOnTop(true,'screen-saver');
 w.setVisibleOnAllWorkspaces(true,{visibleOnFullScreen:true});
 w.setIgnoreMouseEvents(true,{forward:true});
 w.loadFile('overlay.html');
 w.once('ready-to-show',()=>{if(!hidden)w.showInactive();});
 wins.set(display.id,w);
}
function rebuild(){for(const w of wins.values())if(!w.isDestroyed())w.destroy();wins.clear();screen.getAllDisplays().forEach(createOverlay);}
function setHidden(h){hidden=h;for(const w of wins.values())h?w.hide():w.showInactive();refreshTray();}
function setPaused(p){paused=p;broadcast('cmd',{type:p?'pause':'resume'});refreshTray();}
function openSettings(){
 if(settingsWin&&!settingsWin.isDestroyed()){settingsWin.focus();return;}
 settingsWin=new BrowserWindow({width:420,height:680,title:'스티커 설정',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true}});
 settingsWin.loadFile('settings.html');
}
function refreshTray(){
 if(!tray)return;
 tray.setToolTip('스티커 오버레이 · 오늘 '+count+'개 터뜨림');
 tray.setContextMenu(Menu.buildFromTemplate([
  {label:'오늘 터뜨린 스티커: '+count+'개',enabled:false},
  {label:'지금 스티커 하나 생성',click:()=>broadcast('cmd',{type:'spawn'})},
  {label:'화면의 스티커 모두 지우기',click:()=>broadcast('cmd',{type:'clear'})},
  {type:'separator'},
  {label:'일시정지 (새 스티커 안 나옴)',type:'checkbox',checked:paused,click:()=>setPaused(!paused)},
  {label:'오버레이 숨기기',type:'checkbox',checked:hidden,click:()=>setHidden(!hidden)},
  {type:'separator'},
  {label:'설정…',click:openSettings},
  {label:'내 스티커 폴더 열기',click:()=>shell.openPath(customDir())},
  {label:'스티커 새로고침',click:()=>broadcast('cmd',{type:'reload'})},
  {type:'separator'},
  {label:'종료',click:()=>app.quit()}]));
}
ipcMain.handle('get-config',()=>({settings,paused,custom:customStickers()}));
ipcMain.on('set-ignore',(e,ignore)=>{const w=BrowserWindow.fromWebContents(e.sender);if(w&&!w.isDestroyed())ignore?w.setIgnoreMouseEvents(true,{forward:true}):w.setIgnoreMouseEvents(false);});
ipcMain.on('popped',()=>{count++;refreshTray();});
ipcMain.on('open-folder',()=>shell.openPath(customDir()));
ipcMain.handle('save-settings',(e,s)=>{settings={...settings,...s};save();app.setLoginItemSettings({openAtLogin:!!settings.autoStart});broadcast('cmd',{type:'settings',settings});return settings;});
app.on('second-instance',openSettings);
app.whenReady().then(()=>{
 load();if(app.dock)app.dock.hide();
 tray=new Tray(nativeImage.createFromPath(path.join(__dirname,'assets','tray.png')));refreshTray();
 rebuild();
 if(!fs.existsSync(path.join(app.getPath('userData'),'.welcomed'))){fs.writeFileSync(path.join(app.getPath('userData'),'.welcomed'),'1');openSettings();}
 for(const ev of ['display-added','display-removed','display-metrics-changed'])screen.on(ev,()=>setTimeout(rebuild,300));
 globalShortcut.register('CommandOrControl+Shift+B',()=>setHidden(!hidden));
 globalShortcut.register('CommandOrControl+Shift+P',()=>setPaused(!paused));
});
app.on('window-all-closed',()=>{});
app.on('will-quit',()=>globalShortcut.unregisterAll());
