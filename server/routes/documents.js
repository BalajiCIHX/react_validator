const express = require('express');
const fs = require('fs');
const path = require('path');
const { getValidDocuments, readCSV, saveEditedData, loadEditedData } = require('../utils/fileHandler');

const router = express.Router();

/**
 * GET /api/documents/list
 * Returns list of all valid documents
 */
router.get('/list', (req, res) => {
  try {
    const documents = getValidDocuments();
    res.json({
      success: true,
      count: documents.length,
      documents: documents.map(doc => ({
        imageName: doc.imageName,
        metaFile: doc.metaFile
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/documents/:imageName
 * Returns metadata and table data for a specific document
 */
router.get('/:imageName', async (req, res) => {
  try {
    const { imageName } = req.params;
    const documents = getValidDocuments();
    const doc = documents.find(d => d.imageName === imageName);

    if (!doc) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    // Try to load edited data first, then fall back to original
    let metadataData = await loadEditedData(imageName, 'metadata');
    if (!metadataData) {
      metadataData = await readCSV(doc.metaPath);
    }

    let tableData = await loadEditedData(imageName, 'table_info');
    if (!tableData) {
      tableData = await readCSV(doc.tablePath);
    }

    // Load header mapping data
    let headerData = await loadEditedData(imageName, 'header');
    if (!headerData && doc.headerPath) {
      headerData = await readCSV(doc.headerPath);
    }

    res.json({
      success: true,
      imageName,
      metadata: metadataData,
      tableInfo: tableData,
      headerMapping: headerData || []
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/documents/:imageName/image
 * Returns the image as base64
 */
router.get('/:imageName/image', (req, res) => {
  try {
    const { imageName } = req.params;
    const documents = getValidDocuments();
    const doc = documents.find(d => d.imageName === imageName);

    if (!doc) {
      return res.status(404).json({ success: false, error: 'Image not found' });
    }

    const imageBuffer = fs.readFileSync(doc.imagePath);
    const base64Image = imageBuffer.toString('base64');
    
    res.json({
      success: true,
      imageName,
      imageData: `data:image/png;base64,${base64Image}`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/documents/:imageName/save
 * Save edited metadata or table data
 */
router.post('/:imageName/save', express.json({ limit: '50mb' }), async (req, res) => {
  try {
    const { imageName } = req.params;
    const { dataType, data } = req.body;

    if (!dataType || !data) {
      return res.status(400).json({ success: false, error: 'Missing dataType or data' });
    }

    if (!['metadata', 'table_info', 'header'].includes(dataType)) {
      return res.status(400).json({ success: false, error: 'Invalid dataType' });
    }

    const filePath = saveEditedData(imageName, dataType, data);
    
    res.json({
      success: true,
      message: `${dataType} saved successfully`,
      filePath
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
