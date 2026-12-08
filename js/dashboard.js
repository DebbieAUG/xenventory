document.addEventListener("DOMContentLoaded", init);

async function init() {
    const username = localStorage.getItem("username");
    const role = localStorage.getItem("role");
    if (!username || !localStorage.getItem("xenventoryToken")) {
        window.location.replace("index.html");
        return;
    }
    const loggedUser = document.getElementById("loggedUser");
    if (loggedUser) loggedUser.innerText = username;
    configureRole(role);

    try {
        await loadDashboard();
        await loadInventory();
        await populateInventoryDropdown();
        if (role === "Admin") await loadPendingRequests();
        await loadMyRequests();
        await loadReturns();
        await loadApprovedRequests();
    } catch (error) {
        alert(error.message);
    }
}
function configureRole(role) {
    document.querySelectorAll(".admin-only").forEach(el => {
        el.classList.toggle("hidden", role !== "Admin");
    });
    document.querySelectorAll(".user-only").forEach(el => {
        el.classList.remove("hidden");
    });
}
async function loadDashboard() {
    const dashboard = await getDashboard();
    const values = {
        cardInventory: dashboard.totalItems,
        cardAvailable: dashboard.availableQty,
        cardPending: dashboard.pending,
        cardApproved: dashboard.approved
    };
    Object.entries(values).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) element.innerText = value;
    });
}
