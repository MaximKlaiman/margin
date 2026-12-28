// Titles and page numbers do not affect the generated image. Old scenes used Standard.
export function sceneKey(scene) {
 return JSON.stringify([scene.passage.trim(),scene.style,scene.context||'',scene.characters||'',scene.mode||'standard']);
}
export async function reuseOrGenerate(snapshot, readScenes, generateImage) {
 let scenes;
 try { scenes=await readScenes(); } catch { throw Error('Could not check your saved images. Restore browser storage before generating to avoid paying for a duplicate.'); }
 const key=sceneKey(snapshot);
 const saved=scenes.filter(s=>s.image&&sceneKey(s)===key).sort((a,b)=>b.created-a.created)[0];
 if(saved)return {image:saved.image,reused:true};
 return {...await generateImage(),reused:false};
}
