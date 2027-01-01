import { readFileSync, writeFileSync } from 'node:fs'

const read = (file) => readFileSync('dist/' + file, 'utf8')
let page = read('index.html')
const script = /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/
const style = /<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/
if (!script.test(page) || !style.test(page)) throw new Error('Missing Vite entry assets')
page = page.replace(script, (_, path) => {
  const code = read(path)
  if (/<\/script/i.test(code)) throw new Error('Cannot safely inline the script')
  return '<script type="module">' + code + '</script>'
})
page = page.replace(style, (_, path) => {
  const css = read(path).replace(/url\((?:\.\/)?([\w.-]+\.woff2)\)/g, (_, font) => {
    const data = readFileSync('dist/assets/' + font).toString('base64')
    return 'url(data:font/woff2;base64,' + data + ')'
  })
  if (/url\((?!data:)|<\/style/i.test(css)) throw new Error('Unexpected stylesheet content')
  return '<style>' + css + '</style>'
})
if (/<(?:script|link) [^>]*(?:src|href)="\.\/assets\//.test(page)) {
  throw new Error('External assets remain')
}
const notices = read('third-party-notices.txt').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
writeFileSync(
  'dist/eight-pings.html',
  page.replace('</body>', () => '<pre hidden>' + notices + '</pre></body>'),
)
