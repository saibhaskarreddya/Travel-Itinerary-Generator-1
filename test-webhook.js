// Simple script to test the webhook independently
const axios = require('axios');

const webhookUrl = 'https://bhaskarreddy.app.n8n.cloud/webhook-test/08f13520-efbd-4787-8788-5236335ed8e2';

const testData = {
    timestamp: new Date().toISOString(),
    event: 'test_webhook',
    tripDetails: {
        startingLocation: 'Test Location',
        destination: 'Test Destination',
        numberOfDays: 3,
        numberOfTravelers: 2,
        budget: '$1000',
        modeOfTravel: 'flight',
        languagePreferred: 'English',
        email: 'test@example.com',
        additionalPreferences: 'Test webhook connection'
    },
    itinerary: 'This is a test message to verify webhook connectivity.'
};

console.log('🧪 Testing webhook connection...');
console.log('URL:', webhookUrl);
console.log('Data:', JSON.stringify(testData, null, 2));
console.log('');

axios.post(webhookUrl, testData, {
    headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Travel-Itinerary-Generator-Test/1.0'
    },
    timeout: 10000
})
.then(response => {
    console.log('✅ SUCCESS!');
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(response.data, null, 2));
    process.exit(0);
})
.catch(error => {
    console.error('❌ FAILED!');
    if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Response:', error.response.data);
    } else if (error.request) {
        console.error('No response received');
        console.error('Error:', error.message);
    } else {
        console.error('Error:', error.message);
    }
    process.exit(1);
});
