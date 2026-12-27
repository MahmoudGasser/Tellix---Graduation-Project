import React, { useRef, useState } from 'react';
import axios from 'axios';
import { FaPlus, FaCloudUploadAlt, FaSpinner } from 'react-icons/fa';
import './TemplateSelector.css'; // See Section 2 for the CSS

const TemplateSelector = ({ templates, onSelect, onUploadSuccess }) => {
  const fileInputRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);

  // --- 1. Handle "Blank Canvas" ---
  const handleBlank = () => {
    // Returns a simple empty structure or a specific ID
    onSelect({ 
      id: 'blank', 
      html: '<div style="padding: 20px;"><h1>Your Name</h1><p>Start writing your CV...</p></div>',
      css: ''
    });
  };

  // --- 2. Trigger Hidden File Input ---
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  // --- 3. Handle File Selection & Backend Call ---
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);

    try {
      // Replace with your actual .NET backend endpoint
      const response = await axios.post('https://localhost:5001/api/cv/convert-to-html', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Assuming backend returns { html: "..." }
      onUploadSuccess(response.data.html); 
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to upload/convert the document. Please try a valid .docx file.");
    } finally {
      setIsUploading(false);
      // Reset input so user can upload the same file again if needed
      if(fileInputRef.current) fileInputRef.current.value = ''; 
    }
  };

  return (
    <div className="selector-container">
      <h2>Select a Template</h2>
      <p>Choose a pre-made design, start from scratch, or upload an existing file.</p>

      <div className="template-grid">
        
        {/* --- CARD 1: BLANK CANVAS --- */}
        <div className="card action-card" onClick={handleBlank}>
          <div className="icon-wrapper">
            <FaPlus size={40} />
          </div>
          <h3>Blank Canvas</h3>
          <span className="card-desc">Start from scratch</span>
        </div>

        {/* --- CARD 2: UPLOAD (With Loading State) --- */}
        <div className={`card action-card ${isUploading ? 'disabled' : ''}`} onClick={!isUploading ? handleUploadClick : null}>
          <div className="icon-wrapper">
            {isUploading ? <FaSpinner className="spinner" size={40} /> : <FaCloudUploadAlt size={40} />}
          </div>
          <h3>{isUploading ? 'Converting...' : 'Upload CV'}</h3>
          <span className="card-desc">Edit a .docx or .pdf</span>
          
          {/* Hidden Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            style={{ display: 'none' }} 
            accept=".docx, .pdf"
          />
        </div>

        {/* --- CARD 3+: EXISTING TEMPLATES --- */}
        {templates.map((template) => (
          <div key={template.id} className="card template-card" onClick={() => onSelect(template)}>
            {/* If you have thumbnail images */}
            <div className="image-container">
               {template.thumbnail ? (
                 <img src={template.thumbnail} alt={template.name} />
               ) : (
                 <div className="placeholder-img">Preview</div>
               )}
            </div>
            <h3>{template.name}</h3>
          </div>
        ))}

      </div>
    </div>
  );
};

export default TemplateSelector;