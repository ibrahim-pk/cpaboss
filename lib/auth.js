// Browser-only accounts stored in localStorage (no server).
// Passwords are saved as a salted SHA-256 hash, never as plain text. This is fine for a demo,
// but it is NOT real security: anyone with access to the browser can read/edit localStorage.
// For production, move register/login/profile to API routes with a database.
import { useEffect, useState } from "react";

const USERS_KEY = "cpaboss_users";
const SESSION_KEY = "cpaboss_session";
const EVENT = "auth-change";

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT)); // notify this tab (the "storage" event only reaches other tabs)
}

const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

function newSalt() {
  const bytes = new Uint8Array(16);
  if (window.crypto?.getRandomValues) window.crypto.getRandomValues(bytes);
  else bytes.forEach((_, i) => (bytes[i] = Math.floor(Math.random() * 256)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(salt, password) {
  const text = `${salt}:${password}`;
  if (window.crypto?.subtle) {
    const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // crypto.subtle only exists on https/localhost; simple fallback hash otherwise
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return `fnv-${(h >>> 0).toString(16)}`;
}

// Accounts created before salts were added used their email as the salt
const saltOf = (user) => user.salt ?? user.email;
const digits = (phone) => (phone || "").replace(/\D/g, "");
const normalizeEmail = (email) => email.trim().toLowerCase();
const publicUser = ({ name, email, phone, createdAt }) => ({ name, email, phone, createdAt });

// Finds a user by email, or by phone number (digits only, so formatting does not matter)
function findUser(users, identifier) {
  const id = identifier.trim();
  if (id.includes("@")) return users.find((u) => u.email === normalizeEmail(id));
  const d = digits(id);
  return d ? users.find((u) => digits(u.phone) === d) : undefined;
}

function assertUnique(users, { email, phone }, exceptEmail) {
  const others = users.filter((u) => u.email !== exceptEmail);
  if (others.some((u) => u.email === email)) throw new Error("An account with this email already exists.");
  if (others.some((u) => digits(u.phone) === digits(phone))) throw new Error("An account with this phone number already exists.");
}

export function getCurrentUser() {
  return read(SESSION_KEY, null);
}

export async function register({ name, phone, email, password }) {
  email = normalizeEmail(email);
  const users = read(USERS_KEY, []);
  assertUnique(users, { email, phone });
  const salt = newSalt();
  const user = {
    name: name.trim(),
    phone: phone.trim(),
    email,
    salt,
    passwordHash: await hashPassword(salt, password),
    createdAt: new Date().toISOString(),
  };
  saveUsers([...users, user]);
  write(SESSION_KEY, publicUser(user));
  return publicUser(user);
}

// `identifier` is an email address or a phone number
export async function login({ identifier, password }) {
  const user = findUser(read(USERS_KEY, []), identifier);
  if (!user || user.passwordHash !== (await hashPassword(saltOf(user), password))) {
    throw new Error("Incorrect email/phone or password.");
  }
  write(SESSION_KEY, publicUser(user));
  return publicUser(user);
}

// Updates the logged-in user's details. The password changes only when `newPassword` is given,
// and then `currentPassword` must be correct.
export async function updateProfile({ name, phone, email, currentPassword, newPassword }) {
  const session = getCurrentUser();
  const users = read(USERS_KEY, []);
  const index = session ? users.findIndex((u) => u.email === session.email) : -1;
  if (index === -1) throw new Error("Your session has expired. Please log in again.");

  const user = users[index];
  email = normalizeEmail(email);
  assertUnique(users, { email, phone }, user.email);

  let salt = saltOf(user); // keep the old salt so the existing hash stays valid if the email changes
  let passwordHash = user.passwordHash;
  if (newPassword) {
    if ((await hashPassword(salt, currentPassword || "")) !== user.passwordHash) {
      throw new Error("Current password is incorrect.");
    }
    salt = newSalt();
    passwordHash = await hashPassword(salt, newPassword);
  }

  const updated = { ...user, name: name.trim(), phone: phone.trim(), email, salt, passwordHash };
  users[index] = updated;
  saveUsers(users);
  write(SESSION_KEY, publicUser(updated));
  return publicUser(updated);
}

export function logout() {
  write(SESSION_KEY, null);
}

// Current logged-in user (null when logged out). `ready` is false until localStorage has been read,
// so the server render and first client render match.
export function useAuth() {
  const [state, setState] = useState({ user: null, ready: false });
  useEffect(() => {
    const sync = () => setState({ user: getCurrentUser(), ready: true });
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return state;
}
