# Astra - Game Server Hosting Platform

A comprehensive game server hosting platform with Pterodactyl integration, built with React, TypeScript, Node.js, and PostgreSQL.

## 🚀 Features

### Customer Panel
- ✅ Real-time server console with WebSocket
- ✅ File manager for server files
- ✅ Server properties configuration
- ✅ Minecraft version selector
- ✅ One-click mod/plugin installation (Modrinth & CurseForge integration)
- ✅ Live player manager
- ✅ Server statistics dashboard
- ✅ Payment system (UPI-based)

### Admin Panel
- ✅ Complete server management
- ✅ User management
- ✅ Payment approval system
- ✅ Settings editor (site name, favicon, UPI ID, social links)
- ✅ Plan management (create/edit/delete)
- ✅ Dashboard with analytics

### Security Features
- ✅ JWT authentication
- ✅ Rate limiting
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ Input validation
- ✅ Secure WebSocket connections
- ✅ Environment variable configuration

## 📋 Project Structure

```
Astra/
├── frontend/
│   ├── src/
│   │   ├── pages/          # React pages
│   │   ├── components/     # React components
│   │   ├── store/          # Zustand stores
│   │   ├── api/            # API client
│   │   ├── hooks/          # Custom hooks
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── routes/         # Express routes
│   │   ├── controllers/    # Business logic
│   │   ├── services/       # Services (Auth, Server, Payment, Pterodactyl)
│   │   ├── middleware/     # Express middleware
│   │   ├── config/         # Configuration files
│   │   └── server.ts       # Main server file
│   ├── tsconfig.json
│   ├── .env.example
│   └── package.json
│
├── shared/                  # Shared types and utilities
└── package.json            # Root package.json (monorepo)
```

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling with dark gradient theme
- **Zustand** - State management
- **Socket.io Client** - Real-time communication
- **React Router** - Navigation
- **Axios** - HTTP client

### Backend
- **Node.js + Express** - Server framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Socket.io** - Real-time updates
- **axios** - HTTP client for Pterodactyl API
- **winston** - Logging

## 📦 Installation

### Prerequisites
- Node.js 18+
- PostgreSQL 12+
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/lexus-sketch/Astra.git
cd Astra
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup Environment Variables

**Backend (.env)**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

Key variables to set:
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `PTERODACTYL_URL`, `PTERODACTYL_API_KEY`
- `JWT_SECRET` (generate a strong random string)
- `OWNER_UPI_ID` (for payment collection)

### 4. Setup Database
```bash
# Start PostgreSQL
# Database will be initialized automatically on first server start
```

### 5. Development

**Terminal 1 - Frontend**
```bash
npm run dev -w frontend
# Available at http://localhost:5173
```

**Terminal 2 - Backend**
```bash
npm run dev -w backend
# Available at http://localhost:3000
```

### 6. Production Build
```bash
npm run build
npm start
```

## 🔒 Security Considerations

### Implemented
- JWT-based authentication with 7-day expiry
- Password hashing with bcrypt (10 rounds)
- Rate limiting (100 requests/15 min, 5 login attempts/15 min)
- CORS protection
- Input validation with Zod
- Role-based access control
- Secure WebSocket authentication

### Best Practices
1. Change `JWT_SECRET` in production
2. Use HTTPS/WSS in production
3. Set strong database passwords
4. Enable database backups
5. Monitor logs for suspicious activity
6. Regularly update dependencies
7. Use environment variables for sensitive data
8. Implement CAPTCHA for signup/login

## 🔄 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `POST /api/auth/logout` - Logout

### Servers
- `GET /api/servers` - List user servers
- `POST /api/servers` - Create new server
- `GET /api/servers/:id` - Get server details
- `PUT /api/servers/:id` - Update server
- `DELETE /api/servers/:id` - Delete server
- `GET /api/servers/:id/console` - Get console
- `POST /api/servers/:id/console` - Send command
- `GET /api/servers/:id/files` - List files
- `GET /api/servers/:id/players` - Get players
- `POST /api/servers/:id/mods/install` - Install mod

