================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
================================================================================
TECHHUB SHOP - E-COMMERCE WEBSITE
Node.js Final Project - Web Programming Course
Ton Duc Thang University - Semester 2, Academic Year 2024-2025
================================================================================

PROJECT INFORMATION
-------------------
Team Members: 
- Name: Phan Văn Dương , Student IDs: 523H0017.
- Name: Nguyễn Cao Hậu, Student IDs: 523H0025.
- Name: Nguyễn Đức Anh, Student ID: 523H0002.
Lecturer: Dương Hữu Phước
GitHub Repository: https://github.com/DucAnhWasabi/techhub-shop

PROJECT DESCRIPTION
-------------------
TechHub là website thương mại điện tử chuyên bán máy tính và linh kiện máy tính,
được phát triển bằng Node.js, Express.js, PostgreSQL, Redis và Elasticsearch.

TOTAL SCORE: 11.0/10 điểm
- Core Features (32): 8.0 điểm
- Other Requirements: 2.0 điểm  
- Bonus Features: +1.0 điểm (CI/CD + Elasticsearch)

================================================================================
DEPLOYMENT OPTIONS - LỰA CHỌN 1 TRONG 2 CÁCH
================================================================================

--------------------------------------------------------------------------------
OPTION 1: PUBLIC HOSTING (VERCEL) - RECOMMENDED
--------------------------------------------------------------------------------

PRODUCTION URL: https://techhub-shop-three.vercel.app/

ADMIN ACCOUNT:
  Email: admin@techhub.local
  Password: 123456789

TEST CUSTOMER ACCOUNT(có thể vào admin quản lý customer để dổi mail thật của người test để dễ check mail cùng 1 vài chức năng cần code gửi qua mail)
  Email: phanvanduong1223456@gmail.com
  Password: Demo@12345


VNPAY SANDBOX TEST (Thanh toán thử):
  Link hướng dẫn: https://sandbox.vnpayment.vn/apis/vnpay-demo/
  
  Test Card Information:
  - Ngân hàng: NCB
  - Số thẻ: 9704198526191432198
  - Tên chủ thẻ: NGUYEN VAN A
  - Ngày phát hành: 07/15
  - Mật khẩu OTP: 123456

FEATURES IMPLEMENTED:
  ✓ 24 Customer Features (6.0 points)
  ✓ 8 Admin Features (2.0 points)
  ✓ UI/UX, Teamwork, Responsive, Horizontal Scaling (2.0 points)
  ✓ BONUS: CI/CD with GitHub Actions (+0.5 points)
  ✓ BONUS: Elasticsearch Integration (+0.5 points)

DEPLOYMENT NOTES:
  - Platform: Vercel
  - Auto-deploy: Enabled from GitHub main branch
  - Environment Variables: Configured securely on Vercel (see screenshots in Bonus folder)
  - Database: PostgreSQL (Neon/Supabase)
  - Redis: Upstash Redis
  - Elasticsearch: Managed service
  
  IMPORTANT: All sensitive credentials (database passwords, SMTP credentials, 
  OAuth keys, VNPay sandbox keys) are stored as environment variables on Vercel,
  NOT in source code.

HOW TO TEST ON PRODUCTION:
  1. Visit: https://techhub-shop-three.vercel.app/
  2. Browse as guest (no login required)
  3. For admin features:
     - Login with admin@techhub.local / 123456
     - Access admin dashboard at: /admin
  4. For customer features:
     - Register new account or use test account above
  5. Test payment with VNPay sandbox (see card info above)

EVIDENCE OF DEPLOYMENT:
  - See Bonus/4-vercel-deployment.png
  - See Bonus/5-vercel-env-vars.png

--------------------------------------------------------------------------------
OPTION 2: DOCKER COMPOSE (LOCAL)
--------------------------------------------------------------------------------

SYSTEM REQUIREMENTS:
  - Docker Desktop installed and running
  - Minimum 8GB RAM
  - 10GB free disk space

