import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const PURE_SHA_PATH = path.join(ROOT, 'src', 'bus', 'sha256-pure.js');

const swapCryptoPlugin = {
  name: 'swap-node-crypto-with-pure-js',
  setup(build) {
    build.onResolve({ filter: /sha256-node\.js$/ }, () => ({ path: PURE_SHA_PATH }));
    build.onResolve({ filter: /^node:crypto$/ }, () => ({ path: PURE_SHA_PATH }));
  },
};

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function build() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'browser', 'app.js')],
    bundle: true,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    minify: false,
    outfile: path.join(DIST_DIR, 'app.js'),
    plugins: [swapCryptoPlugin],
    define: {
      'process.env.GEMINI_API_KEY': '""',
      'process.env.TWILIO_AUTH_TOKEN': '""',
    },
  });

  copyDir(PUBLIC_DIR, DIST_DIR);

  const builtJs = fs.readFileSync(path.join(DIST_DIR, 'app.js'), 'utf8');
  if (builtJs.includes('node:crypto')) {
    throw new Error('Static bundle must not reference node:crypto');
  }
  console.log(`Built static bundle -> dist/app.js (${Buffer.byteLength(builtJs, 'utf8')} bytes)`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
