# Central Bank Fraud Detection Consortium

**Production-grade React + TypeScript application** for a Central Bank-led fraud detection consortium with complete RBAC, mock API layer, and Redux Toolkit + RTK Query architecture.

## 🏗️ Architecture

- **State Management**: Redux Toolkit + RTK Query for all network calls
- **Mock API**: Mock Service Worker (MSW) intercepting real fetch calls
- **UI**: Material UI v6 with RTL support for Arabic
- **Routing**: React Router v6 with protected routes
- **i18n**: react-i18next (English + Arabic)
- **Forms**: React Hook Form + Zod validation
- **Backend Ready**: Swap MSW for real API by changing `VITE_API_BASE_URL` only

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server (MSW enabled)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 👥 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Central Bank Supervisor | supervisor@centralbank.sa | password123 |
| Central Bank Analyst | analyst@centralbank.sa | password123 |
| Consortium Admin | admin@consortium.sa | password123 |
| Bank Admin | admin@alrajhibank.com.sa | password123 |
| Bank Fraud Analyst | fraud@alrajhibank.com.sa | password123 |
| Bank Risk Officer | risk@alrajhibank.com.sa | password123 |
| Internal Auditor | auditor@centralbank.sa | password123 |

## 🔐 Role-Based Access Control (RBAC)

### Central Bank Roles
- **CENTRALBANK_SUPERVISOR**: Full access - manage banks, review/approve cases, approve rules, analytics
- **CENTRALBANK_DATA_ANALYST**: Review cases, view scoring, BTIN access, analytics
- **CONSORTIUM_ADMIN**: Manage banks, users, access profiles, audit logs

### Bank Roles
- **BANK_ADMIN**: Manage bank users, submit cases, view scoring
- **BANK_FRAUD_ANALYST**: Submit cases, view scoring, BTIN search
- **BANK_RISK_OFFICER**: Submit cases, manage rules, view scoring, BTIN access
- **INTERNAL_AUDITOR**: Read-only audit logs and analytics

## 📁 Project Structure

```
/src
  /app          - Redux store, slices, i18n config, theme
  /assets       - i18n locales (en/ar)
  /common       - RBAC hooks, shared components
  /features     - Feature modules (cases, rules, scoring, btin, etc.)
  /services     - RTK Query API services
  /mocks        - MSW handlers + seed data
  /types        - TypeScript interfaces
```

## 🔄 Swapping to Real Backend

**Zero code changes required!**

1. Set environment variable:
   ```bash
   VITE_API_BASE_URL=https://your-api.com/api
   ```

2. Disable MSW in `src/main.tsx`:
   ```typescript
   // Comment out or remove MSW initialization
   // await import('./mocks/browser')...
   ```

3. Deploy - RTK Query services remain unchanged!

## 🌐 API Endpoints (Mocked)

All endpoints under `/api`:

- **Auth**: `/auth/login`, `/auth/refresh`
- **Banks**: `/banks`, `/banks/:id`, `/banks/:id/users`
- **Access**: `/access-profiles`
- **Cases**: `/cases`, `/cases/:id`, `/cases/:id/submit|approve|reject`
- **Rules**: `/rules`, `/rules/:id`, `/rules/:id/activate`, `/rules/simulate`
- **Scoring**: `/transactions/:id/score`, `/scores/live`
- **BTIN**: `/btin/search`, `/btin/batch`, `/btin/entries/:id`
- **Audit**: `/audit/logs`
- **Analytics**: `/analytics/summary`

## 🧪 Testing

The MSW setup enables:
- **Unit tests**: Test components with mocked API responses
- **E2E tests**: Cypress with deterministic data
- **Integration tests**: Full workflows with realistic delays (200-500ms)

## 🌍 Internationalization

Toggle between English/Arabic via UI. RTL automatically enabled for Arabic.

Translation files: `src/assets/locales/{en|ar}/common.json`

## 🎨 Features Implemented

✅ Complete Redux Toolkit + RTK Query setup  
✅ 9 roles with granular permissions  
✅ Bank registry & user provisioning  
✅ Fraud case submission & approval workflow  
✅ Rule builder with versioning  
✅ AI scoring viewer with explanation  
✅ BTIN intelligence search  
✅ Analytics dashboards  
✅ Audit trail  
✅ RTL support (Arabic)  
✅ Protected routes  
✅ Mock Service Worker with realistic data  

## 📊 Key Technologies

- React 18 + TypeScript
- Redux Toolkit + RTK Query
- Material UI v6 + Emotion
- Mock Service Worker (MSW)
- React Router v6
- react-i18next
- React Hook Form + Zod
- MUI DataGrid

## 🔧 Development Notes

- **MSW**: Only active in development (`NODE_ENV !== 'production'`)
- **Type Safety**: Full TypeScript coverage across domain models
- **Code Organization**: Features colocated with their logic
- **Performance**: RTK Query caching + automatic refetching

## 📄 License

Internal use only - Central Bank Fraud Detection Consortium
