import { useState, useEffect } from 'react'
import './App.css'
import { mockApiService } from './services'
import { 
  Button, 
  Card, 
  CardHeader, 
  CardTitle, 
  CardContent,
  Badge,
  PipelineBadge,
  ProgressBar,
  ToastContainer,
  Modal,
  FormField,
  Input
} from './components/ui'
import { useToasts, useModal } from './stores/uiStore'
import { useAuthStore } from './stores/authStore'
import { AppLayout } from './components/layout/AppLayout'
import { ErrorBoundary, StorageQuotaWarning } from './components/shared'
import { testCoreInfrastructure } from './test-infrastructure'
import { runPortalFunctionalityTests } from './portal-functionality-test'

function App() {
  const [count, setCount] = useState(0)
  const [apiTestResult, setApiTestResult] = useState<string>('')
  const [inputValue, setInputValue] = useState('')
  const [infrastructureTestResult, setInfrastructureTestResult] = useState<string>('')
  const { showSuccess, showError, showInfo } = useToasts()
  const { openModal, closeModal, isModalOpen } = useModal()
  const { user, login, isAuthenticated } = useAuthStore()

  // Auto-login for demo purposes
  useEffect(() => {
    if (!isAuthenticated) {
      login('admin@accelerator.edu', 'password123').catch(console.error);
    }
  }, [isAuthenticated, login]);

  const testMockApi = async () => {
    try {
      setApiTestResult('Testing MockApiService...')
      
      // Test getApplicants
      const applicantsResponse = await mockApiService.getApplicants()
      if (applicantsResponse.success) {
        setApiTestResult(`✅ MockApiService working! Found ${applicantsResponse.data.length} applicants`)
        showSuccess('API Test', `Found ${applicantsResponse.data.length} applicants`)
        
        // Test a few more methods
        if (applicantsResponse.data.length > 0) {
          const firstApplicant = applicantsResponse.data[0]
          
          // Test updateApplicant
          const updateResponse = await mockApiService.updateApplicant(firstApplicant.id, {
            tags: [...firstApplicant.tags, 'Test Tag']
          })
          
          if (updateResponse.success) {
            setApiTestResult(prev => prev + '\n✅ Update applicant working!')
            showInfo('Update Test', 'Applicant updated successfully')
          }
          
          // Test sendMessage
          const messageResponse = await mockApiService.sendMessage(firstApplicant.id, {
            type: 'info',
            title: 'Test Message',
            content: 'This is a test message from the MockApiService'
          })
          
          if (messageResponse.success) {
            setApiTestResult(prev => prev + '\n✅ Send message working!')
          }
        }
      } else {
        setApiTestResult(`❌ MockApiService error: ${applicantsResponse.message}`)
        showError('API Error', applicantsResponse.message || 'Unknown error')
      }
    } catch (error) {
      setApiTestResult(`❌ MockApiService test failed: ${error}`)
      showError('API Test Failed', String(error))
    }
  }

  const runInfrastructureTest = async () => {
    setInfrastructureTestResult('Running infrastructure tests...')
    showInfo('Infrastructure Test', 'Running comprehensive infrastructure tests...')
    
    try {
      const results = await testCoreInfrastructure()
      const passedTests = Object.values(results).filter(Boolean).length
      const totalTests = Object.keys(results).length
      
      setInfrastructureTestResult(`Infrastructure Test Complete: ${passedTests}/${totalTests} tests passed`)
      
      if (passedTests === totalTests) {
        showSuccess('Infrastructure Test', 'All tests passed! ✨')
      } else {
        showError('Infrastructure Test', `${totalTests - passedTests} tests failed. Check console for details.`)
      }
    } catch (error) {
      setInfrastructureTestResult(`Infrastructure test failed: ${error}`)
      showError('Infrastructure Test', 'Test execution failed')
    }
  }

  const runPortalFunctionalityTest = async () => {
    setInfrastructureTestResult('Running comprehensive portal functionality tests...')
    showInfo('Portal Test', 'Running comprehensive portal functionality tests...')
    
    try {
      const results = await runPortalFunctionalityTests()
      const totalTests = results.reduce((sum, suite) => sum + suite.results.length, 0)
      const passedTests = results.reduce((sum, suite) => sum + suite.results.filter(r => r.passed).length, 0)
      
      setInfrastructureTestResult(`Portal Functionality Test Complete: ${passedTests}/${totalTests} tests passed`)
      
      if (passedTests === totalTests) {
        showSuccess('Portal Test', 'All portal functionality tests passed! ✨')
      } else {
        showError('Portal Test', `${totalTests - passedTests} tests failed. Check console for details.`)
      }
    } catch (error) {
      setInfrastructureTestResult(`Portal functionality test failed: ${error}`)
      showError('Portal Test', 'Test execution failed')
    }
  }

  const testModal = () => {
    openModal('test', { message: 'This is a test modal!' })
  }

  // If user is authenticated, show the app with portal switching
  if (isAuthenticated && user) {
    return (
      <ErrorBoundary>
        <AppLayout>
          <div className="max-w-4xl mx-auto px-4 py-8">
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Accelerator School Demo - Infrastructure Test</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Infrastructure Test */}
                  <div>
                    <h3 className="text-lg font-medium mb-3">Core Infrastructure Test</h3>
                    <div className="flex space-x-3 mb-4">
                      <Button onClick={runPortalFunctionalityTest}>
                        Run Portal Functionality Test
                      </Button>
                      <Button variant="secondary" onClick={runInfrastructureTest}>
                        Run Infrastructure Test
                      </Button>
                      <Button variant="secondary" onClick={testMockApi}>
                        Test API Only
                      </Button>
                    </div>
                    
                    {infrastructureTestResult && (
                      <Card className="bg-blue-50">
                        <CardContent>
                          <h4 className="font-medium mb-2">Infrastructure Test Results:</h4>
                          <p className="text-sm text-gray-700">{infrastructureTestResult}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            Check browser console for detailed test output
                          </p>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Portal Information */}
                  <div>
                    <h3 className="text-lg font-medium mb-3">Current Portal Information</h3>
                    <Card className="bg-gray-50">
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm font-medium text-gray-600">Logged in as:</p>
                            <p className="text-lg">{user.firstName} {user.lastName}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Current Role:</p>
                            <Badge variant="info">{user.role}</Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Original UI Tests */}
                  <div>
                    <h3 className="text-lg font-medium mb-3">UI Component Tests</h3>
                    
                    {/* Buttons */}
                    <div className="mb-4">
                      <h4 className="text-md font-medium mb-2">Buttons</h4>
                      <div className="flex space-x-3">
                        <Button onClick={() => setCount((count) => count + 1)}>
                          Count is {count}
                        </Button>
                        <Button variant="danger" onClick={testModal}>
                          Open Modal
                        </Button>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="mb-4">
                      <h4 className="text-md font-medium mb-2">Badges</h4>
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="success">Success</Badge>
                        <Badge variant="warning">Warning</Badge>
                        <Badge variant="error">Error</Badge>
                        <Badge variant="info">Info</Badge>
                        <PipelineBadge state="Nuevo" />
                        <PipelineBadge state="En revisión" />
                        <PipelineBadge state="Aceptado" />
                        <PipelineBadge state="Rechazado" />
                      </div>
                    </div>

                    {/* Progress Bars */}
                    <div className="mb-4">
                      <h4 className="text-md font-medium mb-2">Progress Bars</h4>
                      <div className="space-y-3">
                        <ProgressBar value={25} label="25% Complete" showLabel />
                        <ProgressBar value={50} color="success" label="50% Complete" showLabel />
                        <ProgressBar value={75} color="warning" label="75% Complete" showLabel />
                        <ProgressBar value={100} color="error" label="100% Complete" showLabel />
                      </div>
                    </div>

                    {/* Form Field */}
                    <div className="mb-4">
                      <h4 className="text-md font-medium mb-2">Form Field</h4>
                      <FormField 
                        label="Test Input" 
                        required 
                        helpText="This is a test input field"
                      >
                        <Input
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          placeholder="Type something..."
                        />
                      </FormField>
                    </div>

                    {/* Toast Buttons */}
                    <div>
                      <h4 className="text-md font-medium mb-2">Toast Notifications</h4>
                      <div className="flex space-x-3">
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={() => showSuccess('Success!', 'This is a success message')}
                        >
                          Show Success
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={() => showError('Error!', 'This is an error message')}
                        >
                          Show Error
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm"
                          onClick={() => showInfo('Info!', 'This is an info message')}
                        >
                          Show Info
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* API Test Results */}
                  {apiTestResult && (
                    <Card className="bg-gray-50">
                      <CardContent>
                        <h4 className="font-medium mb-2">API Test Results:</h4>
                        <pre className="text-sm whitespace-pre-line text-gray-700">
                          {apiTestResult}
                        </pre>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Toast Container */}
          <ToastContainer />

          {/* Storage Quota Warning */}
          <StorageQuotaWarning threshold={80} />

          {/* Test Modal */}
          <Modal 
            isOpen={isModalOpen} 
            onClose={closeModal}
            title="Test Modal"
          >
            <div className="space-y-4">
              <p>This is a test modal to verify the modal component works correctly.</p>
              <div className="flex justify-end space-x-3">
                <Button variant="secondary" onClick={closeModal}>
                  Cancel
                </Button>
                <Button onClick={closeModal}>
                  OK
                </Button>
              </div>
            </div>
          </Modal>
        </AppLayout>
      </ErrorBoundary>
    )
  }

  // Loading or login screen
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Accelerator School Demo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-gray-600 mb-4">Logging in automatically...</p>
              <ProgressBar value={50} label="Loading..." showLabel />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Toast Container */}
      <ToastContainer />
    </ErrorBoundary>
  )
}

export default App
