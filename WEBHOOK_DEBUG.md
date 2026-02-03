# Webhook Debugging Guide

## Improvements Made

1. **Enhanced Error Logging**: The webhook now logs detailed error information
2. **Increased Timeout**: Changed from 5 seconds to 10 seconds
3. **Better Response Handling**: Accepts various HTTP status codes (200-499)
4. **Detailed Console Logs**: Shows request/response details for debugging
5. **Test Endpoint**: Added `/api/test-webhook` to test webhook independently

## How to Debug Webhook Issues

### Method 1: Check Server Logs
When you submit a form, check the server console for:
- `📡 Attempting to send webhook notification...`
- `✅ Webhook notification sent successfully` (if successful)
- `❌ Webhook Error` (if failed)

### Method 2: Test Webhook Endpoint
1. Start your server: `npm start`
2. Send a POST request to: `http://localhost:3000/api/test-webhook`
   - Using curl:
     ```bash
     curl -X POST http://localhost:3000/api/test-webhook
     ```
   - Using Postman or similar tool
   - Or open browser console and run:
     ```javascript
     fetch('http://localhost:3000/api/test-webhook', {method: 'POST'})
       .then(r => r.json())
       .then(console.log)
     ```

### Method 3: Test Webhook Directly
Run the test script:
```bash
node test-webhook.js
```

### Method 4: Check n8n Webhook
1. Verify the webhook URL is correct in n8n
2. Check if the webhook is active in n8n
3. Test the webhook directly in n8n interface
4. Check n8n execution logs

## Common Issues

### Issue: "No Response Received"
**Possible Causes:**
- Network connectivity issues
- Firewall blocking the request
- n8n webhook is not active
- Webhook URL is incorrect

**Solutions:**
- Verify webhook URL is correct
- Check n8n webhook is active
- Test webhook URL directly in browser/Postman
- Check firewall/network settings

### Issue: "Timeout"
**Possible Causes:**
- n8n server is slow to respond
- Network latency
- n8n workflow is taking too long

**Solutions:**
- Increase timeout in server.js (currently 10 seconds)
- Check n8n workflow performance
- Verify n8n server is running

### Issue: "401/403 Unauthorized"
**Possible Causes:**
- Webhook requires authentication
- API key or token missing

**Solutions:**
- Check if n8n webhook requires authentication
- Add authentication headers if needed

### Issue: "404 Not Found"
**Possible Causes:**
- Webhook URL is incorrect
- Webhook was deleted in n8n
- Path changed

**Solutions:**
- Verify webhook URL in n8n
- Recreate webhook if needed
- Update URL in server.js

## Webhook URL
Current webhook URL: `https://bhaskarreddy.app.n8n.cloud/webhook-test/08f13520-efbd-4787-8788-5236335ed8e2`

## Testing Checklist
- [ ] Server is running
- [ ] Webhook URL is correct
- [ ] n8n webhook is active
- [ ] Network connectivity is working
- [ ] Check server console logs
- [ ] Test with `/api/test-webhook` endpoint
- [ ] Test with `test-webhook.js` script
- [ ] Verify n8n receives the data
