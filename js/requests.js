const submitBtn = document.getElementById("submitRequest");
if (submitBtn) submitBtn.addEventListener("click", submitNewRequest);

async function loadPendingRequests() {
    const section = document.getElementById("pendingRequestsSection");
    if (!section || localStorage.getItem("role") !== "Admin") return;
    const requests = await getPendingRequests();
    renderPendingRequests(requests);
}
async function loadMyRequests() {
    const requests = await getUserRequests();
    renderMyRequests(requests);
}
async function submitNewRequest() {
    const item = document.getElementById("requestItem");
    const qty = document.getElementById("requestQty");
    const purpose = document.getElementById("requestPurpose");
    const customer = document.getElementById("requestCustomer");
    if (!item.value) return alert("Please select an item.");
    if (!Number.isInteger(Number(qty.value)) || Number(qty.value) <= 0) return alert("Quantity must be a positive whole number.");
    if (!purpose.value.trim()) return alert("Purpose is required.");

    submitBtn.disabled = true;
    submitBtn.innerText = "Submitting...";
    try {
        await createRequest({
            itemId: item.value,
            itemName: item.options[item.selectedIndex].dataset.name,
            qty: qty.value,
            purpose: purpose.value.trim(),
            customer: customer.value,
            date: new Date().toISOString().slice(0, 10)
        });
        clearRequestForm();
        await Promise.all([loadDashboard(), loadPendingRequests(), loadMyRequests()]);
        alert("Request submitted successfully.");
    } catch (error) {
        alert(error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = "Submit";
    }
}
function clearRequestForm() {
    document.getElementById("requestItem").selectedIndex = 0;
    document.getElementById("requestQty").value = "";
    document.getElementById("requestPurpose").value = "";
    document.getElementById("requestCustomer").value = "";
}
function renderPendingRequests(requests) {
    const section = document.getElementById("pendingRequestsSection");
    if (!section) return;
    if (!requests.length) {
        section.innerHTML = '<div class="text-center py-8 text-gray-500">No pending requests.</div>';
        return;
    }
    let html = `<table class="min-w-full"><thead><tr class="bg-slate-200">
        <th class="text-left p-3">User</th><th>Item</th><th>Qty</th><th>Purpose</th>
        <th>Customer</th><th>Date</th><th>Action</th></tr></thead><tbody>`;
    requests.forEach(r => {
        const id = escapeHTML(r["Request ID"]);
        html += `<tr class="border-b hover:bg-slate-50">
            <td class="p-3">${escapeHTML(r.User)}</td><td>${escapeHTML(r["Item Name"])}</td>
            <td>${escapeHTML(r.Qty)}</td><td>${escapeHTML(r.Purpose)}</td>
            <td>${escapeHTML(r.Customer)}</td><td>${escapeHTML(formatDate(r.Date))}</td>
            <td class="space-x-2">
              <button data-action="approve" data-id="${id}" class="bg-green-600 text-white px-3 py-1 rounded">Approve</button>
              <button data-action="reject" data-id="${id}" class="bg-red-600 text-white px-3 py-1 rounded">Reject</button>
            </td></tr>`;
    });
    section.innerHTML = html + "</tbody></table>";
    section.querySelectorAll("button[data-action]").forEach(button => {
        button.addEventListener("click", () => handleRequestDecision(button.dataset.action, button.dataset.id, button));
    });
}
function renderMyRequests(requests) {
    const section = document.getElementById("myRequestsSection");
    if (!section) return;
    if (!requests.length) {
        section.innerHTML = '<div class="text-center py-8 text-gray-500">You have not requested any items yet.</div>';
        return;
    }
    let html = `<table class="min-w-full"><thead><tr class="bg-slate-200">
        <th class="text-left p-3">Request ID</th><th>Item</th><th>Qty</th>
        <th>Purpose</th><th>Status</th><th>Date</th></tr></thead><tbody>`;
    requests.forEach(r => {
        html += `<tr class="border-b"><td class="p-3">${escapeHTML(r["Request ID"])}</td>
        <td>${escapeHTML(r["Item Name"])}</td><td>${escapeHTML(r.Qty)}</td>
        <td>${escapeHTML(r.Purpose)}</td><td>${getStatusBadge(r.Status)}</td>
        <td>${escapeHTML(formatDate(r.Date))}</td></tr>`;
    });
    section.innerHTML = html + "</tbody></table>";
}
function getStatusBadge(status) {
    const safe = escapeHTML(status);
    const classes = {
        Pending: "bg-yellow-100 text-yellow-700",
        Approved: "bg-green-100 text-green-700",
        Rejected: "bg-red-100 text-red-700",
        Returned: "bg-blue-100 text-blue-700"
    };
    return `<span class="${classes[status] || "bg-gray-100 text-gray-700"} px-3 py-1 rounded-full text-sm">${safe}</span>`;
}
async function handleRequestDecision(action, requestId, button) {
    if (!confirm(`${action === "approve" ? "Approve" : "Reject"} request ${requestId}?`)) return;
    button.disabled = true;
    try {
        if (action === "approve") await approveRequest(requestId);
        else await rejectRequest(requestId);
        await Promise.all([loadDashboard(), loadInventory(), populateInventoryDropdown(), loadPendingRequests(), loadMyRequests()]);
    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
    }
}
async function approve(requestId) { return handleRequestDecision("approve", requestId, { disabled: false }); }
async function reject(requestId) { return handleRequestDecision("reject", requestId, { disabled: false }); }
