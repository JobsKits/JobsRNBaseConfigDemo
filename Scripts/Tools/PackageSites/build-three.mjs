// 仅变更图形依赖时运行。浏览器直接读取随工程分发的离线库。
import {createRequire} from 'node:module';
import {readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

const dir = resolve(process.argv[2] || import.meta.dirname);
const require = createRequire(join(dir, 'package.json'));
const {build} = require('esbuild');
const three = join(dir, 'node_modules/three');
const read = file => readFileSync(join(three, file), 'utf8');
if (JSON.parse(read('package.json')).version !== '0.180.0') throw Error('升级前请核对 Three.js 版本和许可。');
const result = await build({
  stdin: {
    contents: `export {Scene,Group,OrthographicCamera,DirectionalLight,HemisphereLight,Shape,
      ExtrudeGeometry,Mesh,MeshStandardMaterial,Raycaster,Vector2,WebGLRenderer,
      PlaneGeometry,CylinderGeometry,TorusGeometry,CanvasTexture,SRGBColorSpace,
      MeshBasicMaterial,Vector3,Color,DoubleSide} from 'three';
      export {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';`,
    resolveDir: dir,
  },
  globalName: 'CatalogThree', bundle: true, minify: true, write: false, format: 'iife',
  target: 'es2020', legalComments: 'inline',
});
writeFileSync(new URL('../../../JobsByRNPackages/.官网/Three.js', import.meta.url),
  '/*! Three.js r180\n' + read('LICENSE') + '*/\n' + result.outputFiles[0].text);