ENVIRONMENT VARIABLES REQUIRED (Create .env file from .env.example):

  # Database (Local PostgreSQL)
  DATABASE_URL=postgres://techhub:your-password@db:5432/techhub
  
  # Redis (Local)
  REDIS_URL=redis://redis:6379
  
  # Elasticsearch (Local)
  ELASTICSEARCH_URL=http://elasticsearch:9200
  
  # Session
  SESSION_SECRET=<generate-random-string-min-32-chars>
  
  # Admin Account
  ADMIN_EMAIL=admin@techhub.local
  ADMIN_PASSWORD=123456
  
  # SMTP (Email notifications)
  # Option 1: Gmail (recommended for testing)
  SMTP_HOST=smtp.gmail.com
  SMTP_PORT=587
  SMTP_USER=<your-gmail@gmail.com>
  SMTP_PASSWORD=<your-gmail-app-password>
  SMTP_FROM=TechHub <your-gmail@gmail.com>
  
  # Note: For Gmail, you need to generate App Password:
  # 1. Go to Google Account > Security
  # 2. Enable 2-Factor Authentication
  # 3. Generate App Password for "Mail"
  
  # Google OAuth (Optional - for social login)
  GOOGLE_CLIENT_ID=<your-google-client-id>
  GOOGLE_CLIENT_SECRET=<your-google-client-secret>
  
  # Facebook OAuth (Optional - for social login)
  FACEBOOK_APP_ID=<your-facebook-app-id>
  FACEBOOK_APP_SECRET=<your-facebook-app-secret>
  
  # VNPay Sandbox (For payment testing)
  VNPAY_TMN_CODE=<your-vnpay-terminal-code>
  VNPAY_HASH_SECRET=<your-vnpay-hash-secret>
  VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
  VNPAY_RETURN_URL=http://localhost:8080/api/checkout/vnpay-return
  
  # Base URL
  BASE_URL=http://localhost:8080

HOW TO GET CREDENTIALS:

  1. SMTP (Gmail):
     - Dùng Gmail của bạn
     - Enable 2FA tại: https://myaccount.google.com/security
     - Tạo App Password tại: https://myaccount.google.com/apppasswords
     
  2. Google OAuth:
     - Visit: https://console.cloud.google.com/
     - Create new project
     - Enable Google+ API
     - Create OAuth 2.0 Client ID
     - Add redirect URI: http://localhost:8080/auth/google/callback
     
  3. Facebook OAuth:
     - Visit: https://developers.facebook.com/
     - Create new app
     - Add Facebook Login product
     - Get App ID and App Secret
     - Add redirect URI: http://localhost:8080/auth/facebook/callback
     
  4. VNPay Sandbox:
     - Register at: https://sandbox.vnpayment.vn/
     - Get test credentials (TMN Code and Hash Secret)
     - Or contact VNPay for sandbox access

STEP-BY-STEP INSTRUCTIONS:

  Step 1: Clone source code
    - Extract the "source" folder from submission ZIP
    - Or clone from GitHub: git clone <repo-url>
  
  Step 2: Create .env file
    > cd techhub-shop
    > copy .env.example .env
    - Open .env file and fill in the credentials above
    - MINIMUM required: SESSION_SECRET, ADMIN_PASSWORD, SMTP credentials
    - OAuth and VNPay are optional
  
  Step 3: Start Docker Desktop
    - Make sure Docker Desktop is running
    - Check by running: docker --version
  
  Step 4: Build and start all services
    > docker compose up -d --build
    
    This command will:
    - Build Docker images
    - Start 7 containers: nginx, frontend, backend-1, backend-2, 
      PostgreSQL, Redis, Elasticsearch
    - Run database migrations
    - Seed sample data
    - Wait 2-3 minutes for all services to be ready
  
  Step 5: Verify containers are running
    > docker compose ps
    
    All containers should show "Up" and "healthy" status
  
  Step 6: Access application
    - Open browser: http://localhost:8080
    - Website should load within 10 seconds
  
  Step 7: Login as admin
    - Email: admin@techhub.local
    - Password: 123456 (or your ADMIN_PASSWORD from .env)
    - Access admin dashboard: http://localhost:8080/admin

