declare const __APP_VERSION__: string;
declare const __BUILD_TIME__: string;
declare const __COMMIT_SHA__: string;
declare const __BRANCH__: string;

export interface BuildInfo {
  version: string;
  buildTimeIso: string;
  commitSha: string;
  branch: string;
  isLocal: boolean;
}

export const BUILD_INFO: BuildInfo = {
  version: __APP_VERSION__,
  buildTimeIso: __BUILD_TIME__,
  commitSha: __COMMIT_SHA__,
  branch: __BRANCH__,
  isLocal: __COMMIT_SHA__ === 'local',
};

export function formatBuildTime(iso: string): string {
  return new Date(iso).toLocaleString('tr-TR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}
