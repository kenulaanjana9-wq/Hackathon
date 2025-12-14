let db;

const request = indexedDB.open("AegisDB", 1);

request.onsuccess = function (e) {
    db = e.target.result;
    loadReports();
};

function loadReports() {
    const list = document.getElementById("reportList");
    list.innerHTML = "";

    const tx = db.transaction("incidents", "readonly");
    const store = tx.objectStore("incidents");

    store.openCursor().onsuccess = function (e) {
        const cursor = e.target.result;
        if (cursor) {
            const item = cursor.value;

            const li = document.createElement("li");
            li.style.marginBottom = "10px";
            li.textContent =
                `${item.type} | Severity: ${item.severity} | ${item.synced ? "✅ Synced" : "🕓 Pending"}`;

            list.appendChild(li);
            cursor.continue();
        }
    };
}
