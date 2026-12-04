# sky-blue-subway-alerts
COMP229Group 4 - Sky Blue - Crowdsourced Subway Alerts
<<<<<<< HEAD

# BACKEND DOCUMENTATION
🚇 TTC Transit Delay & Alert APIA robust, high-performance Node.js and Express backend service designed to track, manage, and report Toronto Transit Commission (TTC) subway delays, line statuses, and station updates in real time. Built with scalability and security in mind, featuring role-based access control (RBAC), JWT authentication, and rigorous k6 load-testing suites.

🚀 Core Features1. Authentication & Authorization (RBAC)JWT-Based Authentication: Secure token generation upon sign-in/registration.Role-Based Access Control (RBAC): Middleware (protect, restrictTo) protecting routes by user roles (e.g., standard commuter vs. transit moderator/admin).Secure Password Hashing: Utilizes bcrypt for secure credential storage.2. Transit Infrastructure ManagementLines & Stations API: Full CRUD operations for TTC subway lines (e.g., Line 1 Yonge-University, Line 2 Bloor-Danforth) and associated stations.Automated Seeding: Built-in seeder scripts to rapidly populate MongoDB with complete TTC network data.3. Real-Time Delay Reporting SystemCrowdsourced & Official Reports: Authenticated users can create, update, and delete delay reports linked directly to specific transit lines and stations.Aggregated Feeds: Public endpoints to query active service delays and historical reports instantly.4. Performance & Load Testing Suitek6 Integration: Comprehensive performance and stress testing scripts (loadTest.js, authLoadTest.js) capable of simulating up to 1,000+ concurrent virtual users.Latency & Threshold Validation: Automated monitoring for response time percentiles (p95) and error rates under heavy concurrency spikes.

🛠️ Tech StackRuntime:
 Node.jsFramework: Express.jsDatabase: MongoDB & Mongoose ODMAuthentication: JSON Web Tokens (JWT), bcryptjsLoad Testing: Grafana k6
 
 📂 Project ArchitectureSubways/
├── controllers/      # Route controllers (auth, transitController, etc.)
├── models/           # Mongoose schemas (User, Line, Station, Report)
├── routes/           # Express routers (auth, transit, reports)
├── middleware/       # Custom auth and RBAC middleware
├── seed/             # Database seeder scripts
├── loadTest.js       # k6 public endpoints load test script
├── authLoadTest.js   # k6 authenticated CRUD lifecycle stress test
├── server.js         # Application entry point & Express configuration
└── package.json      # Dependencies and scripts


⚙️ Getting Started & Installation1. Clone the Repositorygit clone https://github.com/Julia-Cameron/sky-blue-subway-alerts.git
cd Subways
2. Install Dependenciesnpm install
3. Configure Environment Variables

Create a .env file in the root directory and configure your environment variables:PORT=3000
MONGODB_URI=
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

4. Seed the DatabasePopulate your MongoDB instance with initial TTC lines and stations:node seed/seedTTC.js
5. Run the ServerDevelopment Mode (with nodemon):npm run dev
Production Mode:npm start
📡 API Endpoints OverviewMethodEndpointAccessDescriptionPOST/api/auth/registerPublicRegister a new user accountPOST/api/auth/loginPublicAuthenticate user and return JWTGET/api/transit/linesPublicRetrieve all TTC subway linesGET/api/transit/stationsPublicRetrieve all subway stationsGET/api/reportsPublicGet active transit delay reports feedPOST/api/reportsProtectedCreate a new delay reportPUT/api/reports/:idProtectedUpdate an existing delay reportDEL/api/reports/:idProtectedDelete a delay report🧪 Running Load & Stress TestsMake sure your Express server is running locally on port 3000, then execute your k6 performance scripts via PowerShell or terminal:Run Public Endpoint Load Test (Staged up to 50–1,000 VUs):k6 run loadTest.js
Run Authenticated CRUD Workflow Stress Test:k6 run authLoadTest.js

=======
>>>>>>> upstream/ndjadi--backend-APIs
