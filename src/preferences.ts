export function load(key: string) {
  try {
    return localStorage.getItem('eight-pings:' + key)
  } catch {
    return null
  }
}

export function save(key: string, value: string) {
  try {
    localStorage.setItem('eight-pings:' + key, value)
  } catch {
    /* Storage can be disabled. */
  }
}
