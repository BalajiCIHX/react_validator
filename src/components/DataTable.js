import React, { useState, useEffect, useRef } from 'react';
import { downloadEditedDataAsCSV } from '../utils/storageManager';

const DataTable = ({ data, dataType, imageName, headerMapping, onDataChange, onSave }) => {
  const [tableData, setTableData] = useState(data);
  const [hasChanges, setHasChanges] = useState(false);
  const [expandedCell, setExpandedCell] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [showAddColumnModal, setShowAddColumnModal] = useState(null);
  const [newColumnName, setNewColumnName] = useState('');
  const [renameColumn, setRenameColumn] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [hasHeaderRow, setHasHeaderRow] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    // If headerMapping is provided, prepend it as the first row
    if (headerMapping && headerMapping.length > 0 && data.length > 0) {
      const columns = Object.keys(data[0]);
      const headerRow = {};
      columns.forEach(col => {
        headerRow[col] = headerMapping[0][col] || '';
      });
      setTableData([headerRow, ...data]);
      setHasHeaderRow(true);
    } else {
      setTableData(data);
      setHasHeaderRow(false);
    }
    setHasChanges(false);
    setExpandedCell(null);
    setContextMenu(null);
  }, [data, dataType, headerMapping]);

  // Close context menu on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setContextMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const updateData = (newData) => {
    setTableData(newData);
    onDataChange(newData);
    setHasChanges(true);
  };

  const handleCellChange = (rowIndex, columnName, newValue) => {
    const newData = [...tableData];
    newData[rowIndex] = { ...newData[rowIndex], [columnName]: newValue };
    updateData(newData);
  };

  // Row operations
  const handleInsertRow = (atIndex) => {
    const newRow = {};
    if (tableData.length > 0) {
      Object.keys(tableData[0]).forEach(key => { newRow[key] = ''; });
    }
    const newData = [...tableData];
    newData.splice(atIndex, 0, newRow);
    updateData(newData);
    setContextMenu(null);
  };

  const handleDeleteRow = (rowIndex) => {
    if (hasHeaderRow && rowIndex === 0) {
      alert('Cannot delete the header mapping row');
      return;
    }
    updateData(tableData.filter((_, i) => i !== rowIndex));
    setContextMenu(null);
  };

  // Column operations
  const handleAddColumn = (atIndex) => {
    setShowAddColumnModal({ insertAt: atIndex });
    setNewColumnName('');
    setContextMenu(null);
  };

  const handleConfirmAddColumn = () => {
    const name = newColumnName.trim();
    if (!name) return;
    const columns = Object.keys(tableData[0]);
    if (columns.includes(name)) {
      alert('Column name already exists');
      return;
    }
    const insertAt = showAddColumnModal.insertAt;
    const newData = tableData.map(row => {
      const entries = Object.entries(row);
      entries.splice(insertAt, 0, [name, '']);
      return Object.fromEntries(entries);
    });
    updateData(newData);
    setShowAddColumnModal(null);
    setNewColumnName('');
  };

  const handleDeleteColumn = (colName) => {
    const columns = Object.keys(tableData[0]);
    if (columns.length <= 1) {
      alert('Cannot delete the last column');
      return;
    }
    const newData = tableData.map(row => {
      const newRow = { ...row };
      delete newRow[colName];
      return newRow;
    });
    updateData(newData);
    setContextMenu(null);
  };

  const handleStartRename = (colName) => {
    setRenameColumn(colName);
    setRenameValue(colName);
    setContextMenu(null);
  };

  const handleConfirmRename = () => {
    const newName = renameValue.trim();
    if (!newName || newName === renameColumn) {
      setRenameColumn(null);
      return;
    }
    const columns = Object.keys(tableData[0]);
    if (columns.includes(newName)) {
      alert('Column name already exists');
      return;
    }
    const newData = tableData.map(row => {
      const entries = Object.entries(row).map(([key, val]) =>
        key === renameColumn ? [newName, val] : [key, val]
      );
      return Object.fromEntries(entries);
    });
    updateData(newData);
    setRenameColumn(null);
    setRenameValue('');
  };

  const handleSave = () => {
    try {
      let dataToSave = tableData;
      let headerRow = null;
      // If we have a header row, separate it from table data
      if (hasHeaderRow && tableData.length > 0) {
        headerRow = tableData[0];
        dataToSave = tableData.slice(1);
      }
      const success = onSave(dataToSave, headerRow);
      if (success) {
        setHasChanges(false);
      }
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDownload = () => {
    downloadEditedDataAsCSV(imageName, dataType, tableData);
  };

  const handleRowContextMenu = (e, rowIndex) => {
    e.preventDefault();
    setContextMenu({ type: 'row', rowIndex, x: e.clientX, y: e.clientY });
  };

  const handleColumnContextMenu = (e, colName, colIndex) => {
    e.preventDefault();
    setContextMenu({ type: 'column', colName, colIndex, x: e.clientX, y: e.clientY });
  };

  if (!tableData || tableData.length === 0) {
    return <div className="warning-message">No data available</div>;
  }

  const columns = Object.keys(tableData[0]);

  return (
    <div className="table-column-content">
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th style={{ width: '50px' }}>Action</th>
              {columns.map((col, colIndex) => (
                <th
                  key={col}
                  onContextMenu={(e) => handleColumnContextMenu(e, col, colIndex)}
                  onDoubleClick={() => handleStartRename(col)}
                  title="Double-click to rename, right-click for options"
                >
                  {renameColumn === col ? (
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onBlur={handleConfirmRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleConfirmRename();
                        if (e.key === 'Escape') { setRenameColumn(null); setRenameValue(''); }
                      }}
                      autoFocus
                      className="header-rename-input"
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    col
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, rowIndex) => {
              const isHeaderRow = hasHeaderRow && rowIndex === 0;
              return (
              <tr key={rowIndex} className={isHeaderRow ? 'header-mapping-row' : ''}>
                <td
                  onContextMenu={(e) => !isHeaderRow && handleRowContextMenu(e, rowIndex)}
                  title={isHeaderRow ? 'Header mapping row' : 'Right-click for row options'}
                >
                  {isHeaderRow ? (
                    <span className="header-mapping-label">Header</span>
                  ) : (
                    <button
                      onClick={() => handleDeleteRow(rowIndex)}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#f44336',
                        color: 'white',
                        border: 'none',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        fontSize: '11px'
                      }}
                    >
                      Delete
                    </button>
                  )}
                </td>
                {columns.map((col) => (
                  <td key={`${rowIndex}-${col}`} className="editable-cell">
                    <input
                      type={getInputType(col, row[col])}
                      value={row[col] || ''}
                      onChange={(e) =>
                        handleCellChange(rowIndex, col, e.target.value)
                      }
                    />
                    <button
                      className="cell-expand-btn"
                      onClick={() => setExpandedCell({ rowIndex, col })}
                      title="Expand cell"
                    >
                      &#x26F6;
                    </button>
                  </td>
                ))}
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="button-group">
        <button className="add-row-button" onClick={() => handleInsertRow(tableData.length)}>
          + Add Row
        </button>
        <button className="add-row-button" onClick={() => handleAddColumn(columns.length)} style={{ backgroundColor: '#9c27b0' }}>
          + Add Column
        </button>
        <button
          className="save-button"
          onClick={handleSave}
          style={{ opacity: hasChanges ? 1 : 0.6, cursor: hasChanges ? 'pointer' : 'not-allowed' }}
          disabled={!hasChanges}
        >
          Save Changes
        </button>
        <button
          className="save-button"
          onClick={handleDownload}
          style={{ backgroundColor: '#ff9800' }}
        >
          Download CSV
        </button>
      </div>

      {/* Right-click context menu */}
      {contextMenu && (
        <div
          ref={menuRef}
          className="context-menu"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          {contextMenu.type === 'row' && (
            <>
              <div className="context-menu-item" onClick={() => handleInsertRow(contextMenu.rowIndex)}>
                Insert row above
              </div>
              <div className="context-menu-item" onClick={() => handleInsertRow(contextMenu.rowIndex + 1)}>
                Insert row below
              </div>
              <div className="context-menu-divider" />
              <div className="context-menu-item context-menu-danger" onClick={() => handleDeleteRow(contextMenu.rowIndex)}>
                Delete row
              </div>
            </>
          )}
          {contextMenu.type === 'column' && (
            <>
              <div className="context-menu-item" onClick={() => handleStartRename(contextMenu.colName)}>
                Rename column
              </div>
              <div className="context-menu-divider" />
              <div className="context-menu-item" onClick={() => handleAddColumn(contextMenu.colIndex)}>
                Insert column left
              </div>
              <div className="context-menu-item" onClick={() => handleAddColumn(contextMenu.colIndex + 1)}>
                Insert column right
              </div>
              <div className="context-menu-divider" />
              <div className="context-menu-item context-menu-danger" onClick={() => handleDeleteColumn(contextMenu.colName)}>
                Delete column "{contextMenu.colName}"
              </div>
            </>
          )}
        </div>
      )}

      {/* Add column name modal */}
      {showAddColumnModal && (
        <div className="cell-modal-overlay" onClick={() => setShowAddColumnModal(null)}>
          <div className="cell-modal" onClick={(e) => e.stopPropagation()} style={{ width: '360px' }}>
            <div className="cell-modal-header">
              <span className="cell-modal-title">New Column Name</span>
              <button className="cell-modal-close" onClick={() => setShowAddColumnModal(null)}>X</button>
            </div>
            <div style={{ padding: '16px', display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={newColumnName}
                onChange={(e) => setNewColumnName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConfirmAddColumn()}
                placeholder="Enter column name"
                autoFocus
                style={{ flex: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '4px', fontSize: '13px' }}
              />
              <button
                onClick={handleConfirmAddColumn}
                style={{ padding: '8px 16px', backgroundColor: '#9c27b0', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '13px' }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cell expand modal */}
      {expandedCell && (
        <div className="cell-modal-overlay" onClick={() => setExpandedCell(null)}>
          <div className="cell-modal" onClick={(e) => e.stopPropagation()}>
            <div className="cell-modal-header">
              <span className="cell-modal-title">
                Row {expandedCell.rowIndex + 1} — {expandedCell.col}
              </span>
              <button
                className="cell-modal-close"
                onClick={() => setExpandedCell(null)}
              >
                X
              </button>
            </div>
            <textarea
              className="cell-modal-textarea"
              value={tableData[expandedCell.rowIndex]?.[expandedCell.col] || ''}
              onChange={(e) =>
                handleCellChange(expandedCell.rowIndex, expandedCell.col, e.target.value)
              }
              autoFocus
            />
          </div>
        </div>
      )}
    </div>
  );
};

const getInputType = () => {
  // Always use text input — values may have locale-specific formatting
  // (e.g. "131,428.57" with comma as thousands separator) which is
  // invalid for <input type="number"> and causes the field to appear empty.
  return 'text';
};

export default DataTable;