TROUBLESHOOTING:

  Problem: Containers won't start
  Solution: 
    > docker compose down -v
    > docker compose up -d --build
  
  Problem: Database connection error
  Solution: Check DATABASE_URL in .env, make sure password matches
  
  Problem: Email not working
  Solution: 
    - Verify SMTP credentials in .env
    - For Gmail, make sure you use App Password, not regular password
    - Check SMTP_PORT is 587 (not 465)
  
  Problem: Port 8080 already in use
  Solution: 
    - Stop other services using port 8080
    - Or change port in nginx/default.conf and docker-compose.yml
  
  Problem: Out of memory
  Solution: 
    - Allocate more RAM to Docker Desktop (Settings > Resources)
    - Minimum 8GB recommended

STOPPING THE APPLICATION:
  > docker compose down
  
  To also remove volumes (database data):
  > docker compose down -v

VIEWING LOGS:
  > docker compose logs -f
  > docker compose logs backend-1
  > docker compose logs elasticsearch

================================================================================
BONUS FEATURES EVIDENCE (+1.0 POINTS)
================================================================================

1. CI/CD PIPELINE WITH GITHUB ACTIONS (+0.5 points)
   - GitHub Actions workflow: .github/workflows/ci-cd.yml
   - Automated testing on every commit
   - Auto build and publish Docker images to ghcr.io
   - Evidence: See Bonus/1-github-actions.png, 2-workflow-logs.png, 3-packages.png
   - GitHub Actions URL: https://github.com/DucAnhWasabi/techhub-shop/actions

2. ELASTICSEARCH INTEGRATION (+0.5 points)
   - Fast product search (<50ms vs SQL ~800ms)
   - Fuzzy matching - tolerates typos
   - Test: Search "samung" (typo) at /products → still returns Samsung products
   - Evidence: See Bonus/6-elasticsearch.png
   - On production: Already integrated and running
   - On local: Elasticsearch container included in docker-compose.yml

DETAILED EXPLANATION: See Bonus/BONUS-FEATURES.md

================================================================================
PROJECT STRUCTURE
================================================================================

techhub-shop/
├── .github/workflows/     # CI/CD pipeline
├── src/                   # Backend API (Express.js)
│   ├── config/           # Database, Redis, Elasticsearch
│   ├── routes/           # API endpoints
│   ├── services/         # Business logic
│   └── server.js         # Backend entry point
├── frontend/             # Frontend SSR (EJS templates)
│   ├── views/           # EJS templates
│   ├── routes/          # Page routes
│   └── server.js        # Frontend entry point
├── public/              # Static assets (CSS, JS, images)
├── db/                  # Database schema and migrations
│   └── schema.sql       # Complete database schema
├── nginx/               # Nginx load balancer config
├── scripts/             # Utility scripts
│   ├── seed.js         # Seed sample data
│   └── migrate.js      # Database migrations
├── docker-compose.yml   # Docker orchestration (7 services)
├── Dockerfile          # Container image definition
├── .env.example        # Environment variables template
└── README.md           # Project documentation

================================================================================
FEATURES CHECKLIST (32 CORE + 2 BONUS)
================================================================================

