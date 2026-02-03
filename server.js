const express = require('express');
const cors = require('cors');
const axios = require('axios');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Email transporter configuration
const createTransporter = () => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error('Email configuration missing. Please set EMAIL_USER and EMAIL_PASS in .env file');
    }
    return nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
};

// Generate itinerary using AI (OpenAI API)
async function generateItinerary(formData) {
    const prompt = `Create a detailed ${formData.numberOfDays}-day travel itinerary from ${formData.startingLocation} to ${formData.destination}.

Requirements:
- Number of travelers: ${formData.numberOfTravelers}
- Budget: ${formData.budget}
- Mode of travel: ${formData.modeOfTravel}
- Language preference: ${formData.languagePreferred}
${formData.additionalPreferences ? `- Additional preferences: ${formData.additionalPreferences}` : ''}

Please provide:
1. Day-by-day schedule with activities
2. Recommended accommodations
3. Restaurant suggestions
4. Transportation details
5. Budget breakdown
6. Tips and recommendations

Format the response in a clear, structured way that's easy to read.`;

    try {
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-3.5-turbo',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional travel planner. Create detailed, practical, and engaging travel itineraries.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                max_tokens: 2000,
                temperature: 0.7
            },
            {
                headers: {
                    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API Error:', error.response?.data || error.message);
        throw new Error('Failed to generate itinerary with AI');
    }
}

// Send email with itinerary
async function sendItineraryEmail(email, formData, itinerary) {
    const transporter = createTransporter();

    const emailSubject = `Your Travel Itinerary: ${formData.startingLocation} to ${formData.destination}`;
    
    const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
                .info-box { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #667eea; }
                .itinerary { background: white; padding: 20px; margin: 15px 0; border-radius: 8px; white-space: pre-wrap; }
                .footer { text-align: center; margin-top: 20px; color: #666; font-size: 0.9em; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🌍 Your Travel Itinerary</h1>
                </div>
                <div class="content">
                    <div class="info-box">
                        <h3>Trip Details</h3>
                        <p><strong>From:</strong> ${formData.startingLocation}</p>
                        <p><strong>To:</strong> ${formData.destination}</p>
                        <p><strong>Duration:</strong> ${formData.numberOfDays} days</p>
                        <p><strong>Travelers:</strong> ${formData.numberOfTravelers}</p>
                        <p><strong>Budget:</strong> ${formData.budget}</p>
                        <p><strong>Mode of Travel:</strong> ${formData.modeOfTravel}</p>
                    </div>
                    <div class="itinerary">
                        <h3>Your Personalized Itinerary</h3>
                        ${itinerary.replace(/\n/g, '<br>')}
                    </div>
                    <div class="footer">
                        <p>Happy travels! 🎉</p>
                        <p>Generated by Travel Itinerary Generator</p>
                    </div>
                </div>
            </div>
        </body>
        </html>
    `;

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: emailSubject,
        html: emailHtml,
        text: `Your Travel Itinerary\n\n${itinerary}`
    };

    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Email Error:', error);
        throw new Error('Failed to send email');
    }
}

// Send webhook notification (non-blocking)
async function sendWebhookNotification(formData, itinerary) {
    const webhookUrl = 'https://bhaskarreddy.app.n8n.cloud/webhook-test/08f13520-efbd-4787-8788-5236335ed8e2';
    
    const webhookData = {
        timestamp: new Date().toISOString(),
        event: 'itinerary_generated',
        tripDetails: {
            startingLocation: formData.startingLocation,
            destination: formData.destination,
            numberOfDays: formData.numberOfDays,
            numberOfTravelers: formData.numberOfTravelers,
            budget: formData.budget,
            modeOfTravel: formData.modeOfTravel,
            languagePreferred: formData.languagePreferred,
            email: formData.email,
            additionalPreferences: formData.additionalPreferences || null
        },
        itinerary: itinerary.substring(0, 500) + (itinerary.length > 500 ? '...' : '') // Truncate for webhook
    };

    console.log('📡 Attempting to send webhook notification...');
    console.log('Webhook URL:', webhookUrl);
    console.log('Webhook Data:', JSON.stringify(webhookData, null, 2));

    try {
        const response = await axios.post(webhookUrl, webhookData, {
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'Travel-Itinerary-Generator/1.0'
            },
            timeout: 10000, // Increased to 10 seconds
            validateStatus: function (status) {
                // Accept any status code as success (n8n might return various codes)
                return status >= 200 && status < 500;
            }
        });
        
        console.log('✅ Webhook notification sent successfully');
        console.log('Response Status:', response.status);
        console.log('Response Data:', JSON.stringify(response.data, null, 2));
        return { success: true, status: response.status, data: response.data };
    } catch (error) {
        // Enhanced error logging
        if (error.response) {
            // Server responded with error status
            console.error('❌ Webhook Error - Server Response:', error.response.status);
            console.error('Response Data:', error.response.data);
            console.error('Response Headers:', error.response.headers);
        } else if (error.request) {
            // Request made but no response received
            console.error('❌ Webhook Error - No Response:', error.message);
            console.error('Request Details:', {
                url: webhookUrl,
                method: 'POST',
                timeout: error.code === 'ECONNABORTED' ? 'Timeout' : 'Network Error'
            });
        } else {
            // Error setting up request
            console.error('❌ Webhook Error - Request Setup:', error.message);
        }
        console.error('Full Error:', error);
        return { success: false, error: error.message || 'Unknown error' };
    }
}

// API endpoint to generate itinerary
app.post('/api/generate-itinerary', async (req, res) => {
    try {
        const formData = req.body;

        // Validate required fields
        const requiredFields = [
            'startingLocation', 'destination', 'numberOfDays', 
            'numberOfTravelers', 'budget', 'modeOfTravel', 
            'languagePreferred', 'email'
        ];

        for (const field of requiredFields) {
            if (!formData[field]) {
                return res.status(400).json({ 
                    error: `Missing required field: ${field}` 
                });
            }
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            return res.status(400).json({ 
                error: 'Invalid email address' 
            });
        }

        // Generate itinerary using AI
        console.log('Generating itinerary...');
        const itinerary = await generateItinerary(formData);

        // Send email with itinerary
        let emailSent = false;
        let emailError = null;
        try {
            console.log('Sending email...');
            await sendItineraryEmail(formData.email, formData, itinerary);
            emailSent = true;
        } catch (error) {
            console.error('Email sending failed:', error);
            emailError = error.message;
            emailSent = false;
        }

        // Send webhook notification (non-blocking - won't affect response if it fails)
        console.log('Sending webhook notification...');
        sendWebhookNotification(formData, itinerary)
            .then(result => {
                if (result && result.success) {
                    console.log('✅ Webhook sent successfully:', result);
                } else {
                    console.warn('⚠️ Webhook failed but continuing:', result);
                }
            })
            .catch(err => {
                console.error('❌ Webhook notification error (non-critical):', err.message);
            });

        if (emailSent) {
            res.json({ 
                success: true,
                emailSent: true,
                message: 'Itinerary generated and sent to your email successfully!' 
            });
        } else {
            res.json({ 
                success: false,
                emailSent: false,
                message: 'Itinerary generated but email could not be sent.',
                error: emailError || 'Email sending failed'
            });
        }

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ 
            error: error.message || 'An error occurred while generating the itinerary' 
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Test webhook endpoint
app.post('/api/test-webhook', async (req, res) => {
    try {
        const testData = {
            startingLocation: 'Test Location',
            destination: 'Test Destination',
            numberOfDays: 3,
            numberOfTravelers: 2,
            budget: '$1000',
            modeOfTravel: 'flight',
            languagePreferred: 'English',
            email: 'test@example.com',
            additionalPreferences: 'Test preferences'
        };
        
        const testItinerary = 'This is a test itinerary for webhook testing.';
        
        console.log('🧪 Testing webhook...');
        const result = await sendWebhookNotification(testData, testItinerary);
        
        res.json({
            success: result.success || false,
            message: result.success ? 'Webhook test successful' : 'Webhook test failed',
            result: result
        });
    } catch (error) {
        console.error('Test webhook error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📧 Make sure EMAIL_USER and EMAIL_PASS are set in .env`);
    console.log(`🤖 Make sure OPENAI_API_KEY is set in .env`);
});
