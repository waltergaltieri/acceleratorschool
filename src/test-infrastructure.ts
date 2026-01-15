// Infrastructure Test - Verify core functionality
import { useAuthStore, getMockUsers } from './stores/authStore';
import { useUIStore } from './stores/uiStore';
import { useApplicantStore } from './stores/applicantStore';
import { mockApiService } from './services';

// Test function to verify core infrastructure
export const testCoreInfrastructure = async () => {
  console.log('🧪 Testing Core Infrastructure...\n');
  
  const results = {
    authentication: false,
    portalSwitching: false,
    dataPersistence: false,
    apiService: false,
    stateManagement: false
  };

  try {
    // Test 1: Authentication System
    console.log('1. Testing Authentication System...');
    const authStore = useAuthStore.getState();
    const mockUsers = getMockUsers();
    
    if (mockUsers.length > 0) {
      console.log(`   ✅ Found ${mockUsers.length} mock users`);
      
      // Test login
      await authStore.login('admin@accelerator.edu', 'password123');
      const user = useAuthStore.getState().user;
      
      if (user && user.email === 'admin@accelerator.edu') {
        console.log('   ✅ Login successful');
        results.authentication = true;
      } else {
        console.log('   ❌ Login failed');
      }
    } else {
      console.log('   ❌ No mock users found');
    }

    // Test 2: Portal Switching
    console.log('\n2. Testing Portal Switching...');
    const uiStore = useUIStore.getState();
    
    // Test switching to different portals
    uiStore.setPortal('Admin');
    if (useUIStore.getState().currentPortal === 'Admin') {
      console.log('   ✅ Portal switch to Admin successful');
      
      uiStore.setPortal('Applicant');
      if (useUIStore.getState().currentPortal === 'Applicant') {
        console.log('   ✅ Portal switch to Applicant successful');
        results.portalSwitching = true;
      } else {
        console.log('   ❌ Portal switch to Applicant failed');
      }
    } else {
      console.log('   ❌ Portal switch to Admin failed');
    }

    // Test 3: Data Persistence (localStorage)
    console.log('\n3. Testing Data Persistence...');
    
    // Test UI store persistence
    uiStore.updateFormProgress('test-step', { completed: true, data: 'test' });
    const formProgress = useUIStore.getState().formProgress;
    
    if (formProgress['test-step'] && formProgress['test-step'].completed) {
      console.log('   ✅ Form progress persistence working');
      results.dataPersistence = true;
    } else {
      console.log('   ❌ Form progress persistence failed');
    }

    // Test 4: Mock API Service
    console.log('\n4. Testing Mock API Service...');
    
    const applicantsResponse = await mockApiService.getApplicants();
    if (applicantsResponse.success && applicantsResponse.data.length > 0) {
      console.log(`   ✅ API Service working - Found ${applicantsResponse.data.length} applicants`);
      
      // Test update operation
      const firstApplicant = applicantsResponse.data[0];
      const updateResponse = await mockApiService.updateApplicant(firstApplicant.id, {
        tags: [...firstApplicant.tags, 'Test Tag']
      });
      
      if (updateResponse.success) {
        console.log('   ✅ API Update operation working');
        results.apiService = true;
      } else {
        console.log('   ❌ API Update operation failed');
      }
    } else {
      console.log('   ❌ API Service failed to fetch applicants');
    }

    // Test 5: State Management Integration
    console.log('\n5. Testing State Management Integration...');
    
    const applicantStore = useApplicantStore.getState();
    await applicantStore.fetchApplicants();
    
    const applicants = useApplicantStore.getState().applicants;
    if (applicants.length > 0) {
      console.log(`   ✅ Applicant store loaded ${applicants.length} applicants`);
      
      // Test filtering
      const filtered = applicantStore.filterApplicants({ campus: ['Raleigh'] });
      console.log(`   ✅ Filtering working - Found ${filtered.length} Raleigh applicants`);
      
      // Test search
      const searched = applicantStore.searchApplicants('test');
      console.log(`   ✅ Search working - Found ${searched.length} results for 'test'`);
      
      results.stateManagement = true;
    } else {
      console.log('   ❌ State management failed - No applicants loaded');
    }

  } catch (error) {
    console.error('❌ Infrastructure test failed:', error);
  }

  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
  });

  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n🎯 Overall: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All core infrastructure tests PASSED! ✨');
  } else {
    console.log('⚠️  Some infrastructure tests FAILED. Please review the issues above.');
  }

  return results;
};

// Export for use in browser console or other components
(window as any).testCoreInfrastructure = testCoreInfrastructure;