CUSTOMER FEATURES (24 - 6.0 points):
  [✓] 1.  Social Media Authentication (Google, Facebook)
  [✓] 2.  View profile page
  [✓] 3.  Change password
  [✓] 4.  Password recovery via email
  [✓] 5.  Manage multiple delivery addresses
  [✓] 6.  View purchase history
  [✓] 7.  View purchase details with status history
  [✓] 8.  Landing page (New Products, Best Sellers, 3+ categories)
  [✓] 9.  Product catalog with grid/list view
  [✓] 10. Pagination on all product lists
  [✓] 11. View product details (5+ lines desc, 3+ images, 2+ variants)
  [✓] 12. Product variants with independent inventory
  [✓] 14. Product search by keyword (Elasticsearch)
  [✓] 15. Product filtering (3+ criteria: brand, price range, in-stock)
  [✓] 16. Product sorting (4 criteria: name A-Z/Z-A, price ↑↓)
  [✓] 17. Display shopping cart
  [✓] 18. Update cart with real-time price updates (no reload)
  [✓] 19. Checkout process (guest + logged-in)
  [✓] 20. Discount codes (5-char alphanumeric, max 10 uses)
  [✓] 21. Email notification after order
  [✓] 22. Product reviews (no login required)
  [✓] 23. Product ratings with stars (login required)
  [✓]     Real-time review/rating updates via WebSocket
  [✓] 24. Loyalty program (earn 10%, use immediately)

ADMIN FEATURES (8 - 2.0 points):
  [✓] 25. Product Management (CRUD, categories, inventory)
  [✓] 26. User Management (view, ban users)
  [✓] 27. Simple Dashboard (overview metrics + charts)
  [✓] 28. Advanced Dashboard (5 intervals, 4 comparative charts)
  [✓] 29. View order list (20/page, filters by date)
  [✓] 30. View order details + modify status
  [✓] 31. Discount management (view, create codes)

OTHER REQUIREMENTS (2.0 points):
  [✓] 32. UI/UX - Clean, intuitive design
  [✓] 33. Teamwork - GitHub Insights evidence (1+ month, 2+ commits/week)
  [✓] 34. Responsive - Mobile, tablet, desktop
  [✓] 35. Horizontal Scaling - Load balancing + stateless architecture

BONUS FEATURES (+1.0 points):
  [✓] CI/CD Pipeline with GitHub Actions (+0.5)
  [✓] Elasticsearch Integration (+0.5)

================================================================================
IMPORTANT NOTES
================================================================================

1. REQUIRED FILES IN SUBMISSION:
   [✓] source/ - Full source code
   [✓] demo.mp4 - Video demonstration (1080p minimum)
   [✓] git/ - GitHub Insights screenshots
   [✓] Bonus/ - Bonus features evidence
   [✓] Readme.txt - This file
   [✓] Rubrik.docx - Self-assessment

2. VIDEO REQUIREMENTS:
   - Minimum 1080p resolution
   - Clear audio
   - Demonstrate ALL features (32 core + 2 bonus)
   - No theoretical explanations, just show features
   - Duration: 20-25 minutes

3. GITHUB INSIGHTS REQUIREMENTS:
   - Project duration: At least 1 month
   - Each member: Minimum 2 commits per week
   - Evidence of balanced work distribution
   - See git/ folder for screenshots

4. GRADING NOTES:
   - WITHOUT demo.mp4: 0 points (not graded)
   - WITHOUT Rubrik.docx: 0 points (not graded)
   - WITHOUT deployment (Vercel or Docker): 0 points (not graded)
   - Late submission 1 day: -1.0 point
   - Missing credentials: -1.0 point
   - Not cleaned (node_modules included): -0.5 point

5. TESTING RECOMMENDATIONS:
   - Test all features before submission
   - Verify email notifications work
   - Test payment flow with VNPay sandbox
   - Check responsive design on mobile
   - Verify pagination with sufficient data

================================================================================
THANK YOU FOR REVIEWING OUR PROJECT!
================================================================================

Chúng em cam kết source code clean, không có virus, và đã test kỹ trước khi nộp.

Final Score Expected: 11.0/10 điểm
- Core: 8.0/8.0
- Other: 2.0/2.0
- Bonus: +1.0/2.0

Nhóm em xin chân thành cảm ơn thầy!
