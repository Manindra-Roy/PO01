// api/contact.js

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config(); // Load ENV for local testing

// Initialize Express (DO NOT USE app.listen() or express.static() here)
const app = express();

// Middleware Setup for the function
app.use(cors());
app.use(bodyParser.json());

// 1. CONFIGURE NODEMAILER
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Vercel environment variable
    pass: process.env.EMAIL_PASS, // Vercel environment variable
  },
});

// 2. API Endpoint Logic
// Vercel routes requests to /api/contact to app.post("/") in this file
app.post("/api/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: "All form fields are required." });
  }

  const mailOptions = {
    to: process.env.EMAIL_USER,
    from: process.env.EMAIL_USER,
    subject: `[PORTFOLIO CONTACT] ${subject}`,
    html: `
            <h3>New Contact from Portfolio</h3>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Subject:</strong> ${subject}</p>
            <hr>
            <p><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, "<br>")}</p>
        `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Message sent successfully!" });
  } catch (error) {
    // console.error("❌ ERROR SENDING EMAIL:", error); // Use console.error for Vercel logs
    res.status(500).json({ message: "Failed to send message. Server error." });
  }
});

// 3. CRITICAL VERCEL EXPORT
module.exports = app;