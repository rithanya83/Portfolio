const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

// ----- Paths -----
const publicPath = path.join(__dirname, 'public');
const messagesFile = path.join(__dirname, 'messages.json');

// ----- Middleware -----
app.use(express.static(publicPath));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ----- Routes -----
// Serve the portfolio
app.get('/', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

// Handle contact form submission
app.post('/contact', (req, res) => {
    const { name, email, subject, message } = req.body;

    // Basic validation
    if (!name || !email || !message) {
        return res.status(400).json({
            success: false,
            error: 'Please fill in all required fields.'
        });
    }

    // Build a message record
    const record = {
        id: Date.now(),
        name: name.trim(),
        email: email.trim(),
        subject: subject ? subject.trim() : '',
        message: message.trim(),
        timestamp: new Date().toISOString()
    };

    // Load existing messages (or start fresh)
    let messages = [];
    if (fs.existsSync(messagesFile)) {
        try {
            messages = JSON.parse(fs.readFileSync(messagesFile, 'utf8'));
        } catch (_) {
            messages = [];
        }
    }

    messages.push(record);
    fs.writeFileSync(messagesFile, JSON.stringify(messages, null, 2), 'utf8');

    console.log(`📬 New message from ${record.name} <${record.email}>`);

    return res.status(200).json({
        success: true,
        message: "Thanks for reaching out! I'll get back to you soon."
    });
});

// ----- Start -----
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});