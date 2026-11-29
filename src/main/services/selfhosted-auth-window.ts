const STRINGS = {
  en: {
    title: "Sign in to Hydra",
    server: "Server URL",
    username: "Username",
    password: "Password",
    signIn: "Sign in",
    register: "Create account",
    working: "Please wait…",
    toggleRegister: "No account? Create one",
    toggleSignIn: "Already have an account? Sign in",
    fillAll: "Please fill in all fields.",
  },
  de: {
    title: "Bei Hydra anmelden",
    server: "Server-URL",
    username: "Benutzername",
    password: "Passwort",
    signIn: "Anmelden",
    register: "Konto erstellen",
    working: "Bitte warten…",
    toggleRegister: "Noch kein Konto? Erstellen",
    toggleSignIn: "Schon ein Konto? Anmelden",
    fillAll: "Bitte alle Felder ausfüllen.",
  },
} as const;

const CSS = `
  :root { color-scheme: dark; }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  body {
    background: #1c1c1c;
    color: #dedede;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 24px;
    font-size: 14px;
  }
  .card { width: 100%; max-width: 340px; }
  h1 { font-size: 1.05rem; font-weight: 600; margin-bottom: 18px; text-align: center; }
  label { display: block; font-size: 0.75rem; color: #9c9c9c; margin: 12px 0 4px; }
  input {
    width: 100%;
    background: #242424;
    border: 1px solid #3a3a3a;
    border-radius: 6px;
    color: #eee;
    padding: 8px 10px;
    font-size: 0.85rem;
    outline: none;
  }
  input:focus { border-color: #c48be0; }
  .actions { display: flex; flex-direction: column; gap: 8px; margin-top: 20px; }
  button.primary {
    background: #16b195;
    border: none;
    border-radius: 6px;
    color: #fff;
    font-weight: 600;
    padding: 10px;
    font-size: 0.85rem;
    cursor: pointer;
  }
  button.primary:disabled { opacity: 0.6; cursor: default; }
  button.link {
    background: none;
    border: none;
    color: #9c9c9c;
    font-size: 0.78rem;
    cursor: pointer;
    text-decoration: underline;
    padding: 4px;
  }
  .status { min-height: 18px; font-size: 0.78rem; margin-top: 12px; text-align: center; }
  .status.error { color: #ff7b72; }
  .status.info { color: #9c9c9c; }
`;

export function selfHostedAuthWindowHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>${CSS}</style>
</head>
<body>
  <div class="card">
    <h1 id="title"></h1>
    <label id="server-label" for="server"></label>
    <input id="server" type="url" autocomplete="url" spellcheck="false" />
    <label id="username-label" for="username"></label>
    <input id="username" type="text" autocomplete="username" spellcheck="false" />
    <label id="password-label" for="password"></label>
    <input id="password" type="password" autocomplete="current-password" />
    <div class="actions">
      <button class="primary" id="primary"></button>
      <button class="link" id="toggle"></button>
    </div>
    <div class="status" id="status"></div>
  </div>
  <script>
    const STRINGS = ${JSON.stringify(STRINGS)};
    const lang = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
    const t = STRINGS[lang];
    const mode = { register: false };

    const el = (id) => document.getElementById(id);

    function render() {
      el("title").textContent = t.title;
      el("server-label").textContent = t.server;
      el("username-label").textContent = t.username;
      el("password-label").textContent = t.password;
      el("primary").textContent = mode.register ? t.register : t.signIn;
      el("toggle").textContent = mode.register ? t.toggleSignIn : t.toggleRegister;
    }

    function setStatus(message, kind) {
      const status = el("status");
      status.textContent = message;
      status.className = "status " + (kind ?? "");
    }

    function setBusy(busy) {
      el("primary").disabled = busy;
      el("toggle").disabled = busy;
    }

    async function submit() {
      const server = el("server").value.trim();
      const username = el("username").value.trim();
      const password = el("password").value;

      if (!server || !username || !password) {
        setStatus(t.fillAll, "error");
        return;
      }

      setBusy(true);
      setStatus(t.working, "info");
      try {
        await window.electron.selfHostedAuthenticate(server, username, password, mode.register);
        window.electron.closeSelfHostedAuthWindow();
      } catch (err) {
        setStatus((err && err.message ? err.message : String(err)).replace(/^Error invoking remote method '[^']+': *(Error: *)?/, ""), "error");
      } finally {
        setBusy(false);
      }
    }

    el("primary").addEventListener("click", () => submit());
    el("toggle").addEventListener("click", () => {
      mode.register = !mode.register;
      setStatus("", "");
      render();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Enter") submit();
    });

    render();
    window.electron.getSelfHostedDefaults().then((defaults) => {
      if (defaults?.serverUrl) el("server").value = defaults.serverUrl;
      el("username").focus();
    });
  </script>
</body>
</html>`;
}
