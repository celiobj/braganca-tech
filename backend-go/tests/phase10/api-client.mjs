export class APIClient {
  constructor(baseURL = process.env.PHASE10_BASE_URL ?? "http://127.0.0.1:18090") {
    this.baseURL = baseURL.replace(/\/$/, "");
    this.cookies = new Map();
    this.csrfToken = "";
  }

  async request(path, { method = "GET", body, csrf = false } = {}) {
    if (csrf && !this.csrfToken) {
      await this.fetchCSRF();
    }

    const headers = {};
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (csrf) {
      headers["X-XSRF-TOKEN"] = this.csrfToken;
    }
    if (this.cookies.size > 0) {
      headers.Cookie = [...this.cookies]
        .map(([name, value]) => `${name}=${value}`)
        .join("; ");
    }

    const response = await fetch(`${this.baseURL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [pair, ...attributes] = cookie.split(";");
      const separator = pair.indexOf("=");
      if (separator < 0) {
        continue;
      }
      const name = pair.slice(0, separator).trim();
      const value = pair.slice(separator + 1);
      if (value === "" || attributes.some((attribute) => /^\s*Max-Age=-1\s*$/i.test(attribute))) {
        this.cookies.delete(name);
      } else {
        this.cookies.set(name, value);
      }
    }

    const responseBody = response.status === 204 ? undefined : await response.json();
    return { status: response.status, body: responseBody, headers: response.headers };
  }

  async fetchCSRF() {
    const response = await this.request("/api/auth/csrf");
    if (response.status !== 200 || !response.body?.token) {
      throw new Error(`Could not obtain CSRF token (HTTP ${response.status})`);
    }
    this.csrfToken = response.body.token;
    return this.csrfToken;
  }

  async login(email, password) {
    await this.fetchCSRF();
    return this.request("/api/auth/login", {
      method: "POST",
      csrf: true,
      body: { email, password },
    });
  }

  async loginAsAdmin() {
    const email = process.env.PHASE10_ADMIN_EMAIL;
    const password = process.env.PHASE10_ADMIN_PASSWORD;
    if (!email || !password) {
      throw new Error("PHASE10_ADMIN_EMAIL and PHASE10_ADMIN_PASSWORD are required");
    }
    const response = await this.login(email, password);
    if (response.status !== 200) {
      throw new Error(`Admin login failed (HTTP ${response.status})`);
    }
    return response;
  }
}
