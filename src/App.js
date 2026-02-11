import React, { useEffect, useState } from 'react';
import './styles/App.css';
import Navigation from './components/Navigation';
import ImagePreview from './components/ImagePreview';
import DataTable from './components/DataTable';
import axios from 'axios';

const API_BASE_URL = `http://${window.location.hostname}:8001/api`;

const App = () => {
  const [documents, setDocuments] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dataType, setDataType] = useState('metadata');
  const [metadataData, setMetadataData] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [headerData, setHeaderData] = useState([]);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch list of documents on mount
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${API_BASE_URL}/documents/list`);
        if (response.data.success) {
          setDocuments(response.data.documents);
          setError(null);
        } else {
          setError(response.data.error);
        }
      } catch (err) {
        setError(`Failed to fetch documents: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  // Load current document data
  useEffect(() => {
    if (documents.length === 0 || currentIndex >= documents.length) return;

    const loadDocument = async () => {
      try {
        setLoading(true);
        const currentDoc = documents[currentIndex];
        const imageName = currentDoc.imageName;

        // Fetch data
        const dataResponse = await axios.get(`${API_BASE_URL}/documents/${imageName}`);
        const imageResponse = await axios.get(`${API_BASE_URL}/documents/${imageName}/image`);

        if (dataResponse.data.success && imageResponse.data.success) {
          setMetadataData(dataResponse.data.metadata || []);
          setTableData(dataResponse.data.tableInfo || []);
          setHeaderData(dataResponse.data.headerMapping || []);
          setImage(imageResponse.data.imageData);
          setError(null);
        } else {
          setError(dataResponse.data.error || imageResponse.data.error);
        }
      } catch (err) {
        setError(`Error loading document: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    loadDocument();
  }, [documents, currentIndex]);

  const handleSave = async (imageName, dataType, data, headerRow) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/documents/${imageName}/save`, {
        dataType,
        data
      });

      if (!response.data.success) {
        setError(response.data.error);
        return false;
      }

      // If table_info save includes header row, save it separately
      if (dataType === 'table_info' && headerRow) {
        const headerResponse = await axios.post(`${API_BASE_URL}/documents/${imageName}/save`, {
          dataType: 'header',
          data: [headerRow]
        });
        if (!headerResponse.data.success) {
          setError(headerResponse.data.error);
          return false;
        }
      }

      handleShowSuccess(response.data.message);
      return true;
    } catch (err) {
      setError(`Error saving data: ${err.message}`);
      return false;
    }
  };

  const handleShowSuccess = (message) => {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const currentData = dataType === 'metadata' ? metadataData : tableData;
  const imageName = documents.length > 0 ? documents[currentIndex]?.imageName : '';

  if (loading && documents.length === 0) {
    return <div className="loading">Loading documents...</div>;
  }

  if (documents.length === 0) {
    return (
      <div className="error-message">
        No valid documents found. Please ensure the backend is configured with valid folder paths.
      </div>
    );
  }

  return (
    <div className="app-container">
      {error && <div className="error-message">{error}</div>}

      <Navigation
        currentIndex={currentIndex}
        totalDocuments={documents.length}
        imageName={imageName}
        documents={documents}
        onPrevious={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
        onNext={() => setCurrentIndex(Math.min(documents.length - 1, currentIndex + 1))}
        onJump={(index) => setCurrentIndex(index)}
      />

      <div className="main-content">
        {loading && documents.length > 0 && (
          <div className="page-loading-overlay">
            <div className="page-spinner"></div>
            <div className="page-loading-text">Loading document...</div>
          </div>
        )}

        <div className="image-column">
          <h3 className="image-header">Image</h3>
          <ImagePreview image={image} imageName={imageName} />
        </div>

        <div className="table-column">
          <div className="table-header">
            <h2>{dataType === 'metadata' ? 'Metadata' : 'Table Information'}</h2>
            <button
              className="toggle-button"
              onClick={() => setDataType(dataType === 'metadata' ? 'table_info' : 'metadata')}
            >
              Toggle
            </button>
          </div>

          {successMessage && <div className="success-message">✓ {successMessage}</div>}

          {currentData.length === 0 ? (
            <div className="warning-message">No data available for this document</div>
          ) : (
            <DataTable
              data={currentData}
              dataType={dataType}
              imageName={imageName}
              headerMapping={dataType === 'table_info' ? headerData : null}
              onDataChange={() => {}}
              onSave={(newData, headerRow) => handleSave(imageName, dataType, newData, headerRow)}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default App;
