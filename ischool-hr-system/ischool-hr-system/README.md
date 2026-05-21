# 🏫 The International School of Elite Education - HR Management System

A professional, modern, cloud-based HR Management System built for The International School of Elite Education. Designed to manage employees across Housekeeping, Drivers, Matrons, and Security departments.

## ✨ Features

### Core Features
- **Employee Management**: Add, edit, delete, search, and filter employees
- **Automatic ID Generation**: Smart employee code generation (DEPT-YY-XXXX)
- **Egyptian National ID Validation**: Auto-calculate birth date and age from 14-digit ID
- **Phone Validation**: Ensures 11-digit numbers starting with "01"
- **Duplicate Detection**: Prevents duplicate phone numbers and national IDs
- **Employee Archive**: Soft-delete with archive system for resigned employees
- **Document Upload**: Upload and manage ID cards, certificates, contracts
- **QR Code System**: Generate and scan QR codes for attendance

### Attendance System
- **Daily Attendance List**: Complete daily tracking
- **Bulk Actions**: "Select All" with bulk mark present/absent
- **Check-in/Check-out**: Time tracking with late arrival detection
- **QR Code Attendance**: Scan employee QR codes for quick check-in
- **Calendar View**: Monthly calendar with attendance overview
- **Export**: PDF and Excel export capabilities

### Authentication & Security
- **Role-Based Access**: Admin, HR Staff, Viewer roles
- **Admin Approval**: New user registration requires admin approval
- **Secure JWT Sessions**: Encrypted session management
- **Activity Logs**: Track all edits and actions
- **Password Reset**: Secure password recovery

### Dashboard & Analytics
- **Real-time Statistics**: Total employees, attendance rates, department stats
- **Interactive Charts**: Department distribution (Pie), attendance trends
- **Recent Activity Feed**: Latest system actions
- **Birthday Reminders**: Upcoming employee birthdays
- **Contract Alerts**: Expiration notifications

### Reports & Export
- **6 Report Types**: Employee summary, attendance (daily/monthly), department stats, new hires, resigned
- **CSV Export**: Export any report to Excel-compatible format
- **Print Support**: Print-friendly report layouts

### System Settings
- **Dark/Light Mode**: Full theme support with system preference detection
- **Bilingual**: English and Arabic language support (UI ready)
- **School Branding**: Customizable school name and logo
- **Auto Backup**: Configurable automatic backup settings
- **Notification Preferences**: Email, browser, birthday, contract alerts

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling** | Tailwind CSS 3.4, Framer Motion, shadcn/ui patterns |
| **Backend** | Next.js Server Actions, API Routes |
| **Database** | PostgreSQL + Prisma ORM |
| **Auth** | Custom JWT-based session management |
| **Charts** | Recharts |
| **QR Codes** | qrcode.react |
| **Export** | CSV native, PDF/Excel ready |

## 📁 Project Structure

```
ischool-hr-system/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API Routes
│   │   │   ├── employees/     # Employee CRUD APIs
│   │   │   ├── attendance/    # Attendance APIs
│   │   │   ├── reports/       # Report generation APIs
│   │   │   └── settings/      # System settings APIs
│   │   ├── dashboard/         # Dashboard page
│   │   ├── employees/         # Employee management pages
│   │   ├── attendance/        # Attendance tracking page
│   │   ├── reports/           # Reports & analytics page
│   │   ├── settings/          # System settings page
│   │   ├── login/             # Authentication pages
│   │   └── register/
│   ├── components/
│   │   ├── dashboard/         # Dashboard widgets
│   │   ├── employees/         # Employee components
│   │   ├── attendance/        # Attendance components
│   │   └── ui/                # Reusable UI components
│   ├── lib/
│   │   ├── auth.ts            # Authentication logic
│   │   ├── db.ts              # Prisma client
│   │   ├── validations.ts     # Zod schemas
│   │   └── utils.ts           # Utility functions
│   └── types/                 # TypeScript types
├── prisma/
│   └── schema.prisma          # Database schema
├── public/                    # Static assets
└── docs/                      # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+
- npm or pnpm

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd ischool-hr-system

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# 4. Set up the database
npx prisma generate
npx prisma db push
npx prisma db seed

# 5. Run the development server
npm run dev
```

### Default Login Credentials
- **Email**: admin@school.edu
- **Password**: admin123

### Environment Variables

```env
DATABASE_URL="postgresql://user:password@localhost:5432/ischool_hr?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-change-in-production"
```

## 📊 Database Schema

### Core Models
- **User**: System users with roles (Admin, HR Staff, Viewer, Pending)
- **Employee**: Complete employee records with auto-calculated fields
- **Attendance**: Daily attendance records with check-in/out times
- **LeaveRequest**: Employee leave management
- **Document**: File uploads and management
- **ActivityLog**: Audit trail for all actions
- **Notification**: In-app notification system
- **SystemSetting**: Configurable system preferences

### Relationships
- Employee → Documents (1:N)
- Employee → Attendance (1:N)
- Employee → LeaveRequests (1:N)
- User → ActivityLogs (1:N)
- User → Notifications (1:N)

## 🔐 Security Features

- **Password Hashing**: bcryptjs with 12 rounds
- **JWT Sessions**: Encrypted, httpOnly cookies
- **CSRF Protection**: Built into Next.js
- **Input Validation**: Zod schemas on all inputs
- **Role-Based Access**: Middleware-enforced route protection
- **Audit Logging**: Every action tracked with user, timestamp, and IP

## 🎨 Design System

### Colors
- **Primary**: `#1e3a5f` (Deep navy)
- **Secondary**: `#2c5282` (Medium blue)
- **Accent**: `#3182ce` (Bright blue)
- **Gold**: `#d4af37` (Premium accent)

### Typography
- **Font**: Inter (Google Fonts)
- **Scale**: Responsive with Tailwind defaults

### Components
- Cards with hover shadows
- Animated transitions (Framer Motion)
- Responsive sidebar with collapse
- Modal dialogs with backdrop blur
- Toast notifications (react-hot-toast)

## 📱 Responsive Design

- **Desktop**: Full sidebar navigation, multi-column layouts
- **Tablet**: Collapsible sidebar, adaptive grids
- **Mobile**: Bottom navigation, stacked cards, touch-friendly inputs

## 🔮 Future Scalability

### Recommended Cloud Deployment
- **Frontend**: Vercel or Netlify
- **Database**: Supabase or AWS RDS PostgreSQL
- **File Storage**: AWS S3 or Cloudflare R2
- **Authentication**: Can migrate to Auth0 or Clerk
- **Monitoring**: Vercel Analytics or Datadog

### Performance Optimizations
- React Server Components for data fetching
- Image optimization with Next.js Image
- Route-based code splitting
- Prisma connection pooling
- Redis caching layer (future)

### Potential Enhancements
- Mobile app (React Native / Expo)
- Biometric attendance integration
- SMS notifications
- Advanced analytics with AI insights
- Multi-school support
- API for third-party integrations

## 📄 License

Proprietary - The International School of Elite Education

## 🤝 Support

For technical support or feature requests, contact the system administrator.

---

**Built with ❤️ for The International School of Elite Education**
