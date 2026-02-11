/**
 * Manage local storage for edited data
 */

const STORAGE_PREFIX = 'validator_';

/**
 * Save edited data to localStorage
 * @param {string} imageName - Image name without extension
 * @param {string} dataType - 'metadata' or 'table_info'
 * @param {array} data - Data to save
 */
export const saveEditedData = (imageName, dataType, data) => {
  const key = `${STORAGE_PREFIX}${imageName}_${dataType}`;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

/**
 * Load edited data from localStorage
 * @param {string} imageName - Image name without extension
 * @param {string} dataType - 'metadata' or 'table_info'
 * @returns {array|null} Saved data or null
 */
export const loadEditedData = (imageName, dataType) => {
  const key = `${STORAGE_PREFIX}${imageName}_${dataType}`;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return null;
  }
};

/**
 * Clear edited data from localStorage
 * @param {string} imageName - Image name without extension
 * @param {string} dataType - 'metadata' or 'table_info'
 */
export const clearEditedData = (imageName, dataType) => {
  const key = `${STORAGE_PREFIX}${imageName}_${dataType}`;
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
};

/**
 * Check if edited data exists
 * @param {string} imageName - Image name without extension
 * @param {string} dataType - 'metadata' or 'table_info'
 * @returns {boolean} True if data exists
 */
export const hasEditedData = (imageName, dataType) => {
  const key = `${STORAGE_PREFIX}${imageName}_${dataType}`;
  return localStorage.getItem(key) !== null;
};

/**
 * Download edited data as CSV file
 * @param {string} imageName - Image name without extension
 * @param {string} dataType - 'metadata' or 'table_info'
 * @param {array} data - Data to download
 */
export const downloadEditedDataAsCSV = (imageName, dataType, data) => {
  if (!data || data.length === 0) return;
  
  // Convert array of objects to CSV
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
  
  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${imageName}_${dataType}_edited.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
