const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('L',{state:()=>ipcRenderer.invoke('state'),refresh:()=>ipcRenderer.invoke('refresh'),download:v=>ipcRenderer.invoke('download',v),
  play:v=>ipcRenderer.invoke('play',v),set:(k,v)=>ipcRenderer.invoke('set',k,v),restart:()=>ipcRenderer.invoke('restart'),open:w=>ipcRenderer.invoke('open',w),remove:v=>ipcRenderer.invoke('remove',v),clean:()=>ipcRenderer.invoke('clean'),bgInstall:()=>ipcRenderer.invoke('bgInstall'),
  onProg:f=>ipcRenderer.on('prog',(e,p)=>f(p)),onState:f=>ipcRenderer.on('st',(e,s)=>f(s))});
