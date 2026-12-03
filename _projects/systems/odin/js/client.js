// Asks the backend for a signed-in visitor's own data: the demo runs, and for an Admin every
// account. Unlike content.js these requests carry the login cookie, so they use the template's
// fetchOptions from assets/js/api/config.js, which the page hands in.

// How long a request waits for the backend before it gives up.
const DEFAULT_TIME_LIMIT_MS = 10000;

// `baseUrl` is pythonURI and `fetchOptions` the template's shared options, both from config.js.
// Each request resolves to { status, body }: status 0 when the backend could not be reached, and
// body null when the answer was not JSON. It never rejects, so a page can show every outcome.
export function createClient({ baseUrl, fetchOptions, fetch = globalThis.fetch, timeLimitMs = DEFAULT_TIME_LIMIT_MS }) {
  async function request(method, path, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeLimitMs);
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        ...fetchOptions,
        cache: 'no-store',
        method,
        signal: controller.signal,
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      });
      let answer = null;
      try {
        answer = await response.json();
      } catch {
        answer = null;
      }
      return { status: response.status, body: answer };
    } catch {
      return { status: 0, body: null };
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body ?? {}),
    put: (path, body) => request('PUT', path, body ?? {}),
    remove: (path) => request('DELETE', path),
  };
}
