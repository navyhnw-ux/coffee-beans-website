// Platform boundary. No browser-storage fallback in a Xiaohongshu build.
export function clientVersion(options) {
  const value = options && options.miniToolEnv && options.miniToolEnv.buildVersion;
  if (!/^[1-9]\d{6,}$/.test(String(value))) return null;
  const build = Number(value);
  return Number.isSafeInteger(build) ? Math.floor(build/1000) : null;
}
export function createHost(xhs) {
  const sdk = xhs && xhs.miniTool;
  async function capability(minimum, names) {
    let v = clientVersion(xhs && xhs.launchOptions);
    if (v === null && sdk && typeof sdk.getLaunchOptions === 'function') {
      try { v = clientVersion(await sdk.getLaunchOptions()); } catch (error) { v = null; }
    }
    if (v === null || v < minimum || !sdk || !names.every(n => typeof sdk[n] === 'function'))
      throw new Error('当前客户端能力不可用，请升级小红书后重试');
    return sdk;
  }
  async function read(key) {
    const api = await capability(9460, ['getStorage']);
    const r = await api.getStorage({key});
    if (!r || r.errMsg !== 'getStorage:ok') throw new Error('读取失败');
    if (r.data === null || r.data === '') return null;
    if (typeof r.data !== 'string') throw new Error('档案格式异常');
    return JSON.parse(r.data);
  }
  async function write(key, value) {
    const api = await capability(9460, ['setStorage']);
    const r = await api.setStorage({key,data:JSON.stringify(value)});
    if (!r || r.errMsg !== 'setStorage:ok') throw new Error('未确认保存成功，请重开工具核对');
  }
  async function saveImage(data) {
    if (!/^data:image\/png;base64,/.test(data)) throw new Error('请先生成图片');
    const api = await capability(9420, ['saveImageToPhotosAlbum']);
    const r = await api.saveImageToPhotosAlbum({filePath:data});
    if (!r || r.errMsg !== 'saveImageToPhotosAlbum:ok') throw new Error('未确认保存成功');
  }
  async function postImage(data) {
    if (!/^data:image\/png;base64,/.test(data)) throw new Error('请先生成图片');
    const api = await capability(9430, ['postNote']);
    const r = await api.postNote({title:'我的咖啡记录',content:'使用咖啡工具箱记录冲煮与烘焙。',pageType:'photo_publish',mediaInfo:{image_resources:[{url:data}]}});
    if (!r || r.errMsg !== 'postNote:ok') throw new Error('发布流程未确认完成');
  }
  return {read,write,saveImage,postImage};
}
