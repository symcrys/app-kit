// Whether a tool was started directly (node tools/x.ts, or its npm command) rather than imported.

import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** url: import.meta.url of the tool. npm commands are links, hence the real path of the started script. */
export function startedDirectly(url: string, script: string | undefined = process.argv[1]): boolean {
  if (!script) return false;
  try { return realpathSync(script) === fileURLToPath(url); } catch { return false; }
}
