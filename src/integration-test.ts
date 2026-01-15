/**
 * Integration Test Suite for Accelerator School Demo
 * Tests complete workflows across applicant and admin portals
 */

import { useAuthStore } from './stores/authStore';
import { useApplicantStore } from './stores/applicantStore';
import { useUIStore } from './stores/uiStore';
import { mockApiService } from './services';
import type { PipelineState, Applicant, Campus } from './types';

interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
  duration?: number;
}

interface TestSuite {
  name: string;
  results: TestResult[];
  totalTests: number;
  passedTests: number;
  failedTests: number;
  duration: number;
}

/**
 * Test 1: Complete Applicant Application Workflow
 */
async function testApplicantWorkflow(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  // Test 1.1: Applicant Login
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    
    await authStore.login('john.doe@email.com', 'password123');
    
    const user = authStore.user;
    if (!user || user.role !== 'Applicant') {
      throw new Error('Login failed or wrong role');
    }
    
    results.push({
      name: 'Applicant Login',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Applicant Login',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 1.2: View Applicant Dashboard
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    const authStore = useAuthStore.getState();
    
    await applicantStore.fetchApplicants();
    
    const applicant = applicantStore.applicants.find(
      a => a.email === authStore.user?.email
    );
    
    if (!applicant) {
      throw new Error('Applicant data not found');
    }
    
    results.push({
      name: 'View Applicant Dashboard',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'View Applicant Dashboard',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 1.3: Update Application Data
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    const authStore = useAuthStore.getState();
    
    const applicant = applicantStore.applicants.find(
      a => a.email === authStore.user?.email
    );
    
    if (!applicant) {
      throw new Error('Applicant not found');
    }
    
    await applicantStore.updateApplicant(applicant.id, {
      tags: [...applicant.tags, 'integration-test']
    });
    
    const updated = applicantStore.applicants.find(a => a.id === applicant.id);
    if (!updated || !updated.tags.includes('integration-test')) {
      throw new Error('Application update failed');
    }
    
    results.push({
      name: 'Update Application Data',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Update Application Data',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  return results;
}

/**
 * Test 2: Admin Review Workflow
 */
async function testAdminReviewWorkflow(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  // Test 2.1: Admin Login
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    
    await authStore.login('admin@accelerator.edu', 'password123');
    
    const user = authStore.user;
    if (!user || user.role !== 'Admin') {
      throw new Error('Admin login failed or wrong role');
    }
    
    results.push({
      name: 'Admin Login',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Admin Login',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 2.2: Fetch All Applicants
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    await applicantStore.fetchApplicants();
    
    if (applicantStore.applicants.length === 0) {
      throw new Error('No applicants found');
    }
    
    results.push({
      name: 'Fetch All Applicants',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Fetch All Applicants',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 2.3: Filter Applicants
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    const filters = {
      campus: ['Raleigh' as Campus],
      state: ['Nuevo' as PipelineState]
    };
    
    const filtered = applicantStore.filterApplicants(filters);
    const allMatch = filtered.every(
      (a: Applicant) => a.campus === 'Raleigh' && a.pipelineState === 'Nuevo'
    );
    
    if (!allMatch) {
      throw new Error('Filter not working correctly');
    }
    
    results.push({
      name: 'Filter Applicants',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Filter Applicants',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 2.4: Update Applicant Tags
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    const applicant = applicantStore.applicants[0];
    const testTag = `test-${Date.now()}`;
    
    await applicantStore.updateApplicant(applicant.id, {
      tags: [...applicant.tags, testTag]
    });
    
    const updated = applicantStore.applicants.find(a => a.id === applicant.id);
    if (!updated || !updated.tags.includes(testTag)) {
      throw new Error('Tag update failed');
    }
    
    results.push({
      name: 'Update Applicant Tags',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Update Applicant Tags',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 2.5: Send Message to Applicant
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    const applicant = applicantStore.applicants[0];
    
    const response = await mockApiService.sendMessage(applicant.id, {
      type: 'info',
      title: 'Integration Test Message',
      content: 'This is a test message from the integration test suite'
    });
    
    if (!response.success) {
      throw new Error('Failed to send message');
    }
    
    results.push({
      name: 'Send Message to Applicant',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Send Message to Applicant',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  return results;
}

/**
 * Test 3: Interview Scheduling Workflow
 */
async function testInterviewWorkflow(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  // Test 3.1: Admin Schedules Interview
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    // Login as admin
    await useAuthStore.getState().login('admin@accelerator.edu', 'password123');
    
    const applicant = applicantStore.applicants[0];
    
    const response = await mockApiService.scheduleInterview(applicant.id, {
      scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      duration: 30,
      interviewerName: 'Test Interviewer',
      interviewerId: 'interviewer_001'
    });
    
    if (!response.success) {
      throw new Error('Failed to schedule interview');
    }
    
    results.push({
      name: 'Admin Schedules Interview',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Admin Schedules Interview',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 3.2: Applicant Views Interview
  try {
    const startTime = Date.now();
    const applicantStore = useApplicantStore.getState();
    
    // Login as applicant
    await useAuthStore.getState().login('john.doe@email.com', 'password123');
    
    await applicantStore.fetchApplicants();
    
    const applicant = applicantStore.applicants.find(
      a => a.email === 'john.doe@email.com'
    );
    
    if (!applicant || !applicant.interviewIds || applicant.interviewIds.length === 0) {
      throw new Error('Interview not found for applicant');
    }
    
    results.push({
      name: 'Applicant Views Interview',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Applicant Views Interview',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  return results;
}

/**
 * Test 4: Portal Switching and State Persistence
 */
async function testPortalSwitching(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  // Test 4.1: Switch from Admin to Applicant Portal
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    const uiStore = useUIStore.getState();
    
    // Login as admin
    await authStore.login('admin@accelerator.edu', 'password123');
    
    // Switch to applicant portal
    authStore.switchPortal('Applicant');
    uiStore.setPortal('Applicant');
    
    if (uiStore.currentPortal !== 'Applicant') {
      throw new Error('Portal switch failed');
    }
    
    results.push({
      name: 'Switch from Admin to Applicant Portal',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Switch from Admin to Applicant Portal',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 4.2: Switch back to Admin Portal
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    const uiStore = useUIStore.getState();
    
    authStore.switchPortal('Admin');
    uiStore.setPortal('Admin');
    
    if (uiStore.currentPortal !== 'Admin') {
      throw new Error('Portal switch back failed');
    }
    
    results.push({
      name: 'Switch back to Admin Portal',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Switch back to Admin Portal',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 4.3: Verify Role-Based Permissions
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    
    // Admin should have all permissions
    const canManageSettings = authStore.checkPermission('manage_settings');
    const canViewAnalytics = authStore.checkPermission('view_analytics');
    
    if (!canManageSettings || !canViewAnalytics) {
      throw new Error('Admin permissions not working correctly');
    }
    
    // Login as staff
    await authStore.login('staff@accelerator.edu', 'password123');
    
    // Staff should not have manage_settings permission
    const staffCanManageSettings = authStore.checkPermission('manage_settings');
    const staffCanSchedule = authStore.checkPermission('schedule_interviews');
    
    if (staffCanManageSettings || !staffCanSchedule) {
      throw new Error('Staff permissions not working correctly');
    }
    
    results.push({
      name: 'Verify Role-Based Permissions',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Verify Role-Based Permissions',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  return results;
}

/**
 * Test 5: Data Consistency Between Portals
 */
async function testDataConsistency(): Promise<TestResult[]> {
  const results: TestResult[] = [];
  
  // Test 5.1: Update in Admin Portal
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    const applicantStore = useApplicantStore.getState();
    
    // Login as admin
    await authStore.login('admin@accelerator.edu', 'password123');
    await applicantStore.fetchApplicants();
    
    const applicant = applicantStore.applicants.find(
      a => a.email === 'john.doe@email.com'
    );
    
    if (!applicant) {
      throw new Error('Applicant not found');
    }
    
    const testTag = `test-tag-${Date.now()}`;
    await applicantStore.updateApplicant(applicant.id, {
      tags: [...applicant.tags, testTag]
    });
    
    const updated = applicantStore.applicants.find(a => a.id === applicant.id);
    if (!updated || !updated.tags.includes(testTag)) {
      throw new Error('Tag update failed');
    }
    
    results.push({
      name: 'Update in Admin Portal',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Update in Admin Portal',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  // Test 5.2: Verify in Applicant Portal
  try {
    const startTime = Date.now();
    const authStore = useAuthStore.getState();
    const applicantStore = useApplicantStore.getState();
    
    // Login as applicant
    await authStore.login('john.doe@email.com', 'password123');
    await applicantStore.fetchApplicants();
    
    const applicant = applicantStore.applicants.find(
      a => a.email === 'john.doe@email.com'
    );
    
    if (!applicant) {
      throw new Error('Applicant not found in applicant portal');
    }
    
    // Verify the tag is present
    const hasTestTag = applicant.tags.some(tag => tag.startsWith('test-tag-'));
    if (!hasTestTag) {
      throw new Error('Data not consistent between portals');
    }
    
    results.push({
      name: 'Verify in Applicant Portal',
      passed: true,
      duration: Date.now() - startTime
    });
  } catch (error) {
    results.push({
      name: 'Verify in Applicant Portal',
      passed: false,
      error: error instanceof Error ? error.message : String(error)
    });
  }
  
  return results;
}

/**
 * Run all integration tests
 */
export async function runIntegrationTests(): Promise<TestSuite[]> {
  console.log('🚀 Starting Integration Tests...\n');
  
  const suites: TestSuite[] = [];
  
  // Test Suite 1: Applicant Workflow
  const suite1Start = Date.now();
  const suite1Results = await testApplicantWorkflow();
  suites.push({
    name: 'Applicant Workflow',
    results: suite1Results,
    totalTests: suite1Results.length,
    passedTests: suite1Results.filter(r => r.passed).length,
    failedTests: suite1Results.filter(r => !r.passed).length,
    duration: Date.now() - suite1Start
  });
  
  // Test Suite 2: Admin Review Workflow
  const suite2Start = Date.now();
  const suite2Results = await testAdminReviewWorkflow();
  suites.push({
    name: 'Admin Review Workflow',
    results: suite2Results,
    totalTests: suite2Results.length,
    passedTests: suite2Results.filter(r => r.passed).length,
    failedTests: suite2Results.filter(r => !r.passed).length,
    duration: Date.now() - suite2Start
  });
  
  // Test Suite 3: Interview Workflow
  const suite3Start = Date.now();
  const suite3Results = await testInterviewWorkflow();
  suites.push({
    name: 'Interview Workflow',
    results: suite3Results,
    totalTests: suite3Results.length,
    passedTests: suite3Results.filter(r => r.passed).length,
    failedTests: suite3Results.filter(r => !r.passed).length,
    duration: Date.now() - suite3Start
  });
  
  // Test Suite 4: Portal Switching
  const suite4Start = Date.now();
  const suite4Results = await testPortalSwitching();
  suites.push({
    name: 'Portal Switching',
    results: suite4Results,
    totalTests: suite4Results.length,
    passedTests: suite4Results.filter(r => r.passed).length,
    failedTests: suite4Results.filter(r => !r.passed).length,
    duration: Date.now() - suite4Start
  });
  
  // Test Suite 5: Data Consistency
  const suite5Start = Date.now();
  const suite5Results = await testDataConsistency();
  suites.push({
    name: 'Data Consistency',
    results: suite5Results,
    totalTests: suite5Results.length,
    passedTests: suite5Results.filter(r => r.passed).length,
    failedTests: suite5Results.filter(r => !r.passed).length,
    duration: Date.now() - suite5Start
  });
  
  // Print results
  console.log('\n📊 Integration Test Results:\n');
  
  suites.forEach(suite => {
    console.log(`\n${suite.name}:`);
    console.log(`  Total: ${suite.totalTests} | Passed: ${suite.passedTests} | Failed: ${suite.failedTests}`);
    console.log(`  Duration: ${suite.duration}ms`);
    
    suite.results.forEach(result => {
      const icon = result.passed ? '✅' : '❌';
      console.log(`  ${icon} ${result.name}${result.duration ? ` (${result.duration}ms)` : ''}`);
      if (!result.passed && result.error) {
        console.log(`     Error: ${result.error}`);
      }
    });
  });
  
  const totalTests = suites.reduce((sum, s) => sum + s.totalTests, 0);
  const totalPassed = suites.reduce((sum, s) => sum + s.passedTests, 0);
  const totalFailed = suites.reduce((sum, s) => sum + s.failedTests, 0);
  const totalDuration = suites.reduce((sum, s) => sum + s.duration, 0);
  
  console.log('\n' + '='.repeat(60));
  console.log(`\n📈 Overall Results:`);
  console.log(`  Total Tests: ${totalTests}`);
  console.log(`  Passed: ${totalPassed} (${Math.round(totalPassed / totalTests * 100)}%)`);
  console.log(`  Failed: ${totalFailed}`);
  console.log(`  Total Duration: ${totalDuration}ms`);
  console.log('\n' + '='.repeat(60));
  
  return suites;
}
