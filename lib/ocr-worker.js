/* KälteCoach Texterkennung: Tesseract (WebAssembly) läuft komplett auf dem Gerät – keine Daten verlassen das Handy. */
let api = null, M = null;
const simd = (() => { try { return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); } catch (e) { return false; } })();
async function init() {
  if (api) return;
  const name = simd ? 'tesseract-core-simd-lstm' : 'tesseract-core-lstm';
  importScripts(name + '.js');
  M = await TesseractCore({ locateFile: f => f.endsWith('.wasm') ? name + '.wasm' : f, TesseractProgress: p => postMessage({ t: 'p', p: Math.max(0, (p - 30) / 70) }) });
  const td = new Uint8Array(await (await fetch('deu.traineddata')).arrayBuffer());
  M.FS.writeFile('./deu.traineddata', td);
  api = new M.TessBaseAPI();
  if (api.Init(null, 'deu', 1) === -1) throw new Error('init');
}
onmessage = async e => {
  try {
    postMessage({ t: 's', s: 'load' });
    await init();
    postMessage({ t: 's', s: 'run' });
    M.FS.writeFile('/input', new Uint8Array(e.data.img));
    if (api.SetImageFile(1, 0) === 1) throw new Error('image');
    api.SetVariable('tessedit_pageseg_mode', '3');
    api.Recognize(null);
    const text = api.GetUTF8Text();
    postMessage({ t: 'done', text, conf: api.MeanTextConf() });
  } catch (err) { postMessage({ t: 'err', e: String(err && err.message || err) }); }
};
