// auth.js — talks to the backend and runs the Sign In / Create Account popup.
// Exposes window.CineVaultAPI for app.js. If config.js has no API address, this file does
// nothing and the site behaves exactly like the plain static version.
(function () {
  "use strict";

  const BASE = String(window.CINEVAULT_API_URL || "").trim().replace(/\/+$/, "");
  const enabled = BASE !== "";
  const TOKEN_KEY = "cv_token";
  const USER_KEY = "cv_user";

  const listeners = [];
  let token = null;
  let user = null;

  if (!enabled) {
    window.CineVaultAPI = { enabled: false, isLoggedIn: () => false, getUser: () => null, onAuthChange() {} };
    return;
  }

  try {
    token = localStorage.getItem(TOKEN_KEY);
    user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch (e) { /* storage blocked or corrupted: start signed out */ }
  if (!token || !user) { token = null; user = null; }

  const $ = (id) => document.getElementById(id);
  const toast = (msg, type) => { if (typeof window.showToast === "function") window.showToast(msg, type); };

  function setSession(newToken, newUser) {
    token = newToken;
    user = newUser;
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    } catch (e) { /* ignore */ }
    paintNav();
    listeners.forEach((fn) => { try { fn(user); } catch (err) { console.error(err); } });
  }

  // One place for every call to the server. Resolves with the "data" part of the reply, or
  // throws an Error whose message is safe to show to the user.
  async function request(method, path, body, { timeout = 60000 } = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(BASE + path, {
        method,
        headers: {
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
      let json = null;
      try { json = await res.json(); } catch (e) { /* not JSON */ }
      if (!res.ok || !json || json.success === false) {
        const err = new Error((json && json.message) || `Something went wrong (${res.status}).`);
        err.status = res.status;
        // Token expired or account removed: sign out quietly so the UI matches reality.
        if (res.status === 401 && token && !path.startsWith("/api/auth/login") && !path.startsWith("/api/auth/register")) {
          setSession(null, null);
        }
        throw err;
      }
      return json.data;
    } catch (err) {
      if (err.status) throw err;
      const netErr = new Error(
        err.name === "AbortError"
          ? "The server took too long to answer. It may be waking up — please try again."
          : "Can't reach the server right now. Please try again in a moment."
      );
      netErr.network = true;
      throw netErr;
    } finally {
      clearTimeout(timer);
    }
  }

  // ── Navbar button ──
  function paintNav() {
    const btn = $("authNavBtn");
    if (!btn) return;
    btn.style.display = "inline-flex";
    $("authNavLabel").textContent = user ? user.name.split(" ")[0] : "Sign In";
  }

  // ── Popup ──
  let mode = "login"; // "login" | "register"

  function setMode(next) {
    mode = next;
    document.querySelectorAll(".auth-tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === mode));
    $("authNameGroup").style.display = mode === "register" ? "" : "none";
    $("authSubmit").textContent = mode === "register" ? "Create Account" : "Sign In";
    $("authPassword").setAttribute("autocomplete", mode === "register" ? "new-password" : "current-password");
    $("authHint").textContent = mode === "register" ? "At least 8 characters." : "";
    $("authError").textContent = "";
  }

  function openAuth() {
    const signedIn = !!user;
    $("authFormView").style.display = signedIn ? "none" : "";
    $("authAccountView").style.display = signedIn ? "" : "none";
    if (signedIn) {
      $("authAccName").textContent = user.name;
      $("authAccEmail").textContent = user.email;
      $("authAvatar").textContent = user.name.trim().charAt(0).toUpperCase();
    } else {
      setMode("login");
    }
    $("authOverlay").classList.add("open");
    document.body.style.overflow = "hidden";
    if (!signedIn) setTimeout(() => $("authEmail").focus(), 50);
  }

  function closeAuth() {
    if (!$("authOverlay").classList.contains("open")) return;
    $("authOverlay").classList.remove("open");
    document.body.style.overflow = "";
    $("authPassword").value = "";
  }

  async function submitAuth(e) {
    e.preventDefault();
    const name = $("authName").value.trim();
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    const error = (msg) => { $("authError").textContent = msg; };

    if (mode === "register" && name.length < 2) return error("Please enter your name.");
    if (!email) return error("Please enter your email.");
    if (!password) return error("Please enter your password.");
    if (mode === "register" && password.length < 8) return error("Password must be at least 8 characters.");

    const btn = $("authSubmit");
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Please wait…";
    error("");
    try {
      const body = mode === "register" ? { name, email, password } : { email, password };
      const data = await request("POST", "/api/auth/" + mode, body);
      setSession(data.token, data.user);
      closeAuth();
      $("authForm").reset();
      toast(mode === "register" ? `Welcome, ${data.user.name.split(" ")[0]}!` : `Welcome back, ${data.user.name.split(" ")[0]}!`, "success");
    } catch (err) {
      error(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  function bindUi() {
    $("authNavBtn").addEventListener("click", openAuth);
    $("authClose").addEventListener("click", closeAuth);
    $("authOverlay").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeAuth(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAuth(); });
    document.querySelectorAll(".auth-tab").forEach((t) => t.addEventListener("click", () => setMode(t.dataset.tab)));
    $("authForm").addEventListener("submit", submitAuth);
    $("authSignOut").addEventListener("click", () => {
      setSession(null, null);
      closeAuth();
      toast("Signed out.", "info");
    });
    paintNav();

    // If we were already signed in, quietly confirm the session is still valid.
    if (token) request("GET", "/api/auth/me").catch(() => {});
  }

  window.CineVaultAPI = {
    enabled: true,
    isLoggedIn: () => !!token,
    getUser: () => user,
    request,
    onAuthChange: (fn) => listeners.push(fn),
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindUi);
  else bindUi();
})();
