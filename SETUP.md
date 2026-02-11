# React Data Validator with Backend

A React frontend + Node.js/Express backend application for validating extracted document data with automatic folder scanning (like the Streamlit app).

## Architecture

- **Frontend**: React app on port 3000
- **Backend**: Express server on port 5000 (scans folders, serves API endpoints)
- **Communication**: Axios HTTP client calls REST endpoints

## Installation

```bash
cd react_validator
npm install
```

## Configuration

Edit `server/.env` with your folder paths:

```env
PORT=5000
METADATA_CSV_PATH=/mnt/ihxaidata01/balajic/manulife/Batch001/master_dir/
IMAGES_PATH=/mnt/ihxaidata01/nithilanv/multilang/vietnamese/MR_Superset/823020433/
EDITED_DATA_SAVE_PATH=/home/balajic/claude/react_validator/meta.csv
CORS_ORIGIN=http://localhost:3000
```

## Running

### Start both frontend and backend together:
```bash
npm run dev
```

### Or run separately:
```bash
# Terminal 1 - Backend
npm run server:dev

# Terminal 2 - Frontend
npm start
```

Backend runs on `http://localhost:5000`
Frontend runs on `http://localhost:3000`

## How It Works

1. **Backend** scans `METADATA_CSV_PATH` on startup for all `*_meta.csv` files
2. For each metadata file, it checks if corresponding `*_table.csv` and `.png` image exist
3. **Frontend** calls backend API to get list of valid documents
4. User can navigate through documents with Previous/Next buttons
5. **Toggle** switches between metadata and table information views
6. **Edit** table cells directly
7. **Save** uploads edited data via POST to backend, which persists to `EDITED_DATA_SAVE_PATH`

## API Endpoints

See [server/API.md](server/API.md) for complete endpoint documentation.

- `GET /api/documents/list` - List all valid documents
- `GET /api/documents/:imageName` - Get metadata & table data
- `GET /api/documents/:imageName/image` - Get image as base64
- `POST /api/documents/:imageName/save` - Save edited data

## Features

✅ Automatic folder scanning (no manual uploads)
✅ Image preview + editable tables side-by-side
✅ Toggle between metadata and table views
✅ Auto-save with server persistence
✅ Add/delete rows dynamically
✅ Download CSV export
✅ Navigation (Prev/Next/Jump)

## Troubleshooting

**"No valid documents found"**
- Check that `METADATA_CSV_PATH`, `IMAGES_PATH` exist and contain files with matching names
- Verify naming pattern: `file_meta.csv`, `file_table.csv`, `file.png`

**CORS errors**
- Ensure backend is running on port 5000
- Frontend is correctly configured to call `http://localhost:5000/api`

**Backend errors**
- Check `server/.env` paths are correct
- Verify Node.js v16+ installed
