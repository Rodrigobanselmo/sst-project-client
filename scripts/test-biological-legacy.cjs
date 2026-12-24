// Exercises the real form and shared save contract without authentication, browser state or database writes.
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
(async () => {
  const outfile = path.join(os.tmpdir(), 'sst-biological-legacy-suite.cjs');
  await esbuild.build({
    absWorkingDir: root,
    stdin: {
      contents:
        'import "./src/core/utils/biological-legacy-activities.spec.ts"; import "./src/components/organisms/modals/ModalAddActivity/components/ActivityForm/BiologicalAnnex14Form.spec.tsx";',
      resolveDir: root,
    },
    outfile,
    bundle: true,
    platform: 'node',
    packages: 'external',
    jsx: 'automatic',
    plugins: [
      {
        name: 'isolated-company-context',
        setup(build) {
          build.onResolve({ filter: /^core\/services\/apiClient$/ }, () => ({
            path: 'api', namespace: 'isolated-api',
          }));
          build.onLoad({ filter: /.*/, namespace: 'isolated-api' }, () => ({
            contents: 'export const api = { get: async () => { throw new Error("Unexpected API call in isolated form test"); } };',
            loader: 'js',
          }));
          build.onResolve({ filter: /^core\/hooks\/useGetCompanyId$/ }, () => ({
            path: 'company',
            namespace: 'test-context',
          }));
          build.onLoad({ filter: /.*/, namespace: 'test-context' }, () => ({
            contents:
              'export const useGetCompanyId = () => ({ companyId: "isolated-local-test" });',
            loader: 'js',
          }));
        },
      },
    ],
  });
  execFileSync(process.execPath, [outfile], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, NODE_PATH: path.join(root, 'node_modules') },
  });
})().catch(() => {
  process.exitCode = 1;
});
