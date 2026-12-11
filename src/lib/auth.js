// Customer accounts on the BarCraft backend (/barcraft/api/customer)
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE || "https://api.barcraftmixer.com/barcraft/api"
).replace(/\/$/, "");

async function request(path, { method = "GET", body, token } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw Object.assign(new Error("Couldn't reach BarCraft. Check your connection and try again."), { status: 0 });
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) {
    throw Object.assign(new Error(data.message || "Something went wrong. Please try again."), {
      status: response.status,
    });
  }
  return data;
}

export const registerCustomer = (details) =>
  request("/customer/register", { method: "POST", body: details });

export const loginCustomer = (credentials) =>
  request("/customer/login", { method: "POST", body: credentials });

export const fetchCurrentCustomer = (token) => request("/customer/me", { token });

// Where to go after signing in: only paths on this site, never another domain
export const safeNext = (next, fallback = "/account") =>
  typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : fallback;
