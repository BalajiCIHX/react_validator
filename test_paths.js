require('dotenv').config({ path: './server/.env' });
const fs = require('fs');
const path = require('path');

const metadataDir = process.env.METADATA_CSV_PATH;
const imagesDir = process.env.IMAGES_PATH;

console.log('METADATA_CSV_PATH:', metadataDir);
console.log('IMAGES_PATH:', imagesDir);
console.log('');

if (!fs.existsSync(metadataDir)) {
  console.log('ERROR: Metadata dir does not exist');
  process.exit(1);
}

const files = fs.readdirSync(metadataDir).filter(f => f.endsWith('_meta.csv')).slice(0, 3);
console.log('Sample meta files found:', files.length);

files.forEach(metaFile => {
  const claimId = metaFile.split('_')[0];
  const imageName = metaFile.replace('_meta.csv', '.png');
  const imagePath = path.join(imagesDir, claimId, imageName);
  const tablePath = path.join(metadataDir, metaFile.replace('_meta.csv', '_table.csv'));
  
  console.log('');
  console.log('File:', metaFile);
  console.log('  Table exists:', fs.existsSync(tablePath));
  console.log('  Image path:', imagePath);
  console.log('  Image exists:', fs.existsSync(imagePath));
});
