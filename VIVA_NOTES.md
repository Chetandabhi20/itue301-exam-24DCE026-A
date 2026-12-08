# SwiftParcel - Viva Preparation Notes

## Task 1: React Component Architecture, Routing, State

### Files:
- `src/App.jsx` - Main router with lazy-loaded AgentPanel
- `src/main.jsx` - Entrypoint with BrowserRouter and AuthProvider
- `src/context/AuthContext.jsx` - Auth state management (login, logout, token storage)
- `src/components/NavBar.jsx` - Top navigation bar with role-based links
- `src/components/ProtectedRoute.jsx` - Route guard for authentication
- `src/components/ParcelCard.jsx` - Presentational component for parcel display
- `src/pages/LoginPage.jsx` - Authentication page with sign-in/create-account
- `src/pages/BookParcelPage.jsx` - Parcel booking form with live estimate
- `src/pages/MyParcelsPage.jsx` - List of user's parcels with filtering
- `src/pages/AgentPanel.jsx` - Agent dashboard (lazy-loaded)

### Viva Questions:
1. **Why is the estimate derived during render instead of stored in useState?**
   - Deriving during render eliminates unnecessary state, keeps calculations consistent, avoids stale values, and follows React's functional paradigm.

2. **How does the lazy loading of AgentPanel work?**
   - Uses React.lazy() with Suspense. The chunk loads only when /agent route is accessed, not at app startup.

3. **Why use AuthContext instead of Redux?**
   - Simple auth state only (customer, token, role). Context API avoids library overhead and is sufficient for this scope.

---

## Task 2: Bundle Size, Lazy Loading, Performance

### Files:
- `src/pages/AgentPanel.jsx` - The lazy-loaded component
- `vite.config.js` - Vite build configuration
- `frontend/build-logs/build-before-lazy.txt` - Build output without lazy loading
- `frontend/build-logs/build-after-lazy.txt` - Build output with lazy loading

### Viva Questions:
1. **What's the benefit of code splitting for initial load?**
   - Reduces initial bundle size, faster TTI, better perceived performance. User doesn't need agent code until they visit /agent.

2. **How does gzip compression affect bundle sizes?**
   - Gzip compresses repeated patterns; JS with many imports exports strings compresses well. The main bundle shows minimal change, but the separate chunk is tiny.

3. **Why is the main bundle not much smaller after lazy loading?**
   - AgentPanel is a small component (~3KB). Most bundle weight is shared dependencies (React, Vite runtime).

4. **What happens if we preload the AgentPanel chunk?**
   - It would defeat lazy loading by downloading the code early. The current approach is optimal.

---

## Task 3: Express REST API, Middleware, JWT Auth

### Files:
- `server.js` - Server entry (DB connect, listeners, listen)
- `app.js` - Express app with middleware pipeline
- `middleware/requestLogger.js` - Logs [METHOD] [PATH] [STATUS] [TIME]
- `middleware/authGuard.js` - Verifies JWT, sets req.user
- `middleware/authorize.js` - Checks user role against allowed roles
- `middleware/validateParcel.js` - Parcel request validation
- `middleware/notFound.js` - 404 handler
- `middleware/errorHandler.js` - Centralized error mapping
- `controllers/authController.js` - Register, Login logic
- `controllers/hubController.js` - Hub CRUD with caching
- `controllers/parcelController.js` - Parcel operations
- `routes/authRoutes.js` - /auth/register, /auth/login
- `routes/hubRoutes.js` - /hubs endpoint with auth
- `routes/parcelRoutes.js` - /parcels routes with validation

### Viva Questions:
1. **What does authGuard do when the token is expired?**
   - Catches TokenExpiredError and returns 401 "Token expired, please log in again".

2. **Why is authorize() a separate middleware?**
   - Separation of concerns: authGuard handles authentication, authorize handles authorization. Reusable for any role-based route.

3. **What's the order of middleware in app.js and why?**
   - requestLogger (log first), cors (pre-enable), json parser (before routes), routes, 404, errorHandler (last). Order ensures all requests are logged and parsed before routing.

4. **Why use asyncHandler wrapper?**
   - Catches async errors and passes to Express error handler. Without it, uncaught promises crash the server.

---

## Task 4: MongoDB, Mongoose Schemas, Validation, Error Mapping

### Files:
- `models/Customer.js` - User schema (name, email, password, phone, role)
- `models/Hub.js` - Hub schema (name, city, pincode, isOperational)
- `models/Parcel.js` - Parcel schema with status enum and compound index
- `middleware/errorHandler.js` - Maps errors to HTTP status codes
- `controllers/authController.js` - Password hashing with bcrypt

### Viva Questions:
1. **Why use bcrypt instead of crypto scrypt?**
   - bcrypt is standard for password hashing, includes salt automatically, and is battle-tested. 10 rounds provides good security.

2. **How does Mongoose validation differ from manual validation?**
   - Mongoose handles it at the schema level with clean error codes. The validateParcel middleware handles business logic (weight range, hub operational status).

3. **What error does duplicate email produce and how is it mapped?**
   - MongoDB error code 11000. The error handler maps it to 409 Conflict with "Email already registered".

4. **Why use .lean() on Hub.find()?**
   - Returns plain JS objects instead of Mongoose docs, improving performance when no modifications are needed.

---

## Task 5: node-cache, EventEmitter, Scaling Analysis

### Files:
- `utils/cache.js` - NodeCache instance with 60s TTL
- `controllers/hubController.js` - Checks/updates cache with X-Cache header
- `events/parcelEvents.js` - Shared EventEmitter instance
- `listeners/notificationListener.js` - Background notification handler
- `controllers/parcelController.js` - Emits 'parcel-booked' event

### Viva Questions:
1. **Why does GET /hubs set X-Cache: MISS or HIT?**
   - Allows clients to see if the response came from cache. Useful for debugging and monitoring cache effectiveness.

2. **What happens if we don't invalidate cache in PATCH /hubs/:id?**
   - Clients would see stale hub data until TTL expires (60s). Cache invalidation ensures immediate consistency.

3. **Why is POST /parcels response sent without awaiting notification?**
   - Background notification doesn't block the API response. The '[NOTIFY] start' log appears before '[POST] ... [201]', demonstrating non-blocking async processing.

4. **What happens with node-cache on 3 server instances?**
   - Each instance has its own cache. If an agent updates a hub on instance 1, instances 2 and 3 serve stale data until their 60s TTL expires. Solution: use shared Redis cache.

5. **Why is EventEmitter problematic at scale?**
   - Events are lost if the process crashes or restarts. No persistence or retry mechanism. Solution: use RabbitMQ or BullMQ with Redis.

6. **What does "stateless service design" mean?**
   - No request-specific data stored in the process memory. All state (cache, events) is externalized. JWT auth is already stateless - no session storage needed.