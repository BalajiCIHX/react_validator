# Backend Configuration

Copy this to `.env` in the server directory and update paths:

```env
PORT=5000

# Paths (match your Streamlit .env)
METADATA_CSV_PATH=/mnt/ihxaidata01/balajic/manulife/Batch001/master_dir/
IMAGES_PATH=/mnt/ihxaidata01/nithilanv/multilang/vietnamese/MR_Superset/
EDITED_DATA_SAVE_PATH=/home/balajic/claude/react_validator/meta.csv

# CORS
CORS_ORIGIN=http://localhost:3000
```

## Example Path Resolution

For metadata file: `823016546_page_9_meta.csv`

| Variable | Value |
|----------|-------|
| claimId | `823016546` |
| imageName | `823016546_page_9.png` |
| Full Image Path | `/mnt/ihxaidata01/nithilanv/multilang/vietnamese/MR_Superset/823016546/823016546_page_9.png` |

## API Endpoints

### GET `/api/documents/list`
Returns list of all valid documents (where metadata, table, and image all exist).

**Response:**
```json
{
  "success": true,
  "count": 3,
  "documents": [
    { "imageName": "823016546_page_9.png", "metaFile": "823016546_page_9_meta.csv" },
    { "imageName": "823016546_page_10.png", "metaFile": "823016546_page_10_meta.csv" },
    { "imageName": "823016546_page_14.png", "metaFile": "823016546_page_14_meta.csv" }
  ]
}
```

---

### GET `/api/documents/:imageName`
Returns metadata and table data for a specific document.

**Response:**
```json
{
  "success": true,
  "imageName": "823016546_page_9.png",
  "metadata": [ {...}, {...} ],
  "tableInfo": [ {...}, {...} ]
}
```

---

### GET `/api/documents/:imageName/image`
Returns image as base64.

**Response:**
```json
{
  "success": true,
  "imageName": "823016546_page_9.png",
  "imageData": "data:image/png;base64,iVBORw0KGgo..."
}
```

---

### POST `/api/documents/:imageName/save`
Save edited metadata or table data.

**Request Body:**
```json
{
  "dataType": "metadata",
  "data": [ {...}, {...} ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "metadata saved successfully",
  "filePath": "/home/balajic/claude/react_validator/meta.csv/823016546_page_9_metadata_edited.csv"
}
```
