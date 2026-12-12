// @ts-check
/** Focused tests for the Node.js that TypeScript starts the content mapper with. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');

require('ts-node').register({
    transpileOnly: true,
    skipProject: true,
    compilerOptions: {
        module: 'CommonJS',
        moduleResolution: 'node',
        ignoreDeprecations: '6.0'
    }
});
const { nodeDirectory } = require('./src/ts7/node');

/** @param {import('node:test').TestContext} t */
function workspace(t) {
    const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ts7-node-test-')));
    t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
    return directory;
}

/**
 * A runtime executable and a `node` shim that resolves to it, like Bun puts in front of PATH.
 * @param {string} directory
 * @param {string} name
 */
function shim(directory, name) {
    const runtime = path.join(directory, name);
    fs.writeFileSync(runtime, '');
    fs.chmodSync(runtime, 0o755);
    const shimDirectory = path.join(directory, `${name}-shim`);
    fs.mkdirSync(shimDirectory);
    fs.symlinkSync(runtime, path.join(shimDirectory, 'node'));
    return { runtime, shimDirectory };
}

test('skips the running runtime’s node shim for a real Node.js', (t) => {
    const directory = workspace(t);
    const { runtime, shimDirectory } = shim(directory, 'runtime');
    const nodeDirectoryPath = path.join(directory, 'node');
    fs.mkdirSync(nodeDirectoryPath);
    fs.symlinkSync(process.execPath, path.join(nodeDirectoryPath, 'node'));

    assert.equal(
        nodeDirectory(runtime, [shimDirectory, nodeDirectoryPath].join(path.delimiter)),
        nodeDirectoryPath
    );
});

test('keeps the Node.js running svelte-check first', () => {
    assert.equal(
        nodeDirectory(process.execPath, ['/elsewhere', '/another'].join(path.delimiter)),
        path.dirname(process.execPath)
    );
});

test('returns undefined when PATH only has the running runtime’s node shim', (t) => {
    const directory = workspace(t);
    const { runtime, shimDirectory } = shim(directory, 'runtime');
    assert.equal(nodeDirectory(runtime, shimDirectory), undefined);
});
