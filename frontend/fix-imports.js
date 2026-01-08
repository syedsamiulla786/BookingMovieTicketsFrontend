const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  { file: 'src/App.jsx', search: './context/', replace: './components/context/' },
  { file: 'src/pages/LoginPage.jsx', search: '../context/', replace: '../components/context/' },
  { file: 'src/pages/SignupPage.jsx', search: '../context/', replace: '../components/context/' },
  { file: 'src/pages/BookingPage.jsx', search: '../context/', replace: '../components/context/' },
  { file: 'src/pages/ProfilePage.jsx', search: '../context/', replace: '../components/context/' },
  { file: 'src/pages/MyTicketsPage.jsx', search: '../context/', replace: '../components/context/' },
  { file: 'src/pages/AdminDashboardPage.jsx', search: '../context/', replace: '../components/context/' },
];

filesToUpdate.forEach(({ file, search, replace }) => {
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    content = content.replace(new RegExp(search, 'g'), replace);
    fs.writeFileSync(file, content);
    console.log(`Updated: ${file}`);
  } else {
    console.log(`File not found: ${file}`);
  }
});

console.log('All imports updated!');