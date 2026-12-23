import { isAbsolute, win32 } from 'node:path';
import { pathToFileURL } from 'node:url';

export function echoModuleUrl(specifier, base) {
  if (isAbsolute(specifier)) return pathToFileURL(specifier);
  if (win32.isAbsolute(specifier)) return pathToFileURL(specifier, { windows: true });
  return new URL(specifier, base);
}
