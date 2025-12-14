// --- CRITICAL FIX: Replace 'YOUR_PC_IP_ADDRESS' with your actual IP address! ---
const API_URL = "http://YOUR_PC_IP_ADDRESS:3000/reports"; 
// -----------------------------------------------------------------------------

const map = L.map("map").setView([7.0, 80.0], 8);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
}).addTo(map);

const tableBody = document.getElementById("reportTable");

function loadReports() {
    // Fetch now uses the IP address constant
    fetch(API_URL) 
        .then(res => {
             if (!res.ok) {
                console.error("API response error:", res.status, res.statusText);
                return []; 
            }
            return res.json();
        })
        .then(data => {
            if (!data) return; 
            
            // Clear existing data from table and map
            tableBody.innerHTML = "";
            
            // Remove all existing markers from the map before adding new ones
            map.eachLayer(layer => {
                if (layer instanceof L.Marker) {
                    map.removeLayer(layer);
                }
            });

            data.forEach(report => {
                // Table
                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${report.type}</td>
                    <td>${report.severity}</td>
                    <td>${report.location}</td>
                    <td>${new Date(report.timestamp).toLocaleString()}</td>
                `;
                tableBody.appendChild(tr);

                // Map
                if (report.location && typeof report.location === 'string' && report.location.includes(",")) {
                    // Added .map(s => s.trim()) to handle potential extra spaces in the GPS string
                    const [lat, lon] = report.location.split(",").map(s => s.trim()).map(Number); 
                    
                    if (!isNaN(lat) && !isNaN(lon)) {
                         L.marker([lat, lon])
                            .addTo(map)
                            .bindPopup(`${report.type} (Severity ${report.severity})`);
                    }
                }
            });
        })
        .catch(error => {
            // Log an error if the fetch fails (e.g., server is offline)
            console.error("Error fetching reports (Check if server is running and IP is correct):", error);
        });
}

// Auto refresh every 5 seconds
loadReports();
setInterval(loadReports, 5000);