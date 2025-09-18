const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs'); // File System module to read/write files

const app = express();
const port = 5000;
const dbFilePath = './db.json';

// --- Middleware ---
app.use(cors());
app.use(bodyParser.json());

// --- Helper Functions to Read/Write to our DB ---
const readDB = () => {
    const data = fs.readFileSync(dbFilePath);
    return JSON.parse(data);
};

const writeDB = (data) => {
    fs.writeFileSync(dbFilePath, JSON.stringify(data, null, 2));
};

// --- API Endpoints ---

// 1. Endpoint to Save Mappings (as required by the doc)
// POST /api/pdf-annotation-mappings/bulk/
app.post('/api/pdf-annotation-mappings/bulk', (req, res) => {
    try {
        const newMapping = req.body; // The frontend will send a single mapping object
        console.log('Received new mapping:', newMapping);

        const db = readDB();
        
        // Create a unique ID for the new annotation
        const newId = db.annotations.length > 0 ? Math.max(...db.annotations.map(a => a.id)) + 1 : 1;

        // Structure the data to match the fetch response format
        const structuredAnnotation = {
            id: newId,
            annotation: {
                bbox: { // Convert array to object
                    x1: newMapping.bbox[0],
                    y1: newMapping.bbox[1],
                    x2: newMapping.bbox[2],
                    y2: newMapping.bbox[3]
                },
                page: newMapping.page,
                field_id: newMapping.field_id,
                field_name: newMapping.field_name,
                field_header: newMapping.field_header,
                process: newMapping.process,
                form_id: newMapping.form_id
            },
            field_name: newMapping.field_name,
            field_type: newMapping.field_type,
            field_header: newMapping.field_header,
            required: newMapping.metadata.required,
            max_length: newMapping.metadata.max_length,
            process_id: String(newMapping.process),
            form_id: newMapping.form_id
        };

        db.annotations.push(structuredAnnotation);
        writeDB(db);

        res.status(201).json({ message: 'Mapping saved successfully!', data: structuredAnnotation });

    } catch (error) {
        console.error('Error saving mapping:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// 2. Endpoint to Fetch Mappings (as required by the doc)
// POST /app_admin/api/fetch-create-table/
app.post('/app_admin/api/fetch-create-table', (req, res) => {
    try {
        console.log('Fetching all mappings...');
        const db = readDB();
        res.status(200).json(db.annotations);
    } catch (error) {
        console.error('Error fetching mappings:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});


// --- Start the server ---
app.listen(port, () => {
    console.log(`Backend server running at http://localhost:${port}`);
});