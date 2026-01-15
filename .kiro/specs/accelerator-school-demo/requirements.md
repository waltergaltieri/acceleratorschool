# Accelerator School Demo - Requirements

## Project Overview
A comprehensive frontend-only application that simulates a real applicant management system for "Accelerator School". This demo provides dual portal experiences for applicants and administrators while maintaining complete functionality through mock APIs and localStorage persistence.

## Core Requirements

### 1. Dual Portal System
- **Applicant Portal**: Violet-themed interface for prospective students
- **Admin Portal**: Blue-themed interface for staff and administrators
- Seamless portal switching with persistent state
- Role-based access control

### 2. Technology Stack
- Build Tool: Vite 5+
- Frontend: React 18+ with TypeScript
- Routing: React Router v6
- Styling: Tailwind CSS
- State Management: Zustand with persist middleware
- Mock API: Custom service layer with realistic delays

### 3. Applicant Portal Features
- Application status dashboard
- Multi-step application wizard with auto-save
- Document upload interface
- Interview scheduling
- Message center
- Status timeline

### 4. Admin Portal Features
- Overview dashboard with KPIs
- Applicant management table with sorting/filtering
- Kanban pipeline board
- Detailed applicant profiles
- Calendar and interview management
- Communication templates system
- AI-powered search (mock)
- System configuration
- Bulk operations

### 5. State Management
- AuthStore: User authentication and role management
- ApplicantStore: Applicant data and CRUD operations
- UIStore: UI state (modals, toasts, loading)
- ConfigStore: System configuration and settings

### 6. Mock Data
- 15 diverse sample applicants
- Multiple campuses (Raleigh, Houston, Malaga, DC Metro, Orange County)
- Various program types (Soccer, Academics, Mixed)
- Different pipeline states
- Realistic academic and sports profiles

### 7. Responsive Design
- Mobile-first approach
- Touch-friendly interface
- Accessible navigation patterns

## Success Criteria
- All portals functional and accessible
- Data persistence through localStorage
- Realistic mock API behavior
- Responsive design across devices
- Type-safe TypeScript implementation
- Clean, maintainable code structure
