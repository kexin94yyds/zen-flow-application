// Preload script for Electron
// 此文件在渲染进程中运行，但可以访问 Node.js API
// 目前为空，后续如需与主进程通信可在此添加 contextBridge

import { contextBridge } from 'electron';

// 暴露一个空的 API 对象，后续可扩展
contextBridge.exposeInMainWorld('electronAPI', {
  // 示例：可以在这里添加与主进程通信的方法
  // sendMessage: (channel: string, data: any) => ipcRenderer.send(channel, data),
});

