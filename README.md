# React Data Validator

A React application for validating extracted document data with image preview and editable tables.

## Features

✅ **File Upload** - Upload metadata CSV, table CSV, and image files
✅ **Side-by-side Layout** - Image on left, table on right
✅ **Toggle Views** - Switch between metadata and table information  
✅ **Editable Tables** - Edit cells directly in the table
✅ **Auto-Save** - Save edits to browser localStorage
✅ **Add/Delete Rows** - Manage table rows dynamically
✅ **Download CSV** - Export edited data as CSV
✅ **Navigation** - Previous/Next buttons and dropdown selector

## Project Structure

```
react_validator/
├── public/
│   └── index.html           # HTML entry point
├── src/
│   ├── components/
│   │   ├── App.js           # Main app component
│   │   ├── Navigation.js    # Navigation bar component
│   │   ├── ImagePreview.js  # Image display component
│   │   └── DataTable.js     # Editable table component
│   ├── utils/
│   │   ├── fileLoader.js    # File loading utilities
│   │   └── storageManager.js # LocalStorage management
│   ├── styles/
│   │   ├── index.css        # Global styles
│   │   └── App.css          # App styles
│   └── index.js             # React entry point
├── package.json             # Dependencies
└── README.md                # This file
```

## Installation & Setup

### 1. Install Dependencies

```bash
cd react_validator
npm install
```

### 2. Start Development Server

```bash
npm start
```

The app will open at `http://localhost:3000`

## Usage

1. **Upload Files**:
   - Select metadata CSV files (*_meta.csv)
   - Select table CSV files (*_table.csv)
   - Select corresponding PNG images
   - Click "Load Documents"

2. **Navigate**:
   - Use "Prev/Next" buttons or dropdown to switch between documents
   - Counter shows current position

3. **Edit Data**:
   - Click on any cell to edit
   - Add new rows with "+ Add Row"
   - Delete rows with "Delete" button

4. **Save**:
   - Click "Save Changes" to save to browser storage
   - Click "Download CSV" to export

5. **Toggle Views**:
   - Use "Toggle" button to switch between metadata and table info
   - Previous edits are preserved

## Technologies

- **React 18** - UI framework
- **PapaParse** - CSV parsing
- **CSS3** - Styling
- **localStorage** - Client-side data persistence

## Data Flow

```
Upload Files
    ↓
Load to Memory
    ↓
Display Image + Table
    ↓
Edit Cells
    ↓
Save to localStorage
    ↓
Download as CSV (optional)
```

## Browser Compatibility

- Chrome/Chromium
- Firefox
- Safari
- Edge

## Notes

- Data is saved to browser localStorage (cleared when cache is cleared)
- All processing happens client-side (no server required)
- CSV files are parsed using PapaParse library
- Images must be PNG format



# How to start

1. Kill any old processes on the ports (if needed)
 commands:
 fuser -k 8000/tcp 2>/dev/null
 fuser -k 8001/tcp 2>/dev/null

2. Start the backend server
 commands:
 cd /home/balajic/claude/react_validator node server/index.js &

 This starts the Express API on http://0.0.0.0:8001

3. Start teh frontend
 Commands:
 cd /home/balajic/claude/react_validator HOST=0.0.0.0 PORT=8000 npm start

 This starts the React dev server on http://0.0.0.0:8000

 Or start both at once
 cd /home/balajic/claude/react_validator HOST=0.0.0.0 PORT=8000 npm run dev

 This uses "concurrently" to launch both backend and frontend together.


# Docker
# Start
docker-compose up -d

# Stop
docker-compose down

# Rebuild after code changes
docker-compose up --build -d

# View logs
docker-compose logs -f
Dev mode still works — App.js auto-detects: if port is 3000 (npm start), it hits http://hostname:8001/api directly. In production (Nginx), it uses relative /api