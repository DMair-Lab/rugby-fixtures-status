import {readFile,writeFile} from 'node:fs/promises';
import {publicStatus} from '../docs/status-model.mjs';
// Private raw input never enters Git or the published docs folder.
let input={};try{input=JSON.parse(await readFile(new URL('../private/status-input.json',import.meta.url),'utf8'));}catch(error){if(error.code!=='ENOENT')throw Error('Invalid private status input');}
const checks=Object.fromEntries(Object.entries(input.checks||{}).map(([id,row])=>[id,row?.paused===true?{state:'unknown',checkedAt:null}:row]));
const safe=publicStatus({...input,checks});
await writeFile(new URL('../docs/status.json',import.meta.url),JSON.stringify(safe,null,2)+'\n');
console.log('Built allow-listed public status.');
