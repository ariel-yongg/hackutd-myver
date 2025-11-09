# Firewall Issues - Solutions

If you're experiencing firewall issues connecting to the backend, here are several solutions:

## Solution 1: Add Firewall Rule (Recommended)

### Windows PowerShell (Run as Administrator)
```powershell
cd backend
.\add_firewall_rule.ps1
```

Or double-click `add_firewall_rule.bat` (right-click → Run as Administrator)

This will automatically add a Windows Firewall rule to allow Python/Flask on port 5000.

## Solution 2: Use Different Port

If port 5000 is blocked, you can use a different port:

1. Set environment variable:
   ```powershell
   $env:PORT=3001
   ```

2. Or update `.env` file:
   ```
   PORT=3001
   ```

3. Update frontend `.env` (in root directory):
   ```
   VITE_BACKEND_URL=http://localhost:3001
   ```

## Solution 3: Manual Firewall Rule

1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" and enter port `5000` → Next
6. Select "Allow the connection" → Next
7. Check all profiles → Next
8. Name it "Flask Backend" → Finish

## Solution 4: Temporarily Disable Firewall (Not Recommended)

Only for testing! Re-enable after:

1. Open Windows Security
2. Firewall & network protection
3. Turn off for your network (temporarily)

## Solution 5: Use 127.0.0.1 Instead of localhost

The backend now defaults to `127.0.0.1` which sometimes has fewer firewall restrictions than `0.0.0.0`.

## Solution 6: Use a Different Backend Approach

If firewall issues persist, consider:

1. **Use Vite Proxy**: Configure Vite to proxy API requests
2. **Use ngrok**: Create a tunnel to expose localhost
3. **Deploy Backend**: Use a cloud service (Heroku, Railway, etc.)

### Vite Proxy Example

Add to `vite.config.ts`:
```typescript
export default defineConfig({
  // ... existing config
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
```

Then update frontend to use relative URLs:
```typescript
const backendUrl = '/api'  // Instead of 'http://localhost:5000/api'
```

## Troubleshooting

Check if backend is accessible:
```powershell
# Test health endpoint
Invoke-WebRequest -Uri http://127.0.0.1:5000/health
```

Check if port is in use:
```powershell
netstat -ano | findstr :5000
```

Check firewall rules:
```powershell
Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*Flask*"}
```

