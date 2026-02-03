# Server Setup Instructions

## Step 1: Install Node.js
1. Download Node.js from: https://nodejs.org/
2. Install the LTS (Long Term Support) version
3. Restart your terminal/command prompt after installation

## Step 2: Install Dependencies
Open a terminal in this folder and run:
```bash
npm install
```

## Step 3: Create .env File
Create a file named `.env` in this folder with:
```env
PORT=3000
OPENAI_API_KEY=your_openai_api_key_here
EMAIL_SERVICE=gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
```

**Note:** For Gmail, you need to:
- Enable 2-Step Verification
- Create an App Password: https://support.google.com/accounts/answer/185833

## Step 4: Start the Server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

The server will run on: http://localhost:3000

## Step 5: Open the Frontend
Open `index.html` in your browser, or navigate to:
http://localhost:3000

## Troubleshooting

### "npm is not recognized"
- Node.js is not installed. Install it from nodejs.org

### "Cannot find module"
- Run `npm install` to install dependencies

### "Port 3000 already in use"
- Change PORT in .env to a different number (e.g., 3001)
- Update the fetch URL in index.html to match

### Server starts but email doesn't work
- Check your .env file has correct EMAIL_USER and EMAIL_PASS
- For Gmail, use App Password, not your regular password
