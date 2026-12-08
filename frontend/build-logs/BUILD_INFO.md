# SwiftParcel Frontend Build Information

## Build Date: 2026-12-08

### Bundle Sizes (After Lazy Loading Implementation)

| File | Size (raw) | Size (gzip) |
|------|------------|-------------|
| index.html | 0.69 kB | 0.40 kB |
| index-CuxWnrft.css | 2.21 kB | 0.79 kB |
| index-Gph9NDZp.js (Main bundle) | 255.55 kB | 82.39 kB |
| AgentPanel-1dIKHFPv.js (Lazy chunk) | 3.18 kB | 1.04 kB |

### Key Build Features

1. **Code Splitting**: AgentPanel component is lazy-loaded via `React.lazy()`
2. **Suspense Boundary**: LoadingBanner shown while AgentPanel chunk loads
3. **Cache Headers**: Not applicable in dev, would be `Cache-Control: max-age=31536000` in production

### Build Command
```bash
cd frontend
npm run build
```

### Production Preview
```bash
cd frontend
npm run preview
# Serves at http://localhost:5173
```

### Build Artifacts
All files are in `dist/assets/` directory:
- `index.html` - HTML entry point
- `index-*.js` - Main application bundle (React, Axios, routes, etc.)
- `index-*.css` - CSS styles
- `AgentPanel-*.js` - Lazy-loaded agent panel chunk

### Lazy Loading Verification
Navigate to `/agent` route (as agent user) to trigger AgentPanel chunk load.
Check Network tab in DevTools to see separate chunk request.