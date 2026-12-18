// "Report a problem" in Settings: a GitHub issue page filled in with the user's text and the app's version. The page
// opens in the user's browser and nothing is sent until they press Submit there. No file, chat or log content is added.
const NEW_ISSUE = 'https://github.com/osimxon-dev/team-house/issues/new';
const MAX_TEXT = 2000;

export function bugReportUrl(
  title: string,
  text: string,
  info: { version: string; platform: string; electron: string },
): string {
  const body = [
    text.trim().slice(0, MAX_TEXT),
    '',
    '---',
    `TeamHouse ${info.version} · ${info.platform} · Electron ${info.electron}`,
  ].join('\n');
  return `${NEW_ISSUE}?${new URLSearchParams({ title: title.trim().slice(0, 120), body, labels: 'bug' })}`;
}
