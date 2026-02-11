const path = require('path');
const fs = require('fs');

/**
 * Get list of valid documents by scanning metadata folder
 */
const getValidDocuments = () => {
  const metadataDir = process.env.METADATA_CSV_PATH;
  const imagesDir = process.env.IMAGES_PATH;

  if (!metadataDir || !imagesDir) {
    throw new Error('METADATA_CSV_PATH and IMAGES_PATH not configured');
  }

  if (!fs.existsSync(metadataDir)) {
    throw new Error(`Metadata directory not found: ${metadataDir}`);
  }

  if (!fs.existsSync(imagesDir)) {
    throw new Error(`Images directory not found: ${imagesDir}`);
  }

  const validDocuments = [];
  const files = fs.readdirSync(metadataDir);

  // Find all *_meta.csv files
  files
    .filter(file => file.endsWith('_meta.csv'))
    .forEach(metaFile => {
      const metaPath = path.join(metadataDir, metaFile);
      
      // Derive table path and header path
      const tablePath = path.join(metadataDir, metaFile.replace('_meta.csv', '_table.csv'));
      const headerPath = path.join(metadataDir, metaFile.replace('_meta.csv', '_header.csv'));

      // Extract claim_id from filename (e.g., "823016546_page_10_meta.csv" -> "823016546")
      const claimId = metaFile.split('_')[0];
      const imageName = metaFile.replace('_meta.csv', '.png');

      // Construct image path with claim_id subdirectory
      // Path: /base/{claimId}/{imageName}
      const imagePath = path.join(imagesDir, claimId, imageName);

      // Check if all three files exist
      if (fs.existsSync(tablePath) && fs.existsSync(imagePath)) {
        validDocuments.push({
          metaFile,
          metaPath,
          tablePath,
          headerPath: fs.existsSync(headerPath) ? headerPath : null,
          imageName,
          imagePath,
          claimId
        });
      }
    });

  return validDocuments.sort((a, b) => a.imageName.localeCompare(b.imageName));
};

/**
 * Read and parse CSV file
 */
const readCSV = (filePath) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  const Papa = require('papaparse');
  
  return new Promise((resolve, reject) => {
    Papa.parse(content, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(`CSV parsing error: ${results.errors[0].message}`));
        } else {
          resolve(results.data);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

/**
 * Save edited data as CSV
 */
const saveEditedData = (imageName, dataType, data) => {
  const saveDir = process.env.EDITED_DATA_SAVE_PATH;

  if (!saveDir) {
    throw new Error('EDITED_DATA_SAVE_PATH not configured');
  }

  if (!fs.existsSync(saveDir)) {
    fs.mkdirSync(saveDir, { recursive: true });
  }

  const fileName = `${imageName}_${dataType}_edited.csv`;
  const filePath = path.join(saveDir, fileName);

  // Convert data to CSV
  if (!data || data.length === 0) {
    throw new Error('No data to save');
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    )
  ].join('\n');

  const BOM = '\uFEFF';
  fs.writeFileSync(filePath, BOM + csvContent, 'utf-8');
  return filePath;
};

/**
 * Load edited data if exists
 */
const loadEditedData = (imageName, dataType) => {
  const saveDir = process.env.EDITED_DATA_SAVE_PATH;

  if (!saveDir || !fs.existsSync(saveDir)) {
    return null;
  }

  const filePath = path.join(saveDir, `${imageName}_${dataType}_edited.csv`);

  if (fs.existsSync(filePath)) {
    return readCSV(filePath);
  }

  return null;
};

module.exports = {
  getValidDocuments,
  readCSV,
  saveEditedData,
  loadEditedData
};
