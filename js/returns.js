async function loadReturns() {
    const returns = await getReturns();
    renderReturns(returns);
}
function renderReturns(returns) {
    const section = document.getElementById("returnsSection");
    if (!section) return;
    if (!returns || !returns.length) {
        section.innerHTML = '<div class="text-center py-8 text-gray-500">No returns recorded.</div>';
        return;
    }
    let html = `<table class="min-w-full"><thead><tr class="bg-slate-200">
        <th class="text-left p-3">Return ID</th><th>Request ID</th><th>Item ID</th>
        <th>Qty</th><th>Comment</th><th>Returned By</th><th>Date</th>
        </tr></thead><tbody>`;
    returns.forEach(r => {
        html += `<tr class="border-b hover:bg-slate-50">
            <td class="p-3">${escapeHTML(r["Return ID"])}</td>
            <td>${escapeHTML(r["Request ID"])}</td><td>${escapeHTML(r["Item ID"])}</td>
            <td>${escapeHTML(r.Qty)}</td><td>${escapeHTML(r.Comment)}</td>
            <td>${escapeHTML(r["Returned By"])}</td><td>${escapeHTML(formatDate(r.Date))}</td>
        </tr>`;
    });
    section.innerHTML = html + "</tbody></table>";
}
async function loadApprovedRequests() {
    const requests = await getApprovedRequests();
    populateReturnDropdown(requests);
}
function populateReturnDropdown(requests) {
    const select = document.getElementById("returnRequest");
    if (!select) return;
    select.innerHTML = '<option value="">Select Approved Request</option>';
    requests.forEach(r => {
        const option = document.createElement("option");
        option.value = r["Request ID"];
        option.dataset.item = r["Item ID"];
        option.dataset.qty = r.Qty;
        option.textContent = `${r["Request ID"]} - ${r["Item Name"]} (full return: ${r.Qty})`;
        select.appendChild(option);
    });
    updateReturnQuantity();
}
const returnRequestSelect = document.getElementById("returnRequest");
if (returnRequestSelect) returnRequestSelect.addEventListener("change", updateReturnQuantity);
function updateReturnQuantity() {
    const select = document.getElementById("returnRequest");
    const qty = document.getElementById("returnQty");
    if (!select || !qty) return;
    const option = select.options[select.selectedIndex];
    qty.value = option?.dataset?.qty || "";
    qty.readOnly = true;
}
const submitReturnButton = document.getElementById("submitReturn");
if (submitReturnButton) submitReturnButton.addEventListener("click", submitReturnItem);

async function submitReturnItem() {
    const select = document.getElementById("returnRequest");
    if (!select.value) return alert("Select an approved request.");
    const option = select.options[select.selectedIndex];
    const returnQty = document.getElementById("returnQty").value;
    if (Number(returnQty) !== Number(option.dataset.qty)) {
        return alert("Only full returns are permitted. The quantity must match the approved request.");
    }
    submitReturnButton.disabled = true;
    submitReturnButton.innerText = "Recording...";
    try {
        await submitReturn({
            requestId: select.value,
            itemId: option.dataset.item,
            qty: returnQty,
            comment: document.getElementById("returnComment").value,
            date: new Date().toISOString().slice(0, 10)
        });
        clearReturnForm();
        await Promise.all([loadReturns(), loadApprovedRequests(), loadInventory(), populateInventoryDropdown(), loadDashboard(), loadMyRequests()]);
        alert("Full return recorded successfully.");
    } catch (error) {
        alert(error.message);
    } finally {
        submitReturnButton.disabled = false;
        submitReturnButton.innerText = "Submit Return";
    }
}
function clearReturnForm() {
    document.getElementById("returnRequest").selectedIndex = 0;
    document.getElementById("returnQty").value = "";
    document.getElementById("returnComment").value = "";
}
