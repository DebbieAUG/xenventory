function formatCurrency(value) {
    return "₹" + (Number(value) || 0).toLocaleString("en-IN");
}
function formatDate(value) {
    if (!value) return "";

    // Handle YYYY-MM-DD without timezone conversion
    const text = String(value).trim();
    const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (match) {
        return `${match[3]}-${match[2]}-${match[1]}`;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return text;

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }).format(date);
}
function escapeHTML(value) {
    return String(value === null || value === undefined ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
function showToast(message) { alert(message); }
