# Accelerator School Demo

A comprehensive frontend-only application that simulates a real applicant management system for "Accelerator School". This demo provides dual portal experiences for applicants and administrators while maintaining complete functionality through mock APIs and localStorage persistence.

## 🚀 Features

### Dual Portal System
- **Applicant Portal**: Violet-themed interface for prospective students
- **Admin Portal**: Blue-themed interface for staff and administrators
- Seamless portal switching with persistent state

### Core Functionality
- Multi-step application wizard with auto-save
- Document management with upload simulation
- Interview scheduling system
- Real-time dashboard with KPIs
- Kanban-style pipeline management
- AI-powered candidate search (mock)
- Communication templates system
- Comprehensive audit trail

## 🛠️ Technology Stack

- **Build Tool**: Vite 5+ for fast development and optimized builds
- **Frontend**: React 18+ with TypeScript for type safety
- **Routing**: React Router v6 for client-side navigation
- **Styling**: Tailwind CSS for utility-first responsive design
- **State Management**: Zustand with persist middleware
- **Testing**: Fast-check for property-based testing
- **Mock API**: Custom service layer with realistic delays

## 📁 Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── ui/              # Basic UI primitives (Button, Modal, etc.)
│   ├── forms/           # Form-specific components
│   ├── layout/          # Layout components (Header, Sidebar, etc.)
│   └── shared/          # Cross-portal shared components
├── pages/               # Route-level page components
│   ├── applicant/       # Applicant portal pages
│   └── admin/           # Admin portal pages
├── stores/              # Zustand state stores
├── services/            # Mock API services
├── mocks/               # Mock data and generators
├── types/               # TypeScript type definitions
├── hooks/               # Custom React hooks
└── utils/               # Utility functions
```

## 🚦 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd accelerator-school-demo
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📜 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues automatically
- `npm run type-check` - Run TypeScript type checking

## 🎯 Demo Usage

### Mock Users
The application includes predefined mock users for testing:

- **Juan Pérez** (Applicant) - Access applicant portal features
- **Sarah Johnson** (Staff) - Basic administrative access
- **Mark Lee** (Coordinator) - Advanced administrative features
- **Admin System** - Full system access

### Sample Data
The demo initializes with 15 diverse sample applicants across:
- All campus locations (Raleigh, Houston, Malaga, DC Metro, Orange County)
- Various program types (Soccer, Academics, Mixed)
- Different pipeline states for comprehensive testing
- Realistic academic and sports profiles

## 🏗️ Architecture

### State Management
- **AuthStore**: User authentication and role management
- **ApplicantStore**: Applicant data and CRUD operations
- **UIStore**: UI state (modals, toasts, loading)
- **ConfigStore**: System configuration and settings

### Mock API Layer
Simulates realistic backend interactions with:
- 300-900ms network delays
- Error scenarios (5% timeout rate)
- localStorage persistence
- Promise-based responses

### Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly interface elements
- Accessible navigation patterns

## 🎨 Design System

### Color Palette
- **Applicant Portal**: Violet theme (#8b5cf6, #7c3aed, #6d28d9)
- **Admin Portal**: Blue theme (#3b82f6, #2563eb, #1d4ed8)
- **Neutral**: Gray scale for backgrounds and text

### Components
- Consistent styling with Tailwind CSS
- Reusable UI primitives
- Portal-specific theming
- Accessibility-first design

## 🧪 Testing

The project uses a dual testing approach:
- **Unit Tests**: Specific examples and edge cases
- **Property-Based Tests**: Universal properties with fast-check

Run tests with:
```bash
npm run test
```

## 📱 Features by Portal

### Applicant Portal
- Application status dashboard
- Multi-step application wizard
- Document upload interface
- Interview scheduling
- Message center

### Admin Portal
- Overview dashboard with KPIs
- Applicant management table
- Kanban pipeline board
- Detailed applicant profiles
- Calendar and interview management
- Communication templates
- AI-powered search
- System configuration

## 🔧 Configuration

### Environment Variables
No environment variables required - the application runs entirely in the browser with localStorage persistence.

### Customization
- Portal themes can be customized in `tailwind.config.js`
- Mock data can be modified in `src/mocks/`
- Business rules configurable through admin interface

## 📄 License

This project is for demonstration purposes only.

## 🤝 Contributing

This is a demo project. For educational purposes, feel free to explore the code and adapt it for your needs.

## 📞 Support

For questions about this demo, please refer to the documentation or create an issue in the repository.