const key = 'turkey-rice:microphone-ready';
const pages = { 1: './mission.html', 2: './mission-2.html', 3: './mission-3.html', 4: './mission-4.html' };

export function missionPage(mission) {
  return pages[Number(mission)] || pages[1];
}

export function microphoneReady() {
  try { return sessionStorage.getItem(key) === '1'; } catch { return false; }
}

export function setMicrophoneReady() {
  try { sessionStorage.setItem(key, '1'); } catch { /* Storage is optional. */ }
}
