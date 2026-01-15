import React, { useState } from 'react';
import { runIntegrationTests } from '../integration-test';
import { Button, Card, CardHeader, CardTitle, CardContent, Badge, ProgressBar } from '../components/ui';

interface TestSuiteResult {
  name: string;
  results: Array<{
    name: string;
    passed: boolean;
    error?: string;
    duration?: number;
  }>;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  duration: number;
}

export const TestPage: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<TestSuiteResult[]>([]);
  const [progress, setProgress] = useState(0);

  const handleRunTests = async () => {
    setIsRunning(true);
    setProgress(0);
    setResults([]);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      const testResults = await runIntegrationTests();
      
      clearInterval(progressInterval);
      setProgress(100);
      setResults(testResults);
    } catch (error) {
      console.error('Test execution failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const totalTests = results.reduce((sum, s) => sum + s.totalTests, 0);
  const totalPassed = results.reduce((sum, s) => sum + s.passedTests, 0);
  const totalFailed = results.reduce((sum, s) => sum + s.failedTests, 0);
  const successRate = totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Integration Test Suite
          </h1>
          <p className="text-gray-600">
            Comprehensive end-to-end testing for the Accelerator School demo
          </p>
        </div>

        {/* Test Controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Test Controls</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button
                onClick={handleRunTests}
                disabled={isRunning}
                className="w-full sm:w-auto"
              >
                {isRunning ? 'Running Tests...' : 'Run Integration Tests'}
              </Button>

              {isRunning && (
                <div className="space-y-2">
                  <ProgressBar
                    value={progress}
                    label={`Running tests... ${progress}%`}
                    showLabel
                  />
                  <p className="text-sm text-gray-600">
                    This may take a few moments. Check the console for detailed output.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Overall Results */}
        {results.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Overall Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">{totalTests}</div>
                  <div className="text-sm text-gray-600">Total Tests</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{totalPassed}</div>
                  <div className="text-sm text-gray-600">Passed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">{totalFailed}</div>
                  <div className="text-sm text-gray-600">Failed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">{successRate}%</div>
                  <div className="text-sm text-gray-600">Success Rate</div>
                </div>
              </div>

              <div className="mt-6">
                <ProgressBar
                  value={successRate}
                  color={successRate === 100 ? 'success' : successRate >= 80 ? 'warning' : 'error'}
                  showLabel
                  label={`${successRate}% tests passed`}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Test Suite Results */}
        {results.map((suite, index) => (
          <Card key={index} className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{suite.name}</CardTitle>
                <div className="flex items-center space-x-2">
                  <Badge
                    variant={suite.failedTests === 0 ? 'success' : 'error'}
                  >
                    {suite.passedTests}/{suite.totalTests}
                  </Badge>
                  <span className="text-sm text-gray-500">
                    {suite.duration}ms
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {suite.results.map((result, resultIndex) => (
                  <div
                    key={resultIndex}
                    className={`
                      flex items-start justify-between p-3 rounded-md
                      ${result.passed ? 'bg-green-50' : 'bg-red-50'}
                    `}
                  >
                    <div className="flex items-start space-x-3 flex-1">
                      <span className="text-lg flex-shrink-0">
                        {result.passed ? '✅' : '❌'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-gray-900">
                          {result.name}
                        </div>
                        {!result.passed && result.error && (
                          <div className="mt-1 text-sm text-red-700">
                            Error: {result.error}
                          </div>
                        )}
                      </div>
                    </div>
                    {result.duration && (
                      <span className="text-sm text-gray-500 ml-4 flex-shrink-0">
                        {result.duration}ms
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}

        {/* Test Coverage Information */}
        <Card>
          <CardHeader>
            <CardTitle>Test Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Applicant Workflow</h4>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Applicant login and authentication</li>
                  <li>• Dashboard data display</li>
                  <li>• Application data updates</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Admin Review Workflow</h4>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Admin login and permissions</li>
                  <li>• Applicant list fetching</li>
                  <li>• Filtering and searching</li>
                  <li>• State transitions</li>
                  <li>• Message sending</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Interview Workflow</h4>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Admin interview scheduling</li>
                  <li>• Applicant interview viewing</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Portal Switching</h4>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Portal switching functionality</li>
                  <li>• State persistence across portals</li>
                  <li>• Role-based permission verification</li>
                </ul>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Data Consistency</h4>
                <ul className="text-sm text-gray-600 space-y-1 ml-4">
                  <li>• Cross-portal data updates</li>
                  <li>• Data synchronization verification</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TestPage;
