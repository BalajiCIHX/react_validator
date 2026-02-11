import Papa from 'papaparse';

/**
 * Derive table CSV path and image name from metadata path
 * @param {string} metadataPath - Path to metadata CSV (e.g., "path/to/file_meta.csv")
 * @returns {object} { tablePath, imageName }
 */
export const getDerivedPaths = (metadataPath) => {
  const fileName = metadataPath.split('/').pop();
  
  // Replace "_meta.csv" with "_table.csv"
  const tablePath = metadataPath.replace('_meta.csv', '_table.csv');
  
  // Replace "_meta.csv" with ".png"
  const imageName = fileName.replace('_meta.csv', '.png');
  
  return { tablePath, imageName };
};

/**
 * Load CSV file and parse it
 * @param {File} file - File object from input
 * @returns {Promise<array>} Parsed CSV data
 */
export const loadCSVFile = (file) => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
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
 * Parse CSV text content
 * @param {string} csvText - CSV text content
 * @returns {Promise<array>} Parsed CSV data
 */
export const parseCSVText = (csvText) => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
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
 * Convert data array back to CSV string
 * @param {array} data - Array of objects
 * @returns {string} CSV text
 */
export const convertToCSV = (data) => {
  if (!data || data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        // Handle values with commas or quotes
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value || '';
      }).join(',')
    )
  ].join('\n');
  
  return csvContent;
};

/**
 * Load image file as base64
 * @param {File} file - Image file
 * @returns {Promise<string>} Base64 encoded image
 */
export const loadImageFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};
