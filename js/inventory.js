let editingItemId = null;

const modal = document.getElementById("addModal");
const addBtn = document.getElementById("showAdd");
const closeBtn = document.getElementById("closeModal");
const closeBtnSecondary = document.getElementById("closeModalSecondary");

if (addBtn) addBtn.onclick = openAddModal;
if (closeBtn) closeBtn.onclick = closeAddModal;
if (closeBtnSecondary) closeBtnSecondary.onclick = closeAddModal;

function openAddModal() {
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.classList.add("flex");
}
function closeAddModal() {
    if (!modal) return;
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    clearInventoryForm();
    editingItemId = null;
    const saveButton = document.getElementById("saveInventory");
    if (saveButton) saveButton.innerText = "Save Item";
}
async function loadInventory() {
    const inventory = await getInventory();
    renderInventoryTable(inventory);
}
async function populateInventoryDropdown() {
    const inventory = await getInventory();
    const select = document.getElementById("requestItem");
    if (!select) return;
    select.innerHTML = '<option value="">Select Item</option>';
    inventory.filter(item => Number(item["Available Qty"]) > 0).forEach(item => {
        const option = document.createElement("option");
        option.value = item["Item ID"];
        option.dataset.name = item["Item Name"];
        option.textContent = `${item["Item Name"]} (${item["Available Qty"]} available)`;
        select.appendChild(option);
    });
}
function renderInventoryTable(inventory) {
    const section = document.getElementById("inventorySection");
    if (!section) return;
    if (!inventory.length) {
        section.innerHTML = '<p class="text-center py-8 text-gray-500">No inventory items found.</p>';
        return;
    }
    const isAdmin = localStorage.getItem("role") === "Admin";
    let html = `<table class="min-w-full border-collapse">
        <thead><tr class="bg-slate-200">
            <th class="text-left p-3">ID</th><th class="text-left">Item</th>
            <th class="text-left">Procured</th><th class="text-left">Available Qty</th>
            <th class="text-left">Customer</th><th class="text-left">Purchase Date</th>
            <th class="text-left">Cost / Unit</th><th class="text-left">Original Total Cost</th>
            ${isAdmin ? '<th class="text-center">Action</th>' : ''}
        </tr></thead><tbody>`;
    inventory.forEach(item => {
        html += `<tr class="border-b hover:bg-slate-50">
            <td class="p-3">${escapeHTML(item["Item ID"])}</td>
            <td>${escapeHTML(item["Item Name"])}</td>
            <td>${escapeHTML(item["Procured"])}</td>
            <td>${escapeHTML(item["Available Qty"])}</td>
            <td>${escapeHTML(item["Customer"])}</td>
            <td>${escapeHTML(formatDate(item["Purchase Date"]))}</td>
            <td>${escapeHTML(formatCurrency(item["Cost Per Unit"]))}</td>
            <td>${escapeHTML(formatCurrency(item["Total Cost"]))}</td>
            ${isAdmin ? `<td class="text-center"><button data-edit-id="${escapeHTML(item["Item ID"])}" class="edit-inventory bg-amber-500 hover:bg-amber-600 text-white px-3 py-1 rounded">Edit</button></td>` : ''}
        </tr>`;
    });
    html += "</tbody></table>";
    section.innerHTML = html;
    section.querySelectorAll(".edit-inventory").forEach(button => {
        button.addEventListener("click", () => editInventory(button.dataset.editId));
    });
}
async function editInventory(itemId) {
    try {
        const inventory = await getInventory();
        const item = inventory.find(row => String(row["Item ID"]) === String(itemId));
        if (!item) throw new Error("Inventory item not found.");
        editingItemId = itemId;
        document.getElementById("itemName").value = item["Item Name"] || "";
        document.getElementById("procured").value = item["Procured"] || "";
        document.getElementById("qty").value = item["Available Qty"] ?? "";
        document.getElementById("customer").value = item["Customer"] || "";
        document.getElementById("purchaseDate").value = toDateInputValue(item["Purchase Date"]);
        document.getElementById("remarks").value = item["Remarks"] || "";
        document.getElementById("cost").value = item["Cost Per Unit"] ?? "";
        document.getElementById("saveInventory").innerText = "Update Item";
        openAddModal();
    } catch (error) { alert(error.message); }
}
function toDateInputValue(value) {
    if (!value) return "";
    const text = String(value);
    if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

const saveInventoryButton = document.getElementById("saveInventory");
if (saveInventoryButton) saveInventoryButton.onclick = saveInventory;

async function saveInventory() {
    const button = document.getElementById("saveInventory");
    const item = {
        item: document.getElementById("itemName").value.trim(),
        procured: document.getElementById("procured").value.trim(),
        qty: document.getElementById("qty").value,
        customer: document.getElementById("customer").value,
        purchaseDate: document.getElementById("purchaseDate").value,
        remarks: document.getElementById("remarks").value,
        cost: document.getElementById("cost").value
    };
    const wasEditing = Boolean(editingItemId);
    const editedId = editingItemId;

    if (!item.item || !item.procured) {
        alert("Item name and procured qty are required.");
        return;
    }
    // During an edit, a blank/unparseable date means "leave the existing
    // purchase date unchanged". New inventory still requires a purchase date.
    if (!wasEditing && !item.purchaseDate) {
        alert("Purchase date is required when adding a new item.");
        return;
    }
    if (!Number.isInteger(Number(item.qty)) || Number(item.qty) < 0) {
        alert("Quantity must be a whole number (zero or more).");
        return;
    }
    if (!Number.isFinite(Number(item.cost)) || Number(item.cost) < 0) {
        alert("Cost per unit must be zero or greater.");
        return;
    }

    button.disabled = true;
    button.innerText = wasEditing ? "Updating..." : "Saving...";
    try {
        let result;
        if (wasEditing) {
            item.itemId = editedId;
            result = await updateInventory(item);
        } else {
            if (Number(item.qty) <= 0) throw new Error("New inventory quantity must be greater than zero.");
            result = await addInventory(item);
        }
        if (!result || result.success !== true) throw new Error(result?.message || "Inventory save failed.");
        closeAddModal();
        await loadInventory();
        await populateInventoryDropdown();
        await loadDashboard();
        alert(wasEditing ? "Inventory item updated." : `Inventory item added. ID: ${result.itemId}`);
    } catch (error) {
        alert(error.message);
    } finally {
        button.disabled = false;
        button.innerText = editingItemId ? "Update Item" : "Save Item";
    }
}
function clearInventoryForm() {
    ["itemName", "procured", "qty", "customer", "purchaseDate", "remarks", "cost"].forEach(id => {
        const field = document.getElementById(id);
        if (field) field.value = "";
    });
    editingItemId = null;
}
