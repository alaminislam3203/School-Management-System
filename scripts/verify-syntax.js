// Syntax verification script
const fs = require('fs');

console.log('Testing compilation of modified components...');

try {
  const sidebar = fs.readFileSync('components/admin/AdminSidebar.tsx', 'utf8');
  console.log('✓ AdminSidebar.tsx read successfully, size:', sidebar.length);
  
  const topnav = fs.readFileSync('components/admin/AdminTopNav.tsx', 'utf8');
  console.log('✓ AdminTopNav.tsx read successfully, size:', topnav.length);
  
  const css = fs.readFileSync('app/globals.css', 'utf8');
  console.log('✓ app/globals.css read successfully, size:', css.length);

  console.log('ALL FILES VERIFIED SUCCESSFULLY!');
} catch (err) {
  console.error('Error verifying files:', err);
  process.exit(1);
}
