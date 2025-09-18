import React, { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import axios from 'axios';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const ExecutivePage = () => {
    const [annotations, setAnnotations] = useState([]);
    const [highlightedId, setHighlightedId] = useState(null);

    useEffect(() => {
        // Fetch data when component loads
        axios.post('http://localhost:5000/app_admin/api/fetch-create-table', {})
            .then(response => {
                setAnnotations(response.data);
            })
            .catch(error => {
                console.error("Error fetching annotations:", error);
            });
    }, []);

    const renderAnnotationBoxes = () => {
        return annotations.map(anno => {
            const { x1, y1, x2, y2 } = anno.annotation.bbox;
            const isHighlighted = anno.id === highlightedId;
            const style = {
                border: `3px solid ${isHighlighted ? 'yellow' : 'rgba(255,0,0,0.5)'}`,
                position: 'absolute',
                left: Math.min(x1, x2),
                top: Math.min(y1, y2),
                width: Math.abs(x1 - x2),
                height: Math.abs(y1 - y2),
                backgroundColor: isHighlighted ? 'rgba(255, 255, 0, 0.3)' : 'rgba(255, 0, 0, 0.1)',
                zIndex: isHighlighted ? 10 : 5,
            };
            // NOTE: This assumes a single-page PDF for simplicity.
            // A real app would need to show the correct page.
            return <div key={anno.id} style={style}></div>;
        });
    };

    return (
        <div className="page-container executive-page">
            <h2>Executive Review Page</h2>
            <div className="content-wrapper">
                <div className="form-fields">
                    <h3>Mapped Fields</h3>
                    {annotations.length > 0 ? (
                        <ul>
                            {annotations.map(anno => (
                                <li 
                                    key={anno.id} 
                                    onClick={() => setHighlightedId(anno.id)}
                                    className={anno.id === highlightedId ? 'active' : ''}
                                >
                                    <strong>{anno.field_name}</strong> ({anno.field_header})
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>No annotations found.</p>
                    )}
                </div>
                <div className="pdf-preview">
                    <h3>PDF Preview</h3>
                    <p><i>(Upload a PDF on the Mapping Page first to see it here)</i></p>
                    <div className="pdf-page-container">
                        {/* In a real app, you'd load the same PDF here. */}
                        {/* For this assessment, we'll just show the boxes. */}
                        <div className="mock-pdf-page">
                            {renderAnnotationBoxes()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExecutivePage;