let db;
const form = document.getElementById("incidentForm");
const messageEl = document.getElementById("message");
const locationInput = document.getElementById("location");

// 1. Open the IndexedDB database
const request = indexedDB.open("AegisDB", 1);

// This function runs ONLY when the database is created or the version is upgraded.
request.onupgradeneeded = function (e) {
    db = e.target.result;
    // CRITICAL CHECK: Create the object store if it doesn't exist
    if (!db.objectStoreNames.contains("incidents")) {
        // The store name "incidents" must match exactly what is used in incident.js, pending.js, and sync.js
        db.createObjectStore("incidents", { keyPath: "id" });
        console.log("Database: 'incidents' object store created.");
    }
};

// CRITICAL FIX: The form listener is NOW attached ONLY when the DB is ready
request.onsuccess = function (e) {
    db = e.target.result;
    getLocation();
    attachFormListener(); 
    console.log("Database: Connection successful.");
};

request.onerror = function (e) {
    messageEl.style.color = "red";
    messageEl.textContent = "❌ IndexedDB failed. Offline saving is disabled.";
    console.error("Database: Connection failed:", e.target.error);
};

// 2. Geolocation logic
function getLocation() {
    // ... (Geolocation logic remains the same)
    if (!navigator.geolocation) {
        locationInput.value = "GPS not supported";
        return;
    }
    
    locationInput.value = "Fetching GPS...";

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const lat = pos.coords.latitude.toFixed(5);
            const lon = pos.coords.longitude.toFixed(5);
            locationInput.value = `${lat}, ${lon}`; 
        },
        () => {
            locationInput.value = "GPS unavailable";
        }
    );
}

// 3. Form Submission Logic
function attachFormListener() {
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!db) { // Safety check: if DB is still undefined, stop here
            messageEl.style.color = "red";
            messageEl.textContent = "❌ Cannot save. Database connection failed.";
            return;
        }

        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const incident = {
            id: crypto.randomUUID(), 
            type: document.getElementById("type").value,
            severity: document.getElementById("severity").value,
            location: locationInput.value,
            timestamp: new Date().toISOString(),
            synced: false 
        };

        try {
            const tx = db.transaction("incidents", "readwrite");
            const store = tx.objectStore("incidents");
            const addRequest = store.add(incident); 

            addRequest.onsuccess = function() {
                messageEl.style.color = "green";
                messageEl.textContent = "✅ Incident saved locally! Will sync when online.";
                form.reset();
                getLocation(); 
            };
            
            addRequest.onerror = function(error) {
                messageEl.style.color = "red";
                messageEl.textContent = "❌ Failed to save incident locally (DB Error).";
                console.error("IndexedDB Save Error:", error.target.error);
            };

        } catch (error) {
            console.error("Critical error during save:", error);
            messageEl.style.color = "red";
            messageEl.textContent = "❌ Cannot save incident. Transaction failed.";
        }
    });
}