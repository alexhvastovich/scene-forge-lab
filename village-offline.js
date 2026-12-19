import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const html=await readFile('study.html','utf8')
const license=await readFile('node_modules/three/LICENSE','utf8')
const [tag,contents]=html.match(/<script type=module>([\s\S]+?)<\/script>/)
const js=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,minify:true,write:false})
await writeFile('Village.html',html.replace(tag,()=>'<script>/*'+license+'*/\n'+js.outputFiles[0].text+'</script>'))
