import * as fs from 'fs';
import * as path from 'path';

/**
 * The directory of the Node.js that TypeScript starts the content mapper with. The mapper's
 * package.json runs it with `node`, and under Bun the first `node` on PATH can be Bun's own shim,
 * which the mapper cannot run on. Prefer the Node.js running svelte-check, then the first real
 * Node.js on PATH.
 */
export function nodeDirectory(execPath: string, pathValue: string): string | undefined {
    if (path.basename(execPath).toLowerCase().startsWith('node')) {
        return path.dirname(execPath);
    }
    let runtime: string;
    try {
        runtime = fs.realpathSync(execPath);
    } catch {
        runtime = execPath;
    }
    for (const directory of pathValue.split(path.delimiter)) {
        if (!directory) {
            continue;
        }
        for (const name of process.platform === 'win32' ? ['node.exe'] : ['node']) {
            const candidate = path.join(directory, name);
            try {
                fs.accessSync(candidate, fs.constants.X_OK);
                // A `node` that resolves to the running runtime is a shim (Bun's), not Node.js.
                if (fs.realpathSync(candidate) === runtime) {
                    continue;
                }
                return directory;
            } catch {
                // No usable node here.
            }
        }
    }
    return undefined;
}
