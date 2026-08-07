import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FILES_TO_DELETE = [
  'app.py',
  'models.py',
  'coffeeshop.db',
  'requirements.txt',
  '.git_pushed'
];

const DIRS_TO_DELETE = [
  'templates',
  'static'
];

console.log('\n==================================================');
console.log('   SATHYABAMA CAFE - LEGACY FLASK CLEANUP SCRIPT');
console.log('==================================================\n');

// Delete files
FILES_TO_DELETE.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log(`✓ Deleted file: ${file}`);
    } catch (err) {
      console.error(`✗ Error deleting file ${file}:`, err.message);
    }
  }
});

// Delete directories
DIRS_TO_DELETE.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (fs.existsSync(dirPath)) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`✓ Deleted directory: ${dir}`);
    } catch (err) {
      console.error(`✗ Error deleting directory ${dir}:`, err.message);
    }
  }
});

console.log('\n==================================================');
console.log('   ✓ CLEANUP COMPLETE!');
console.log('==================================================\n');