### Payments
- `POST /api/payments/initiate` - Start payment
- `POST /api/payments/:id/submit` - Submit payment proof
- `GET /api/payments` - Get payment history

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/servers` - List all servers
- `GET /api/admin/payments` - List payments
- `POST /api/admin/payments/:id/approve` - Approve payment
- `POST /api/admin/payments/:id/reject` - Reject payment
- `GET /api/admin/plans` - List plans
- `POST /api/admin/plans` - Create plan
- `PUT /api/admin/plans/:id` - Update plan
- `DELETE /api/admin/plans/:id` - Delete plan

## 🎨 Dark Gradient Theme

The UI uses a professional dark gradient theme:
- Primary background: `#0f0f0f` to `#16213e`
- Accent color: Blue (`#3b82f6`)
- Secondary accent: Purple (`#a855f7`)
- Glass morphism effects for cards
- Neon glow effects on hover

## 💳 Payment System (UPI)

### Flow
1. Customer selects a plan and enters amount
2. Owner UPI ID is displayed to customer
3. Customer makes payment via their UPI app
4. Customer receives UTR number from bank
5. Customer enters UTR in the platform
6. Admin reviews and approves/rejects payment
7. Upon approval, server allocation begins

## 🔗 Third-party Integrations

### Pterodactyl API
- Server creation/deletion
- Console command execution
- Server status monitoring
- File management
- Player management

### Future Integrations
- Modrinth API for mods
- CurseForge API for plugins
- Email notifications
- Discord bot integration
- Analytics dashboard

## 📝 Database Schema

### Users Table
- id, email, password_hash, name, role, created_at, updated_at

### Servers Table
- id, user_id, name, game_type, pterodactyl_id, status, ip_address, port, version, created_at, updated_at

### Payments Table
- id, user_id, amount, plan_id, status, utr_number, screenshot_url, created_at, approved_at, rejection_reason

### Plans Table
- id, name, price, players, storage, ram, cpu, created_at

### Settings Table
- id, key, value, created_at, updated_at

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Check credentials in .env
psql -U postgres -h localhost
```

### Pterodactyl Connection Error
```bash
# Verify API key and URL are correct
# Check Pterodactyl panel is accessible
# Ensure firewall allows connections
```

### WebSocket Connection Issues
```bash
# Check CORS configuration
# Ensure WSS is enabled in production
# Verify no proxy issues
```

## 🚀 Deployment

### Recommended Platforms
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Backend**: AWS EC2, DigitalOcean, Heroku
- **Database**: AWS RDS, Digital Ocean Managed, Planetscale

### Docker Support (Coming Soon)
```bash
docker-compose up
```

## 📚 Documentation

- [Pterodactyl API Docs](https://pterodactyl-api-docs.netvpx.com/)
- [React Documentation](https://react.dev)
- [Express.js Guide](https://expressjs.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Socket.io Documentation](https://socket.io/docs/)

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support, contact us or open an issue on GitHub.

---

**Built with ❤️ for game server enthusiasts**

## 🧪 End-to-end Console Flow (E2E)

A helper script is provided to exercise the full signup → purchase → server creation → mod install → console flow from the command line. It simulates a customer performing a purchase and an admin approving it, then requests server creation and issues a console command.

Run it from the repository root with the backend and frontend running:

```bash
# Start backend and frontend in separate terminals
npm run dev -w backend
npm run dev -w frontend

# In a third terminal run the E2E script
node scripts/e2e_flow.mjs
```

Notes:
- The script creates a temporary test user (email prefixed `e2e+`) and uses the admin credentials (`admin@astra.local` / `Admin@123456`) to approve payments during the flow.
- The mod installation step calls the Modrinth search endpoint and requests an install; direct binary upload to Pterodactyl may be limited by the Pterodactyl panel configuration.
- This script is intended for development/testing only and will create records in the local database.

No other markdown files were added; this project contains a single README.md at the repository root.
