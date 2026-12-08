const API_URL = "https://script.google.com/macros/s/AKfycbyMO2kK1GPN5Xx8tgAwoeyEDq0wxG3gw4xIrdrfv5OWgqoxsow3Xg9krj-15KYWIMMw/exec";

async function apiRequest(payload, options = {}) {
    const isLogin = payload.action === "login";
    const token = localStorage.getItem("xenventoryToken");
    if (!isLogin && payload.action !== "logout" && !token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    const body = { ...payload };
    if (!isLogin && token) body.token = token;

    let response;
    let rawText;
    try {
        response = await fetch(API_URL, {
            method: "POST",
            body: JSON.stringify(body)
        });
        rawText = await response.text();
    } catch (error) {
        throw new Error("Unable to reach Xenventory. Check your internet connection and Apps Script deployment.");
    }

    let result;
    try {
        result = JSON.parse(rawText);
    } catch (error) {
        throw new Error("The server returned an unreadable response. Confirm the Apps Script web app deployment and access settings.");
    }

    if (!response.ok || result.success === false) {
        if (result.code === "AUTH_REQUIRED") {
            localStorage.removeItem("username");
            localStorage.removeItem("role");
            localStorage.removeItem("xenventoryToken");
            if (!window.location.pathname.endsWith("index.html")) window.location.href = "index.html";
        }
        if (options.allowFailure) return result;
        throw new Error(result.message || "The request could not be completed.");
    }
    return result;
}

async function login(username, password) {
    return apiRequest({ action: "login", username, password }, { allowFailure: true });
}
async function logout() {
    try { await apiRequest({ action: "logout" }); } catch (error) { /* local logout still proceeds */ }
}
async function getInventory() { return apiRequest({ action: "getInventory" }); }
async function addInventory(item) { return apiRequest({ action: "addInventory", ...item }); }
async function updateInventory(item) { return apiRequest({ action: "updateInventory", ...item }); }
async function createRequest(request) { return apiRequest({ action: "createRequest", ...request }); }
async function getPendingRequests() { return apiRequest({ action: "getPendingRequests" }); }
async function approveRequest(requestId) { return apiRequest({ action: "approveRequest", requestId }); }
async function rejectRequest(requestId) { return apiRequest({ action: "rejectRequest", requestId }); }
async function submitReturn(returnData) { return apiRequest({ action: "submitReturn", ...returnData }); }
async function getReturns() { return apiRequest({ action: "getReturns" }); }
async function getDashboard() { return apiRequest({ action: "getDashboard" }); }
async function exportSheet(sheet) { return apiRequest({ action: "exportSheet", sheet }); }
async function getUserRequests() { return apiRequest({ action: "getUserRequests" }); }
async function getApprovedRequests() { return apiRequest({ action: "getApprovedRequests" }); }

function downloadCSV(rows, filename) {
    if (!Array.isArray(rows)) throw new Error("No report data was returned.");
    const csvCell = value => {
        let text = value === null || value === undefined ? "" : String(value);
        // Prevent spreadsheet formula execution for untrusted cell values.
        if (/^[\\s]*[=+@\\-]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
    };
    const csv = rows.map(row => row.map(csvCell).join(",")).join("\\r\\n");
    const blob = new Blob(["\\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
}
