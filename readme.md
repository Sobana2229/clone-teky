# 🧾 DevPayroll - Project Overview

## 📦 1. Frontend Web
- **Language**: JavaScript  
- **Framework**: [Vite](https://vitejs.dev/) + [React.js](https://react.dev/)  
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)  
- **Toast Notifications**: [react-toastify](https://fkhadra.github.io/react-toastify/introduction)  
- **HTTP Request**: [Axios](https://axios-http.com/)

## 🖥️ 2. Backend
- **Language**: JavaScript  
- **Database**: PostgreSQL  
- **ORM**: [Sequelize](https://sequelize.org/)  
- **Framework**: [Express.js](https://expressjs.com/)  
- **HTTP Request**: Axios (for external/internal API calls)

## 🌐 3. Development URLs
- **Frontend**: [https://vps.devpayroll.tekydoct.com/](https://vps.devpayroll.tekydoct.com/)  
- **Backend (API)**: [https://vps.devpayroll.tekydoct.com/api/](https://vps.devpayroll.tekydoct.com/api/)

## 🔌 4. Third-Party Integrations
- **Zoho People**: Related to employee data and management  
- **Zoho Books**: Related to financial data and transactions  

## 🛠️ 5. Frontend Local Setup

```bash
# 1. Setup your .env file (copy from .env.example if available)

# 2. Install dependencies
npm install

# 3. Run development server
npm run dev
```

## 🛠️ 5. Frontend Local Setup
```bash
# 1. Setup your .env file (copy from .env.example if available)

# 2. Create the database
npx sequelize-cli db:create

# 3. Run migrations
npx sequelize-cli db:migrate

# 4. (Optional) Seed the database
npx sequelize-cli db:seed:all

# 5. Run development server
npm run dev
```