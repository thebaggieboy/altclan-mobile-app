import AsyncStorage from "@react-native-async-storage/async-storage";

const TTL_PREFIX = "ttl:";

export async function cacheSet(key: string, value: any, ttlSeconds = 60) {
  try {
    const payload = JSON.stringify(value);
    await AsyncStorage.setItem(key, payload);
    const expiresAt = Date.now() + ttlSeconds * 1000;
    await AsyncStorage.setItem(TTL_PREFIX + key, String(expiresAt));
  } catch (e) {
    // ignore
  }
}

export async function cacheGet(key: string) {
  try {
    const ttl = await AsyncStorage.getItem(TTL_PREFIX + key);
    if (ttl && Number(ttl) < Date.now()) {
      await AsyncStorage.removeItem(key);
      await AsyncStorage.removeItem(TTL_PREFIX + key);
      return null;
    }
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export async function cacheInvalidate(key: string) {
  try {
    await AsyncStorage.removeItem(key);
    await AsyncStorage.removeItem(TTL_PREFIX + key);
  } catch (e) {}
}
