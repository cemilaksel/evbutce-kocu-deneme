import tr from './tr.json';

type Dictionary = Record<string, unknown>;

function resolveKey(obj: Dictionary, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Dictionary)) {
      current = (current as Dictionary)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const raw = resolveKey(tr as Dictionary, key);
  if (!raw) {
    return key;
  }
  if (!vars) {
    return raw;
  }
  return raw.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const val = vars[name];
    return val === undefined || val === null ? '' : String(val);
  });
}
