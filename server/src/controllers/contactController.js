import Contact from '../models/Contact.js';
import { sendContactNotification } from '../services/emailService.js';
import asyncHandler from '../utils/asyncHandler.js';

export const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  const contact = await Contact.create({
    name,
    email,
    phone,
    subject,
    message,
    status: 'new',
  });

  await sendContactNotification({ name, email, subject });

  res.status(201).json({
    success: true,
    message: 'Message received! Our team will reach out within 24 hours.',
    contact,
  });
});
