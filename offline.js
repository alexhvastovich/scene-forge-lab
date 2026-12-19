import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const html=await readFile('index.html','utf8')
const license=await readFile('node_modules/three/LICENSE','utf8')
const js=await build({entryPoints:['harness.js'],bundle:true,minify:true,write:false})
await writeFile('Riverlight.html',html.replace(/<script type="module" src="\.\/harness.js"><\/script>/,()=>'<script>/*'+license+'*/\n'+js.outputFiles[0].text+'</script>'))
