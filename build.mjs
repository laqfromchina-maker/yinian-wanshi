// Zero-dependency offline packer. It handles the named imports and exports
// used in this small project. The browser receives one self-contained file.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const version=JSON.parse(read('package.json')).version
const assets={'webp':'image/webp','woff':'font/woff','svg':'image/svg+xml'}
const inline=file=>'data:'+assets[path.extname(file).slice(1)]+';base64,'+readFileSync(file).toString('base64')
const licenses={
  '一念万世 · MIT':read('LICENSE'),
  'remake · MIT':read('assets/LICENSE-remake.txt'),
  'Ma Shan Zheng · SIL OFL 1.1':read('assets/OFL-MaShanZheng.txt'),
  'Noto Serif CJK SC · SIL OFL 1.1':read('assets/OFL-NotoSerif.txt'),
}
const parts=['data','events','stories','engine','storage','art','views','main']
const bundle=parts.map(name=>{
  const src=read('src/'+name+'.js')
  const exposed=Array.from(src.matchAll(/^export (?:function|const) (\w+)\b/gm),m=>m[1])
  const code=src.replace(/^import (\{.*?\}) from '\.\/(\w+)\.js'$/gm,(_,vars,from)=>'const '+vars+'=$'+from+';').replace(/^export /gm,'')
  return 'const $'+name+'=(()=>{\n'+code+'\nreturn {'+exposed.join(',')+'}\n})();'
}).join('\n')
const js='(()=>{\n"use strict";\nconst LICENSES='+JSON.stringify(licenses)+';\n'+bundle+'\n})();'
new Function(js) // Fail the build on a broken module.
const style=read('src/style.css').replace(/url\(["']?(assets\/[a-zA-Z0-9.\-]+)["']?\)/g,(_,f)=>'url("'+inline(f)+'")')
const html=read('template.html')
  .replace('__VERSION__',version)
  .replace('assets/seal.svg',inline('assets/seal.svg'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+style+'\n</style>')
  .replace('<script type="module" src="main.js"></script>',()=>'<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/index.html',html)
console.log('Built dist/index.html · '+(Buffer.byteLength(html)/1024/1024).toFixed(2)+' MiB')
