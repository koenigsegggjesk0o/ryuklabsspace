const Jimp = require('jimp');
const fs = require('fs');
const path = require('path');

const CHARS = ['@', '#', 'S', '%', '?', '*', '+', ';', ':', ',', '.'];

// Helper to rgb to hex
function rgbToHex(r, g, b) {
  return "#" + (1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1);
}

async function run() {
  const imagePath = path.join(__dirname, '../public/yuan pixell.png');
  const outputPath = path.join(__dirname, '../src/components/apps/terminal/yuan_ascii.json');
  
  console.log('Loading image from:', imagePath);
  try {
    const image = await Jimp.read(imagePath);
    console.log('Loaded image:', image.bitmap.width, 'x', image.bitmap.height);
    
    // Resize for terminal. summer_ascii is about ~80 columns wide.
    const MAX_WIDTH = 90;
    
    // Terminal characters are usually ~2x as tall as they are wide.
    // So we scale height by 0.5 to compensate aspect ratio
    image.resize(MAX_WIDTH, Jimp.AUTO);
    image.resize(image.bitmap.width, image.bitmap.height * 0.5);
    
    const lines = [];
    
    for (let y = 0; y < image.bitmap.height; y++) {
      let currentLine = "";
      let currentColor = null;
      
      for (let x = 0; x < image.bitmap.width; x++) {
        const hex = image.getPixelColor(x, y);
        const rgba = Jimp.intToRGBA(hex);
        
        const r = rgba.r;
        const g = rgba.g;
        const b = rgba.b;
        
        // Calculate brightness
        const brightness = (0.299 * r + 0.587 * g + 0.114 * b);
        const charIdx = Math.floor((brightness / 255) * (CHARS.length - 1));
        const char = CHARS[charIdx];
        
        const colorHex = rgbToHex(r, g, b);
        
        if (currentColor !== colorHex) {
          if (currentColor !== null) {
            currentLine += "</span>";
          }
          currentLine += `<span style="color:${colorHex}">`;
          currentColor = colorHex;
        }
        
        // Escape HTML special chars
        let safeChar = char;
        if (safeChar === '<') safeChar = '&lt;';
        if (safeChar === '>') safeChar = '&gt;';
        if (safeChar === '&') safeChar = '&amp;';
        if (safeChar === '"') safeChar = '&quot;';
        
        currentLine += safeChar;
      }
      
      if (currentColor !== null) {
        currentLine += "</span>";
      }
      lines.push(currentLine);
    }
    
    fs.writeFileSync(outputPath, JSON.stringify(lines, null, 2));
    console.log('Successfully wrote ascii to:', outputPath);
  } catch (err) {
    console.error('Error:', err);
  }
}

run();
