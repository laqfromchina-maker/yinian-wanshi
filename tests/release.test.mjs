import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
const pkg=JSON.parse(read('package.json'))
const page=read('dist/index.html')

test('离线网页和仓库采用同一游戏版本、署名和许可证',()=>{
  assert.equal(pkg.license,'MIT')
  assert.ok(page.includes('<meta name="version" content="'+pkg.version+'">'))
  assert.ok(page.includes('<meta name="author" content="'+pkg.author+'">'))
  assert.ok(page.includes('由 GPT-6.3 Astra 辅助开发'))
  assert.ok(!page.includes('__VERSION__'))
  assert.match(read('LICENSE'),/^MIT License\n\nCopyright \(c\) \d{4} laqfromchina-maker/)
  for(const name of ['LICENSE','assets/LICENSE-remake.txt','assets/OFL-MaShanZheng.txt','assets/OFL-NotoSerif.txt']) {
    assert.ok(page.includes(JSON.stringify(read(name))),name+' missing from distribution')
  }
})

test('所有脚本、图片、字体和样式均已内嵌，离线包可以独立打开',()=>{
  assert.doesNotMatch(page,/<script[^>]*\bsrc=|<link[^>]*rel="stylesheet"|url\(["']?assets\//i)
  assert.equal((page.match(/data:image\/webp;base64,/g)||[]).length,2)
  assert.equal((page.match(/data:font\/woff;base64,/g)||[]).length,3)
  assert.ok(page.includes('data:image/svg+xml;base64,'))
})

test('下载文件名与版本号一致，发行说明和使用指南齐全',()=>{
  const tag='v'+pkg.version
  const notes=read('docs/RELEASE-'+tag+'.md')
  for(const name of ['README.md','README.en.md','docs/RELEASE-'+tag+'.md']){
    const text=read(name)
    assert.ok(text.includes('GPT-6.3 Astra'))
    assert.ok(text.includes('MIT'))
  }
  for(const filename of [pkg.name+'-'+tag+'.html',pkg.name+'-'+tag+'.zip','SHA256SUMS.txt']){
    assert.ok(notes.includes(filename),filename)
  }
})
