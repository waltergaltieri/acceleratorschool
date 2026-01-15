# Error Handling Documentation

## Overview

This document describes the comprehensive error handling system implemented in the Accelerator School Demo application. The system provides graceful error handling for localStorage quota limits, network errors, validation errors, and critical failures.

## Components

### 1. Error Handler Utility (`src/utils/errorHandler.ts`)

The `ErrorHandler` class provides centralized error handling and categorization.

#### Error Types

- `STORAGE_QUOTA`: localStorage quota exceeded
- `STORAGE_ERROR`: General localStorage errors
- `NETWORK_TIMEOUT`: Network request timeouts
- `NETWORK_ERROR`: General network errors
- `VALIDATION_ERROR`: Form validation errors
- `NOT_FOUND`: Resource not found errors
- `PERMISSION_DENIED`: Permission/authorization errors
- `UNKNOWN_ERROR`: Uncategorized errors

#### Key Features

- **Error Categorization**: Automatically categorizes errors by type
- **User-Friendly Messages**: Converts technical errors to user-friendly messages
- **Error Logging**: Maintains an internal log of recent errors
- **Error Statistics**: Provides statistics on error frequency and types
- **Retry Logic**: Identifies which errors are retryable

#### Usage Example

```typescript
import { ErrorHandler } from './utils/errorHandler';

try {
  // Some operation
} catch (error) {
  const appError = ErrorHandler.parseError(error, 'operationName');
  console.error(appError.userMessage);
  
  if (appError.retryable) {
    // Retry the operation
  }
}
```

### 2. Safe Storage Wrapper (`src/utils/errorHandler.ts`)

The `SafeStorage` class provides a safe wrapper around localStorage with automatic error handling.

#### Key Features

- **Quota Management**: Automatically handles quota exceeded errors
- **Space Recovery**: Attempts to free up space when quota is exceeded
- **Storage Monitoring**: Tracks storage usage and percentage
- **Graceful Degradation**: Returns default values on errors

#### Usage Example

```typescript
import { SafeStorage } from './utils/errorHandler';

// Get item with default value
const data = SafeStorage.getItem('key', defaultValue);

// Set item with error handling
const result = SafeStorage.setItem('key', value);
if (!result.success) {
  console.error(result.error?.userMessage);
}

// Check storage usage
const info = SafeStorage.getStorageInfo();
console.log(`Storage: ${info.percentage}% full`);
```

### 3. Error Boundary Component (`src/components/shared/ErrorBoundary.tsx`)

React Error Boundary that catches JavaScript errors in the component tree.

#### Features

- **Error Catching**: Catches errors in child components
- **Fallback UI**: Displays user-friendly error message
- **Development Details**: Shows error details in development mode
- **Recovery Options**: Provides "Try Again" and "Reload Page" buttons
- **Error Logging**: Logs errors to console and can integrate with error tracking services

#### Usage Example

```tsx
import { ErrorBoundary } from './components/shared';

<ErrorBoundary>
  <YourApp />
</ErrorBoundary>
```

### 4. Network Error Recovery Component (`src/components/shared/NetworkErrorRecovery.tsx`)

Displays user-friendly error messages for network issues with retry functionality.

#### Features

- **Retry Logic**: Manual and automatic retry with exponential backoff
- **Retry Limits**: Configurable maximum retry attempts
- **Countdown Timer**: Shows countdown before automatic retry
- **Troubleshooting Tips**: Provides helpful tips for users
- **Cancel Option**: Allows users to cancel retry attempts

#### Usage Example

```tsx
import { NetworkErrorRecovery } from './components/shared';

<NetworkErrorRecovery
  error={{
    message: 'Failed to load data',
    retryable: true
  }}
  onRetry={handleRetry}
  onCancel={handleCancel}
  maxRetries={3}
/>
```

### 5. Storage Quota Warning Component (`src/components/shared/StorageQuotaWarning.tsx`)

Monitors localStorage usage and displays warnings when approaching quota limits.

#### Features

- **Real-time Monitoring**: Checks storage usage periodically
- **Visual Indicator**: Progress bar showing storage usage
- **Threshold Alerts**: Configurable warning threshold (default 80%)
- **Space Recovery**: One-click option to free up non-critical data
- **Dismissible**: Users can dismiss the warning

#### Usage Example

```tsx
import { StorageQuotaWarning } from './components/shared';

<StorageQuotaWarning 
  threshold={80}
  onClearData={handleClearData}
/>
```

### 6. Validation Error Component (`src/components/ui/ValidationError.tsx`)

Displays validation errors in a user-friendly format.

#### Features

- **Multiple Errors**: Displays single or multiple validation errors
- **Visual Styling**: Red-themed alert with icon
- **Accessible**: Proper ARIA attributes and semantic HTML

#### Usage Example

```tsx
import { ValidationError } from './components/ui';

<ValidationError 
  errors={[
    'Email is required',
    'Password must be at least 8 characters'
  ]}
/>
```

## Integration Points

### Store Integration

All Zustand stores use the error handling utilities:

```typescript
import { ErrorHandler } from '../utils/errorHandler';

try {
  // Store operation
} catch (error) {
  const appError = ErrorHandler.parseError(error, 'operationName');
  set({ error: appError.userMessage });
}
```

### Auto-Save Hook Integration

The `useAutoSave` hook includes comprehensive error handling:

- **Storage Quota Handling**: Shows specific error for quota issues
- **Retry Logic**: Automatically retries failed saves with exponential backoff
- **User Notifications**: Shows toast notifications for errors
- **Max Retries**: Limits retry attempts to prevent infinite loops

