const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('api',{
 getConfig:()=>ipcRenderer.invoke('get-config'),
 setIgnore:v=>ipcRenderer.send('set-ignore',v),
 popped:()=>ipcRenderer.send('popped'),
 saveSettings:s=>ipcRenderer.invoke('save-settings',s),
 openFolder:()=>ipcRenderer.send('open-folder'),
 on:(ch,cb)=>ipcRenderer.on(ch,(_e,d)=>cb(d))
});
