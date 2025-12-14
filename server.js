const express = require("express");
const cors = require("cors"); // Must be installed via npm install

const app = express();

// --- CRITICAL FIX: Enhanced CORS Configuration ---
// This allows your app running on a phone/browser (different origin) 
// to send data to your server without being blocked.
const corsOptions = {
    origin: '*', // Allows requests from any origin (safe for local testing)
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
};
app.use(cors(corsOptions));
// ------------------------------------------

// Middleware to parse incoming JSON requests
app.use(express.json());

// TEMP in-memory storage. Data will be LOST on server restart!
let reports = [];

// Receive reports from mobile app (POST)
app.post("/reports", (req, res) => {
    const report = req.body;
    
    // Server-side logging for debugging the sync
    console.log("--- POST RECEIVED (MOBILE SYNC) ---");
    console.log(`Report ID: ${report.id} | Type: ${report.type}`);
    
    // Prevent duplicate reports if sync runs twice
    const exists = reports.find(r => r.id === report.id);
    
    if (!exists) {
        reports.push(report);
        console.log("Report saved to memory.");
    } else {
        console.log("Report already exists. Skipped.");
    }

    // Always respond with success so the client can mark the incident as synced
    res.json({ success: true, count: reports.length });
});

// Send reports to dashboard (GET)
app.get("/reports", (req, res) => {
    console.log("--- GET REQUESTED (DASHBOARD FETCH) ---");
    console.log(`Sending total reports: ${reports.length}`);

    // Send the full list of reports to the dashboard
    res.json(reports);
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log("Backend running on port " + PORT);
    // CRITICAL: Find your PC's actual local IP (e.g., 192.168.x.x)
    console.log(`Access the API via: http://<YOUR_PC_IP_ADDRESS>:${PORT}/reports`); 
});