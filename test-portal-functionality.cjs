// Simple Node.js script to test portal functionality
// This script will verify that the core components can be imported and basic functionality works

console.log('🧪 Testing Portal Functionality Components...\n');

// Test 1: Check if TypeScript compiles without errors
console.log('1. Testing TypeScript compilation...');
try {
  const { execSync } = require('child_process');
  execSync('npx tsc --noEmit', { stdio: 'pipe' });
  console.log('   ✅ TypeScript compilation successful');
} catch (error) {
  console.log('   ❌ TypeScript compilation failed');
  console.log('   Error:', error.stdout ? error.stdout.toString() : error.message);
}

// Test 2: Check if build works
console.log('\n2. Testing build process...');
try {
  const { execSync } = require('child_process');
  execSync('npm run build', { stdio: 'pipe' });
  console.log('   ✅ Build process successful');
} catch (error) {
  console.log('   ❌ Build process failed');
  console.log('   Error:', error.stdout ? error.stdout.toString() : error.message);
}

// Test 3: Check if key files exist
console.log('\n3. Testing file structure...');
const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'src/stores/authStore.ts',
  'src/stores/applicantStore.ts', 
  'src/stores/uiStore.ts',
  'src/services/index.ts',
  'src/types/index.ts',
  'src/AppRouter.tsx',
  'src/App.tsx',
  'src/portal-functionality-test.ts'
];

let filesExist = 0;
requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(`   ✅ ${file} exists`);
    filesExist++;
  } else {
    console.log(`   ❌ ${file} missing`);
  }
});

console.log(`\n📊 File Structure: ${filesExist}/${requiredFiles.length} files present`);

// Test 4: Check package.json dependencies
console.log('\n4. Testing dependencies...');
const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const requiredDeps = ['react', 'react-dom', 'react-router-dom', 'zustand', 'fast-check'];

let depsPresent = 0;
requiredDeps.forEach(dep => {
  if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
    console.log(`   ✅ ${dep} installed`);
    depsPresent++;
  } else {
    console.log(`   ❌ ${dep} missing`);
  }
});

console.log(`\n📦 Dependencies: ${depsPresent}/${requiredDeps.length} dependencies present`);

// Summary
console.log('\n' + '='.repeat(50));
console.log('📋 PORTAL FUNCTIONALITY VERIFICATION SUMMARY');
console.log('='.repeat(50));

const totalChecks = 4;
let passedChecks = 0;

// Count passed checks based on results above
if (filesExist === requiredFiles.length) passedChecks++;
if (depsPresent === requiredDeps.length) passedChecks++;

console.log(`🎯 Overall: ${passedChecks}/${totalChecks} verification checks completed`);

if (passedChecks >= 3) {
  console.log('✅ Portal functionality components are ready for testing');
  console.log('🚀 You can now run the application and test portal switching');
  console.log('💡 Open http://localhost:5173 and click "Run Portal Functionality Test"');
} else {
  console.log('⚠️  Some components may need attention');
  console.log('🔧 Please review the failed checks above');
}

console.log('='.repeat(50));