### Mock API Service Integration

The mock API service uses `SafeStorage` for all localStorage operations:

- **Automatic Error Handling**: All storage operations are wrapped in try-catch
- **User-Friendly Errors**: Technical errors are converted to user messages
- **Quota Recovery**: Attempts to free space when quota is exceeded

## Error Recovery Strategies

### 1. Storage Quota Exceeded

**Detection**: DOMException with name 'QuotaExceededError' or code 22

**Recovery Steps**:
1. Identify non-critical data (UI state, cached history, messages)
2. Remove non-critical data
3. Retry the operation
4. If still failing, show user warning with manual clear option

**User Actions**:
- Click "Free Up Space" to clear non-critical data
- Clear browser cache manually
- Use a different browser

### 2. Network Timeout

**Detection**: Error message contains 'timeout' or code 'ETIMEDOUT'

**Recovery Steps**:
1. Show retry option to user
2. Implement exponential backoff (2^n seconds)
3. Limit to 3 retry attempts
4. Provide troubleshooting tips

**User Actions**:
- Click "Retry Now" for immediate retry
- Click "Auto Retry" for automatic retry with backoff
- Check internet connection
- Refresh the page

### 3. Validation Errors

**Detection**: Error type is 'validation' or name is 'ValidationError'

**Recovery Steps**:
1. Display specific field errors
2. Highlight invalid fields
3. Provide correction guidance
4. Prevent form submission until fixed

**User Actions**:
- Correct the invalid fields
- Review validation requirements
- Contact support if unclear

### 4. Critical Failures

**Detection**: Uncaught errors in React component tree

**Recovery Steps**:
1. Error Boundary catches the error
2. Display fallback UI with error details (dev mode)
3. Provide recovery options
4. Log error for debugging

**User Actions**:
- Click "Try Again" to reset error boundary
- Click "Reload Page" to refresh the application
- Contact support if problem persists

## Best Practices

### 1. Always Use SafeStorage

Instead of direct localStorage access:

```typescript
// ❌ Don't do this
localStorage.setItem('key', JSON.stringify(value));

// ✅ Do this
const result = SafeStorage.setItem('key', value);
if (!result.success) {
  handleError(result.error);
}
```

### 2. Parse All Errors

Always use ErrorHandler to parse errors:

```typescript
// ❌ Don't do this
catch (error) {
  console.error(error.message);
}

// ✅ Do this
catch (error) {
  const appError = ErrorHandler.parseError(error, 'operation');
  console.error(appError.userMessage);
}
```

### 3. Provide User Feedback

Always show user-friendly error messages:

```typescript
catch (error) {
  const appError = ErrorHandler.parseError(error, 'operation');
  showError('Operation Failed', appError.userMessage);
}
```

### 4. Implement Retry Logic

For retryable errors, implement retry with backoff:

```typescript
const maxRetries = 3;
let retryCount = 0;

const performOperation = async () => {
  try {
    await operation();
  } catch (error) {
    const appError = ErrorHandler.parseError(error, 'operation');
    
    if (appError.retryable && retryCount < maxRetries) {
      retryCount++;
      const delay = Math.pow(2, retryCount) * 1000;
      setTimeout(performOperation, delay);
    } else {
      showError('Operation Failed', appError.userMessage);
    }
  }
};
```

### 5. Wrap Critical Components

Wrap critical parts of your app with ErrorBoundary:

```tsx
<ErrorBoundary>
  <CriticalFeature />
</ErrorBoundary>
```

## Testing Error Handling

### 1. Test Storage Quota

```typescript
// Fill up localStorage to test quota handling
const testQuota = () => {
  try {
    let i = 0;
    while (true) {
      localStorage.setItem(`test_${i}`, 'x'.repeat(100000));
      i++;
    }
  } catch (error) {
    console.log('Quota exceeded at item', i);
  }
};
```

### 2. Test Network Errors

The mock API service has a 5% error rate built in. To test:

```typescript
// Increase error rate temporarily
MockApiService.ERROR_RATE = 0.5; // 50% error rate
```

### 3. Test Error Boundary

```typescript
// Create a component that throws an error
const BrokenComponent = () => {
  throw new Error('Test error');
  return <div>This won't render</div>;
};

// Wrap it in ErrorBoundary
<ErrorBoundary>
  <BrokenComponent />
</ErrorBoundary>
```

## Monitoring and Debugging

### View Error Statistics

```typescript
import { ErrorHandler } from './utils/errorHandler';

const stats = ErrorHandler.getErrorStats();
console.log('Total errors:', stats.total);
console.log('By type:', stats.byType);
console.log('Recoverable:', stats.recoverable);
console.log('Retryable:', stats.retryable);
```

### View Recent Errors

```typescript
const recentErrors = ErrorHandler.getRecentErrors(10);
recentErrors.forEach(error => {
  console.log(`[${error.type}] ${error.message}`);
});
```

### Check Storage Usage

```typescript
import { SafeStorage } from './utils/errorHandler';

const info = SafeStorage.getStorageInfo();
console.log(`Storage: ${info.used} bytes used (${info.percentage}%)`);
```

## Future Enhancements

1. **Error Tracking Integration**: Integrate with services like Sentry or LogRocket
2. **Offline Support**: Add service worker for offline functionality
3. **Error Analytics**: Track error patterns and frequency
4. **User Feedback**: Allow users to report errors with context
5. **Automatic Recovery**: Implement more sophisticated automatic recovery strategies

## Support

For questions or issues related to error handling, please contact the development team or refer to the inline code documentation.
