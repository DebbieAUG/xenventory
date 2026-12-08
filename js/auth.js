const loginBtn = document.getElementById("loginBtn");

if (loginBtn) {
    loginBtn.addEventListener("click", handleLogin);
    document.getElementById("password")?.addEventListener("keydown", event => {
        if (event.key === "Enter") handleLogin();
    });
}

async function handleLogin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    const errorBox = document.getElementById("error");
    loginBtn.disabled = true;
    loginBtn.innerText = "Signing in...";
    errorBox?.classList.add("hidden");

    try {
        const result = await login(username, password);
        if (!result.success) throw new Error(result.message || "Invalid username or password.");
        localStorage.setItem("username", result.username);
        localStorage.setItem("role", result.role);
        localStorage.setItem("xenventoryToken", result.token);
        window.location.href = "dashboard.html";
    } catch (error) {
        if (errorBox) {
            errorBox.innerText = error.message;
            errorBox.classList.remove("hidden");
        } else {
            alert(error.message);
        }
    } finally {
        loginBtn.disabled = false;
        loginBtn.innerText = "Login";
    }
}

if (window.location.pathname.includes("dashboard.html")) {
    if (!localStorage.getItem("username") || !localStorage.getItem("xenventoryToken")) {
        window.location.replace("index.html");
    }
}

const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        await logout();
        localStorage.removeItem("username");
        localStorage.removeItem("role");
        localStorage.removeItem("xenventoryToken");
        window.location.replace("index.html");
    });
}
