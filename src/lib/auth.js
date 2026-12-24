// Customer accounts on the store backend (/api/auth), through the /backend proxy
import { fetchProfile, loginUser, logoutUser, registerUser } from "@/lib/store";

// The backend calls the customer "user"; the site calls them "customer"
const toCustomer = (user = {}) => ({
  id: user.id,
  name: user.name || "",
  email: user.email || "",
  phone: user.phone || "",
  createdAt: user.createdAt,
});

export async function registerCustomer(details) {
  const { token, user } = await registerUser(details);
  return { token, customer: toCustomer(user) };
}

export async function loginCustomer(credentials) {
  const { token, user } = await loginUser(credentials);
  return { token, customer: toCustomer(user) };
}

export async function fetchCurrentCustomer(token) {
  const { user } = await fetchProfile(token);
  return { customer: toCustomer(user) };
}

export const logoutCustomer = (token) => logoutUser(token);

// Where to go after signing in: only paths on this site, never another domain
export const safeNext = (next, fallback = "/account") =>
  typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : fallback;
