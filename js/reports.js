const btnInventory = document.getElementById("downloadInventory");
const btnRequests = document.getElementById("downloadRequests");
const btnReturns = document.getElementById("downloadReturns");
if (btnInventory) btnInventory.onclick = () => downloadReport("Inventory");
if (btnRequests) btnRequests.onclick = () => downloadReport("Requests");
if (btnReturns) btnReturns.onclick = () => downloadReport("Returns");

async function downloadReport(sheetName) {
    try {
        const result = await exportSheet(sheetName);
        downloadCSV(result.data, `${sheetName}.csv`);
    } catch (error) {
        alert(error.message);
    }
}
async function downloadInventory() { return downloadReport("Inventory"); }
async function downloadRequests() { return downloadReport("Requests"); }
async function downloadReturns() { return downloadReport("Returns"); }
