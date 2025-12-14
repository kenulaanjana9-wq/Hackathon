// --- CRITICAL FIX: Replace 'YOUR_PC_IP_ADDRESS' with your actual IP address! ---
const API_URL = "http://YOUR_PC_IP_ADDRESS:3000/reports"; 
// Example: "http://192.168.1.5:3000/reports"
// -----------------------------------------------------------------------------

let db;

const request = indexedDB.open("AegisDB", 1);

request.onsuccess = function (e) {
    db = e.target.result;
    trySync();
};

request.onerror = function (e) {
    console.error("Sync DB Error:", e.target.error);
};

// Run sync when internet comes back
window.addEventListener("online", trySync);

function trySync() {
    if (!navigator.onLine) {
        console.log("Offline - not syncing");
        return;
    }
    
    // Check if db is initialized before trying to use it
    if (!db) { 
        console.log("Database not ready for sync. Skipping.");
        return;
    }

    const tx = db.transaction("incidents", "readonly");
    const store = tx.objectStore("incidents");

    store.getAll().onsuccess = function (e) {
        const incidents = e.target.result;

        incidents
            .filter(i => !i.synced)
            .forEach(sendToServer);
    };
}

function sendToServer(incident) {
    // Fetch now uses the IP address constant
    fetch(API_URL, { 
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(incident)
    })
    .then(res => {
        if (!res.ok) throw new Error(`Server returned status ${res.status}`);
        return res.json();
    })
    .then(() => markAsSynced(incident.id))
    .catch((error) => console.log("Sync failed (Server/Network Error):", error));
}

function markAsSynced(id) {
    const tx = db.transaction("incidents", "readwrite");
    const store = tx.objectStore("incidents");
    
    const getRequest = store.get(id);
    getRequest.onsuccess = function() {
        const report = getRequest.result;
        if (report) {
            report.synced = true;
            const putRequest = store.put(report);
            putRequest.onsuccess = function() {
                console.log(`Report ${id} marked as synced.`);
            };
            putRequest.onerror = function(e) {
                console.error("Failed to mark report as synced:", e.target.error);
            }
        }
    };
}