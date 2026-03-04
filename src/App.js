import React, { useEffect, useState, useMemo } from 'react';
import './styles/App.css';
import Navigation from './components/Navigation';
import ImagePreview from './components/ImagePreview';
import DataTable from './components/DataTable';
import Login from './components/Login';
import axios from 'axios';

const API_BASE_URL = window.location.port === '3000' || window.location.port === '8000'
  ? `http://${window.location.hostname}:8001/api`  // Dev mode (npm start)
  : '/api';                                         // Production (Nginx proxy)
const TOKEN_KEY = 'validator_auth_token';

const App = () => {
  // Auth state
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authChecking, setAuthChecking] = useState(true);

  // App state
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

  // Axios instance with auth token interceptor
  const api = useMemo(() => {
    const instance = axios.create({ baseURL: API_BASE_URL });

    instance.interceptors.request.use((config) => {
      const currentToken = localStorage.getItem(TOKEN_KEY);
      if (currentToken) {
        config.headers.Authorization = `Bearer ${currentToken}`;
      }
      return config;
    });

    instance.interceptors.response.use(
      (response) => response,
      (err) => {
        if (err.response && err.response.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
        return Promise.reject(err);
      }
    );

    return instance;
  }, []);

  // Verify existing token on mount
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const response = await api.get('/auth/verify');
        if (response.data.success) {
          setUser(response.data.username);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
      } finally {
        setAuthChecking(false);
      }
    };
    verifyToken();
  }, [token, api]);

  // Login handler
  const handleLogin = async (username, password) => {
    try {
      setAuthError('');
      const response = await axios.post(`${API_BASE_URL}/auth/login`, { username, password });
      if (response.data.success) {
        localStorage.setItem(TOKEN_KEY, response.data.token);
        setToken(response.data.token);
        setUser(response.data.username);
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Login failed. Please try again.');
    }
  };

  // Logout handler
  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setDocuments([]);
  };

  // Fetch list of documents
  useEffect(() => {
    if (!user) return;

    const fetchDocuments = async () => {
      try {
        setLoading(true);
        const response = await api.get('/documents/list');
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
  }, [user, api]);

  // Load current document data
  useEffect(() => {
    if (!user || documents.length === 0 || currentIndex >= documents.length) return;

    const loadDocument = async () => {
      try {
        setLoading(true);
        const currentDoc = documents[currentIndex];
        const imageName = currentDoc.imageName;

        const dataResponse = await api.get(`/documents/${imageName}`);
        const imageResponse = await api.get(`/documents/${imageName}/image`);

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
  }, [documents, currentIndex, user, api]);

  const handleSave = async (imageName, dataType, data, headerRow) => {
    try {
      const response = await api.post(`/documents/${imageName}/save`, { dataType, data });

      if (!response.data.success) {
        setError(response.data.error);
        return false;
      }

      if (dataType === 'table_info' && headerRow) {
        const headerResponse = await api.post(`/documents/${imageName}/save`, {
          dataType: 'header',
          data: [headerRow]
        });
        if (!headerResponse.data.success) {
          setError(headerResponse.data.error);
          return false;
        }
      }

      // Update local state so toggling back shows saved data
      if (dataType === 'metadata') {
        setMetadataData(data);
      } else if (dataType === 'table_info') {
        setTableData(data);
        if (headerRow) {
          setHeaderData([headerRow]);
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

  // Auth checking screen
  if (authChecking) {
    return <div className="loading">Checking authentication...</div>;
  }

  // Login screen
  if (!token || !user) {
    return <Login onLogin={handleLogin} error={authError} />;
  }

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
        user={user}
        onLogout={handleLogout}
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
