// 浏览器禁用站点数据时，访问 window.localStorage 本身就可能抛 SecurityError。
export function getStorage(win, name) {
  try {
    return win?.[name] ?? null;
  } catch {
    return null;
  }
}

export function readJson(storage, key, fallback) {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw == null) return fallback;
    const value = JSON.parse(raw);
    return value == null ? fallback : value;
  } catch {
    return fallback;
  }
}

export function writeJson(storage, key, value) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
