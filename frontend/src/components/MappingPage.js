import React, { useState, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import axios from 'axios';

// PDF.js worker configuration
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const MappingPage = () => {
    const [pdfFile, setPdfFile] = useState(null);
    const [numPages, setNumPages] = useState(null);
    const [annotations, setAnnotations] = useState([]);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
    const [endPoint, setEndPoint] = useState({ x: 0, y: 0 });
    const [currentPage, setCurrentPage] = useState(1);

    const pdfContainerRef = useRef(null);

    const handleFileChange = (e) => {
        setPdfFile(e.target.files[0]);
        setAnnotations([]); // Clear old annotations on new file upload
    };

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
    };

    const getCoords = (e) => {
        const rect = pdfContainerRef.current.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    };

    const handleMouseDown = (e) => {
        setIsDrawing(true);
        setStartPoint(getCoords(e));
        setEndPoint(getCoords(e));
    };

    const handleMouseMove = (e) => {
        if (!isDrawing) return;
        setEndPoint(getCoords(e));
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
        const newAnnotation = {
            bbox: [startPoint.x, startPoint.y, endPoint.x, endPoint.y],
            page: currentPage,
        };

        // Prompt for field details
        const fieldName = prompt("Enter Field Name (e.g., Bar_Code):");
        const fieldHeader = prompt("Enter Field Header (e.g., Enter barcode):");

        if (fieldName && fieldHeader) {
            const fullAnnotationData = {
                ...newAnnotation,
                // These values are from the sample payload
                process: 49,
                form_id: 20,
                field_id: Math.floor(Math.random() * 1000), // Random ID
                field_name: fieldName,
                field_header: fieldHeader,
                scale: 1.0, // Assuming a scale of 1 for simplicity
                field_type: "CharField",
                metadata: { required: true, max_length: 50 }
            };
            setAnnotations([...annotations, fullAnnotationData]);
        }
    };
    
    const handleSave = () => {
        if (annotations.length === 0) {
            alert("No annotations to save.");
            return;
        }
        // The endpoint is /bulk but we will send them one by one for simplicity
        annotations.forEach(anno => {
            axios.post('http://localhost:5000/api/pdf-annotation-mappings/bulk', anno)
                .then(response => {
                    console.log('Annotation saved:', response.data);
                    alert('Annotations saved successfully!');
                })
                .catch(error => {
                    console.error('Error saving annotation:', error);
                    alert('Error saving annotations.');
                });
        });
        setAnnotations([]); // Clear annotations after saving
    };

    const renderDrawingBox = () => {
        if (!isDrawing) return null;
        const style = {
            border: '2px dashed red',
            position: 'absolute',
            left: Math.min(startPoint.x, endPoint.x),
            top: Math.min(startPoint.y, endPoint.y),
            width: Math.abs(startPoint.x - endPoint.x),
            height: Math.abs(startPoint.y - endPoint.y),
        };
        return <div style={style}></div>;
    };
    
    const renderSavedBoxes = () => {
        return annotations.filter(a => a.page === currentPage).map((anno, index) => {
             const style = {
                border: '2px solid blue',
                position: 'absolute',
                left: Math.min(anno.bbox[0], anno.bbox[2]),
                top: Math.min(anno.bbox[1], anno.bbox[3]),
                width: Math.abs(anno.bbox[0] - anno.bbox[2]),
                height: Math.abs(anno.bbox[1] - anno.bbox[3]),
                backgroundColor: 'rgba(0, 0, 255, 0.2)',
            };
            return <div key={index} style={style}></div>;
        });
    };

    return (
        <div className="page-container">
            <h2>PDF Field Mapping (Admin)</h2>
            <div className="controls">
                <input type="file" onChange={handleFileChange} />
                <button onClick={handleSave} disabled={annotations.length === 0}>Save All Annotations</button>
            </div>

            {pdfFile && (
                <div className="pdf-viewer">
                    <div
                        ref={pdfContainerRef}
                        className="pdf-page-container"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                    >
                        <Document file={pdfFile} onLoadSuccess={onDocumentLoadSuccess}>
                            <Page pageNumber={currentPage} />
                        </Document>
                        {renderDrawingBox()}
                        {renderSavedBoxes()}
                    </div>
                     {numPages && (
                        <p>
                            Page {currentPage} of {numPages}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MappingPage;