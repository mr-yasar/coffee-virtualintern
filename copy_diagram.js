import fs from 'fs';
import path from 'path';

const source = "C:\\Users\\mdyas\\.gemini\\antigravity-ide\\brain\\9627d056-4593-4521-85db-299246fdfd72\\architecture_diagram_sathyabama_1786077983949.png";
const destination = path.join(process.cwd(), "architecture_diagram.png");

if (fs.existsSync(source)) {
  try {
    fs.copyFileSync(source, destination);
    console.log("\n==================================================");
    console.log("✓ SUCCESS: New Sathyabama Cafe architecture diagram copied to:");
    console.log(destination);
    console.log("==================================================\n");
  } catch (err) {
    console.error("Error copying file:", err);
  }
} else {
  console.log("Source file not found at: " + source);
}
