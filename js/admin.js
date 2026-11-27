(() => {
  const status = document.getElementById("status");
  const signIn = document.getElementById("sign-in");
  const manager = document.getElementById("manager");
  const list = document.getElementById("links");
  let clerk;
  let renderedUser = Symbol("not-rendered");

  async function api(path, options = {}) {
    const token = await clerk.session?.getToken();
    const response = await fetch(path, {
      ...options,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }

  async function refresh() {
    const data = await api("/api/links", { method: "GET" });
    list.replaceChildren();
    for (const [index, link] of data.links.entries()) {
      const item = document.createElement("li");
      const label = document.createElement("span");
      label.textContent = `${link.title} — ${link.href}`;
      const actions = document.createElement("span");
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => {
        const form = document.getElementById("link-form");
        form.elements.id.value = link.id;
        form.elements.title.value = link.title;
        form.elements.detail.value = link.detail || "";
        form.elements.href.value = link.href;
        form.elements.sortOrder.value = String((index + 1) * 10);
        form.querySelector("button[type=submit]").textContent = "Save changes";
        form.elements.title.focus();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", async () => {
        if (!window.confirm(`Delete “${link.title}”?`)) return;
        try { await api(`/api/links?id=${encodeURIComponent(link.id)}`, { method: "DELETE" }); await refresh(); }
        catch (error) { status.textContent = error.message; }
      });
      actions.append(edit, remove);
      item.append(label, actions);
      list.append(item);
    }
  }

  async function showUser(user) {
    const userState = user?.id || "signed-out";
    if (renderedUser === userState) return;
    renderedUser = userState;
    signIn.replaceChildren();
    if (!user) {
      manager.hidden = true;
      signIn.innerHTML = '<div id="clerk-sign-in"></div>';
      clerk.mountSignIn(document.getElementById("clerk-sign-in"));
      status.textContent = "Sign in with the administrator account.";
      return;
    }
    manager.hidden = false;
    clerk.mountUserButton(document.getElementById("user-button"));
    try { await refresh(); status.textContent = "Links loaded."; }
    catch (error) { status.textContent = error.message; }
  }

  async function init() {
    const configResponse = await fetch("/api/config", { cache: "no-store" });
    const config = await configResponse.json();
    if (!config.publishableKey) {
      status.textContent = "Admin sign-in is not configured for this deployment yet.";
      return;
    }
    const clerkDomain = atob(config.publishableKey.split("_")[2]).slice(0, -1);
    for (const path of ["/npm/@clerk/ui@1/dist/ui.browser.js", "/npm/@clerk/clerk-js@6/dist/clerk.browser.js"]) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `https://${clerkDomain}${path}`;
        script.crossOrigin = "anonymous";
        script.onload = resolve;
        script.onerror = () => reject(new Error("Could not load Clerk sign-in."));
        document.head.append(script);
      });
    }
    await window.Clerk.load({ ui: { ClerkUI: window.__internal_ClerkUICtor } });
    clerk = window.Clerk;
    clerk.addListener(({ user }) => showUser(user));
    await showUser(clerk.user);
  }

  document.getElementById("link-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = form.get("id");
    try {
      await api("/api/links", { method: id ? "PUT" : "POST", body: JSON.stringify({
        id: id || undefined, title: form.get("title"), detail: form.get("detail"), href: form.get("href"), sortOrder: Number(form.get("sortOrder")),
      }) });
      event.currentTarget.reset();
      event.currentTarget.elements.sortOrder.value = "100";
      event.currentTarget.querySelector("button[type=submit]").textContent = "Add link";
      await refresh();
      status.textContent = id ? "Link updated." : "Link added.";
    } catch (error) { status.textContent = error.message; }
  });

  init().catch((error) => { status.textContent = error.message; });
})();
