const aliases:Record<string,string> = {
  combine:'merge',join:'merge',merger:'merge',shrink:'compress',reduce:'compress',
  smaller:'compress',compressor:'compress',picture:'image',photo:'image',jpeg:'jpg',
  beautify:'format',prettify:'format',formatter:'format',converter:'convert',
  calculate:'calculator',pdfs:'pdf',images:'image',photos:'image',words:'word',
  remove:'remov',remover:'remov',counting:'count',percentage:'percent',
  пдф:'pdf',ворд:'word',обєднати:'merge',зєднати:'merge',склеїти:'merge',
  зменшити:'compress',стиснути:'compress',фото:'image',зображення:'image',
  розділити:'split',конвертувати:'convert',перетворити:'convert',у:'to',в:'to',
  відсотки:'percent',відсотків:'percent',калькулятор:'calculator',текст:'text',
  генератор:'generator',код:'code',пароль:'password',слова:'word',слів:'word',
  лічильник:'count',порахувати:'count',форматувати:'format',розмір:'size'
};
const ignored = new Set(['a','an','the','my','of','please','i','want','як','мені']);
export function searchTerms(value:string){
  return value.toLowerCase().replace(/['’ʼ]/g,'').replace(/%/g,' percent ').split(/[^\p{L}\p{N}]+/u)
    .filter(word=>word&&!ignored.has(word))
    .map(word=>Object.hasOwn(aliases,word)?aliases[word]:word);
}
export function matchScore(tool:{slug:string;title:string;description?:string},terms:string[]){
  if(!terms.length)return 0;
  const name=searchTerms(tool.slug+' '+tool.title).join(' ');
  const phrase=terms.filter(term=>term!=='convert'&&!(term==='size'&&terms.includes('compress')));
  const match=phrase.filter(term=>term!=='to');
  const required=match.length?match:terms;
  if(required.every(term=>name.includes(term))){
    const exact=(match.length?phrase:terms).join(' ');
    return name.startsWith(exact)?0:name.includes(exact)?1:2;
  }
  if(tool.description){
    const text=name+' '+searchTerms(tool.description).join(' ');
    if(required.every(term=>text.includes(term)))return 3;
  }
  return -1;
}
