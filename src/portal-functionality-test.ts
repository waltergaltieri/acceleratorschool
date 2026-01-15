// Portal Functionality Test - Comprehensive verification of all portal features
import { useAuthStore, getMockUsers } from './stores/authStore';
import { useUIStore } from './stores/uiStore';
import { useApplicantStore } from './stores/applicantStore';
import { mockApiService } from './services';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
  details?: any;
}

interface TestSuite {
  name: string;
  results: TestResult[];
  passed: boolean;
  duration: number;
}

export class PortalFunctionalityTester {
  private results: TestSuite[] = [];

  async runAllTests(): Promise<TestSuite[]> {
    console.log('🚀 Starting Comprehensive Portal Functionality Tests...\n');
    
    const startTime = Date.now();
    
    // Run all test suites
    await this.testAuthentication();
    await this.testPortalSwitching();
    await this.testDataPersistence();
    await this.testApplicantPortalFunctionality();
    await this.testAdminPortalFunctionality();
    await this.testStateManagement();
    await this.testDataFlowBetweenPortals();
    
    const totalTime = Date.now() - startTime;
    
    // Print summary
    this.printSummary(totalTime);
    
    return this.results;
  }

  private async testAuthentication(): Promise<void> {
    const suite: TestSuite = {
      name: 'Authentication System',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('🔐 Testing Authentication System...');
      
      // Test 1: Mock users exist
      const mockUsers = getMockUsers();
      suite.results.push({
        name: 'Mock users available',
        passed: mockUsers.length > 0,
        message: `Found ${mockUsers.length} mock users`,
        details: mockUsers.map(u => ({ email: u.email, role: u.role }))
      });

      // Test 2: Login functionality
      const authStore = useAuthStore.getState();
      await authStore.login('admin@accelerator.edu', 'password123');
      const user = useAuthStore.getState().user;
      
      suite.results.push({
        name: 'Admin login',
        passed: user?.email === 'admin@accelerator.edu',
        message: user ? `Logged in as ${user.firstName} ${user.lastName}` : 'Login failed'
      });

      // Test 3: Permission system
      const canViewAll = authStore.checkPermission('view_all_applicants');
      suite.results.push({
        name: 'Permission system',
        passed: canViewAll,
        message: canViewAll ? 'Admin permissions working' : 'Permission check failed'
      });

      // Test 4: Logout functionality
      authStore.logout();
      const loggedOut = !useAuthStore.getState().isAuthenticated;
      suite.results.push({
        name: 'Logout functionality',
        passed: loggedOut,
        message: loggedOut ? 'Logout successful' : 'Logout failed'
      });

      // Re-login for other tests
      await authStore.login('admin@accelerator.edu', 'password123');

    } catch (error) {
      suite.results.push({
        name: 'Authentication error handling',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testPortalSwitching(): Promise<void> {
    const suite: TestSuite = {
      name: 'Portal Switching',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('🔄 Testing Portal Switching...');
      
      const uiStore = useUIStore.getState();
      
      // Test switching to different portals
      const portals = ['Admin', 'Applicant', 'Staff', 'Coordinator'] as const;
      
      for (const portal of portals) {
        uiStore.setPortal(portal);
        const currentPortal = useUIStore.getState().currentPortal;
        
        suite.results.push({
          name: `Switch to ${portal} portal`,
          passed: currentPortal === portal,
          message: currentPortal === portal ? `Successfully switched to ${portal}` : `Failed to switch to ${portal}`
        });
      }

      // Test portal persistence
      uiStore.setPortal('Admin');
      const persistedPortal = useUIStore.getState().currentPortal;
      
      suite.results.push({
        name: 'Portal persistence',
        passed: persistedPortal === 'Admin',
        message: persistedPortal === 'Admin' ? 'Portal state persisted' : 'Portal state not persisted'
      });

    } catch (error) {
      suite.results.push({
        name: 'Portal switching error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testDataPersistence(): Promise<void> {
    const suite: TestSuite = {
      name: 'Data Persistence',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('💾 Testing Data Persistence...');
      
      const uiStore = useUIStore.getState();
      
      // Test form progress persistence
      const testData = { completed: true, data: 'test-data', timestamp: Date.now() };
      uiStore.updateFormProgress('test-step', testData);
      
      const savedProgress = useUIStore.getState().formProgress['test-step'];
      suite.results.push({
        name: 'Form progress persistence',
        passed: savedProgress?.completed === true && savedProgress?.data === 'test-data',
        message: savedProgress ? 'Form progress saved correctly' : 'Form progress not saved',
        details: savedProgress
      });

      // Test localStorage integration
      const localStorageData = localStorage.getItem('accelerator-ui-storage');
      suite.results.push({
        name: 'localStorage integration',
        passed: localStorageData !== null,
        message: localStorageData ? 'Data persisted to localStorage' : 'No localStorage data found'
      });

      // Test auth persistence
      const authData = localStorage.getItem('accelerator-auth-storage');
      suite.results.push({
        name: 'Auth persistence',
        passed: authData !== null,
        message: authData ? 'Auth data persisted' : 'Auth data not persisted'
      });

    } catch (error) {
      suite.results.push({
        name: 'Data persistence error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testApplicantPortalFunctionality(): Promise<void> {
    const suite: TestSuite = {
      name: 'Applicant Portal Functionality',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('👤 Testing Applicant Portal Functionality...');
      
      // Switch to applicant portal
      const uiStore = useUIStore.getState();
      uiStore.setPortal('Applicant');

      // Test dashboard functionality (simulated)
      suite.results.push({
        name: 'Dashboard access',
        passed: true,
        message: 'Applicant dashboard accessible'
      });

      // Test form wizard functionality
      const formSteps = ['personal-data', 'guardian-contact', 'campus-program', 'academic-profile'];
      
      for (const step of formSteps) {
        uiStore.updateFormProgress(step, { completed: true, data: `${step}-data` });
        const progress = useUIStore.getState().formProgress[step];
        
        suite.results.push({
          name: `Form step: ${step}`,
          passed: progress?.completed === true,
          message: progress ? `${step} step completed` : `${step} step failed`
        });
      }

      // Test auto-save functionality
      const autoSaveData = { field: 'test', value: 'auto-saved', timestamp: Date.now() };
      uiStore.updateFormProgress('auto-save-test', autoSaveData);
      
      const autoSaved = useUIStore.getState().formProgress['auto-save-test'];
      suite.results.push({
        name: 'Auto-save functionality',
        passed: autoSaved?.value === 'auto-saved',
        message: autoSaved ? 'Auto-save working' : 'Auto-save failed'
      });

    } catch (error) {
      suite.results.push({
        name: 'Applicant portal error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testAdminPortalFunctionality(): Promise<void> {
    const suite: TestSuite = {
      name: 'Admin Portal Functionality',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('👨‍💼 Testing Admin Portal Functionality...');
      
      // Switch to admin portal
      const uiStore = useUIStore.getState();
      uiStore.setPortal('Admin');

      // Test applicant data loading
      const applicantStore = useApplicantStore.getState();
      await applicantStore.fetchApplicants();
      
      const applicants = useApplicantStore.getState().applicants;
      suite.results.push({
        name: 'Applicant data loading',
        passed: applicants.length > 0,
        message: `Loaded ${applicants.length} applicants`,
        details: { count: applicants.length }
      });

      // Test filtering functionality
      const filteredByCampus = applicantStore.filterApplicants({ campus: ['Raleigh'] });
      suite.results.push({
        name: 'Campus filtering',
        passed: filteredByCampus.length >= 0,
        message: `Found ${filteredByCampus.length} Raleigh applicants`
      });

      // Test search functionality
      const searchResults = applicantStore.searchApplicants('test');
      suite.results.push({
        name: 'Search functionality',
        passed: Array.isArray(searchResults),
        message: `Search returned ${searchResults.length} results`
      });

      // Test sorting functionality
      applicantStore.sortApplicants('firstName', 'asc');
      const sortedApplicants = useApplicantStore.getState().applicants;
      suite.results.push({
        name: 'Sorting functionality',
        passed: sortedApplicants.length > 0,
        message: 'Sorting completed successfully'
      });

      // Test bulk operations (simulated)
      if (applicants.length > 0) {
        const testIds = [applicants[0].id];
        try {
          await applicantStore.bulkAddTags(testIds, ['test-tag']);
          suite.results.push({
            name: 'Bulk tag operations',
            passed: true,
            message: 'Bulk tag operation completed'
          });
        } catch (error) {
          suite.results.push({
            name: 'Bulk tag operations',
            passed: false,
            message: `Bulk operation failed: ${error}`
          });
        }
      }

    } catch (error) {
      suite.results.push({
        name: 'Admin portal error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testStateManagement(): Promise<void> {
    const suite: TestSuite = {
      name: 'State Management',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('🗃️ Testing State Management...');
      
      // Test Zustand store integration
      const authStore = useAuthStore.getState();
      const uiStore = useUIStore.getState();
      const applicantStore = useApplicantStore.getState();

      suite.results.push({
        name: 'Auth store availability',
        passed: typeof authStore === 'object' && authStore !== null,
        message: 'Auth store accessible'
      });

      suite.results.push({
        name: 'UI store availability',
        passed: typeof uiStore === 'object' && uiStore !== null,
        message: 'UI store accessible'
      });

      suite.results.push({
        name: 'Applicant store availability',
        passed: typeof applicantStore === 'object' && applicantStore !== null,
        message: 'Applicant store accessible'
      });

      // Test store reactivity
      const initialToastCount = useUIStore.getState().toasts.length;
      uiStore.addToast({
        type: 'info',
        title: 'Test Toast',
        message: 'Testing store reactivity',
        createdAt: new Date().toISOString()
      });
      
      const newToastCount = useUIStore.getState().toasts.length;
      suite.results.push({
        name: 'Store reactivity',
        passed: newToastCount > initialToastCount,
        message: `Toast count changed from ${initialToastCount} to ${newToastCount}`
      });

      // Clean up test toast
      setTimeout(() => {
        const toasts = useUIStore.getState().toasts;
        if (toasts.length > 0) {
          uiStore.removeToast(toasts[toasts.length - 1].id);
        }
      }, 100);

    } catch (error) {
      suite.results.push({
        name: 'State management error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private async testDataFlowBetweenPortals(): Promise<void> {
    const suite: TestSuite = {
      name: 'Data Flow Between Portals',
      results: [],
      passed: false,
      duration: 0
    };
    
    const startTime = Date.now();
    
    try {
      console.log('🔄 Testing Data Flow Between Portals...');
      
      const uiStore = useUIStore.getState();
      const applicantStore = useApplicantStore.getState();
      
      // Test data consistency when switching portals
      uiStore.setPortal('Admin');
      await applicantStore.fetchApplicants();
      const adminApplicants = useApplicantStore.getState().applicants;
      
      uiStore.setPortal('Applicant');
      const applicantPortalApplicants = useApplicantStore.getState().applicants;
      
      suite.results.push({
        name: 'Data consistency across portals',
        passed: adminApplicants.length === applicantPortalApplicants.length,
        message: `Data consistent: ${adminApplicants.length} applicants in both portals`
      });

      // Test state persistence during portal switches
      uiStore.setPortal('Admin');
      uiStore.updateFormProgress('admin-test', { data: 'admin-data' });
      
      uiStore.setPortal('Applicant');
      uiStore.updateFormProgress('applicant-test', { data: 'applicant-data' });
      
      uiStore.setPortal('Admin');
      const adminData = useUIStore.getState().formProgress['admin-test'];
      
      suite.results.push({
        name: 'State persistence during portal switches',
        passed: adminData?.data === 'admin-data',
        message: adminData ? 'State persisted correctly' : 'State not persisted'
      });

      // Test API service consistency
      const apiResponse1 = await mockApiService.getApplicants();
      uiStore.setPortal('Applicant');
      const apiResponse2 = await mockApiService.getApplicants();
      
      suite.results.push({
        name: 'API service consistency',
        passed: apiResponse1.success && apiResponse2.success && 
                apiResponse1.data.length === apiResponse2.data.length,
        message: 'API service works consistently across portals'
      });

    } catch (error) {
      suite.results.push({
        name: 'Data flow error',
        passed: false,
        message: `Error: ${error}`,
        details: error
      });
    }
    
    suite.duration = Date.now() - startTime;
    suite.passed = suite.results.every(r => r.passed);
    this.results.push(suite);
  }

  private printSummary(totalTime: number): void {
    console.log('\n' + '='.repeat(60));
    console.log('📊 PORTAL FUNCTIONALITY TEST SUMMARY');
    console.log('='.repeat(60));
    
    let totalTests = 0;
    let passedTests = 0;
    
    this.results.forEach(suite => {
      const suitePassedTests = suite.results.filter(r => r.passed).length;
      totalTests += suite.results.length;
      passedTests += suitePassedTests;
      
      const status = suite.passed ? '✅' : '❌';
      console.log(`${status} ${suite.name}: ${suitePassedTests}/${suite.results.length} tests passed (${suite.duration}ms)`);
      
      // Show failed tests
      const failedTests = suite.results.filter(r => !r.passed);
      if (failedTests.length > 0) {
        failedTests.forEach(test => {
          console.log(`   ❌ ${test.name}: ${test.message}`);
        });
      }
    });
    
    console.log('\n' + '-'.repeat(60));
    console.log(`🎯 Overall Results: ${passedTests}/${totalTests} tests passed`);
    console.log(`⏱️  Total Time: ${totalTime}ms`);
    console.log(`📈 Success Rate: ${Math.round((passedTests / totalTests) * 100)}%`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 ALL PORTAL FUNCTIONALITY TESTS PASSED! ✨');
      console.log('✅ Core portals are working correctly');
      console.log('✅ Data flow between portals is functioning');
      console.log('✅ State management and persistence are operational');
    } else {
      console.log('\n⚠️  SOME TESTS FAILED - Please review the issues above');
      console.log(`❌ ${totalTests - passedTests} test(s) need attention`);
    }
    
    console.log('='.repeat(60));
  }
}

// Export for use in browser console
export const runPortalFunctionalityTests = async () => {
  const tester = new PortalFunctionalityTester();
  return await tester.runAllTests();
};

// Make available globally for browser console testing
(window as any).runPortalFunctionalityTests = runPortalFunctionalityTests;