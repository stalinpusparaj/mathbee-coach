import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, statSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';

/** Art used only by the Advance tier: builds that do not offer the tier leave it out. */
const ADVANCE_ART = /^(world_a\d+|adv_\w+|honey_\w+|elephant|bear|peacock)\.webp$/;
const withAdvance = () => (process.env.VITE_TIERS ?? '').split(',').includes('advance');

function tierArtPlugin(): Plugin {
  let out = '';
  return {
    name: 'number-garden-tier-art',
    apply: 'build',
    configResolved(c) { out = join(c.root, c.build.outDir); },
    closeBundle() {
      const dir = join(out, 'assets', 'generated');
      if (withAdvance() || !existsSync(dir)) return;
      for (const f of readdirSync(dir)) if (ADVANCE_ART.test(f)) rmSync(join(dir, f));
    },
  };
}

/**
 * Emits /sw.js after bundling with a precache list of every emitted file plus the
 * public folder, and a build id derived from their contents. A changed build id makes
 * the browser install a new worker, which waits until the app asks it to take over.
 */
function serviceWorkerPlugin(): Plugin {
  return {
    name: 'mathbee-service-worker',
    apply: 'build',
    generateBundle(_opts, bundle) {
      const files = new Set<string>(['/', '/index.html']);
      for (const name of Object.keys(bundle)) files.add('/' + name);
      const publicDir = join(process.cwd(), 'public');
      const walk = (dir: string) => {
        for (const entry of readdirSync(dir)) {
          const full = join(dir, entry);
          if (statSync(full).isDirectory()) walk(full);
          else if (!entry.startsWith('.') && (withAdvance() || !ADVANCE_ART.test(entry))) files.add('/' + relative(publicDir, full).split('\\').join('/'));
        }
      };
      walk(publicDir);
      const hash = createHash('sha256');
      for (const [name, chunk] of Object.entries(bundle)) {
        hash.update(name);
        hash.update(chunk.type === 'chunk' ? chunk.code : String(chunk.source).length.toString());
      }
      const buildId = hash.digest('hex').slice(0, 12);
      const template = readFileSync(join(process.cwd(), 'src', 'sw', 'sw-template.js'), 'utf8');
      const code = template
        .replace('__BUILD_ID__', buildId)
        .replace('__PRECACHE__', JSON.stringify([...files].sort()));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: code });
    },
  };
}

/**
 * Android bundle: drops the web-app manifest and favicon links (the APK has its own icon and the
 * links would point outside /web/) from index.html.
 */
function androidHtmlPlugin(): Plugin {
  return {
    name: 'mathbee-android-html',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(/\s*<link rel="(?:manifest|icon)"[^>]*>/g, '');
    },
  };
}

/**
 * `vite build --mode artifact` builds the claude.ai Artifact version: relative paths,
 * no service worker (the Artifact viewer does not support them), output in dist-artifact/.
 *
 * `vite build --mode android` builds the bundle packed into the Android app, served from
 * https://appassets.androidplatform.net/web/ : base /web/, no service worker (the APK holds every
 * file), output in dist-android/. Test hooks (?e2e, ?gallery) are compiled out unless VITE_E2E=1.
 */
export default defineConfig(({ mode }) => {
  const android = mode === 'android';
  const artifact = mode === 'artifact';
  return {
    base: artifact ? './' : android ? '/web/' : '/',
    plugins: [react(), tierArtPlugin(), ...(artifact ? [] : android ? [androidHtmlPlugin()] : [serviceWorkerPlugin()])],
    build: { target: 'es2020', sourcemap: false, outDir: artifact ? 'dist-artifact' : android ? 'dist-android' : 'dist' },
  };
});
