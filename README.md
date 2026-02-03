# 🌍 Travel Itinerary Generator

An AI-powered web application that generates personalized travel itineraries based on user inputs and delivers them via email.

## Features

- ✨ Beautiful, modern frontend form
- 🤖 AI-powered itinerary generation using OpenAI
- 📧 Automatic email delivery of itineraries
- 📱 Responsive design for all devices
- ✅ Form validation and error handling

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Email account (Gmail recommended for easy setup)

## Installation

1. **Clone or download this repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env`
   - Fill in your configuration:
     ```env
     PORT=3000
     OPENAI_API_KEY=your_openai_api_key_here
     EMAIL_SERVICE=gmail
     EMAIL_USER=your_email@gmail.com
     EMAIL_PASS=your_app_password_here
     ```

4. **Gmail Setup (if using Gmail)**
   - Enable 2-Step Verification on your Google Account
   - Generate an App Password: [Google App Passwords](https://support.google.com/accounts/answer/185833)
   - Use the generated app password as `EMAIL_PASS` in your `.env` file

## Running the Application

1. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

2. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Fill out the travel form
   - Submit to generate your itinerary

## Form Fields

### Required Fields:
- **Starting Location**: Your departure city/location
- **Destination**: Your travel destination
- **Number of Days**: Duration of your trip
- **Budget**: Total budget for the trip
- **Mode of Travel**: Bus, Train, Flight, or Car
- **Number of Travelers**: How many people are traveling
- **Language Preferred**: Preferred language for the itinerary
- **Email Address**: Where to send the itinerary

### Optional Fields:
- **Additional Preferences**: Any special requests or preferences

## How It Works

1. User fills out the form with travel details
2. Frontend sends data to the backend API
3. Backend uses OpenAI API to generate a personalized itinerary
4. Itinerary is formatted and sent to the user's email
5. User receives a beautifully formatted email with their travel plan

## API Endpoints

- `POST /api/generate-itinerary` - Generate and send itinerary
- `GET /api/health` - Health check endpoint

## Project Structure

```
.
├── index.html          # Frontend form
├── style.css           # Styling
├── script.js           # Frontend JavaScript
├── server.js           # Backend server
├── package.json        # Dependencies
├── .env.example        # Environment variables template
└── README.md           # This file
```

## Troubleshooting

### Email not sending?
- Verify your email credentials in `.env`
- For Gmail, make sure you're using an App Password, not your regular password
- Check that `EMAIL_SERVICE` matches your email provider

### OpenAI API errors?
- Verify your API key is correct
- Check your OpenAI account has sufficient credits
- Ensure the API key has proper permissions

### Server won't start?
- Make sure all dependencies are installed: `npm install`
- Check that PORT 3000 is not already in use
- Verify all required environment variables are set

## License

MIT

## Contributing

Feel free to submit issues and enhancement requests!
