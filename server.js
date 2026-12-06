
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// MongoDB Schema
const recordSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  dob: { type: String, default: '' },
  category: { type: String, default: 'Other' },
  address: { type: String, default: '' },
  notes: { type: String, default: '' },
  createdAt: { type: Number, default: Date.now },
  updatedAt: { type: Number, default: Date.now }
});

const Record = mongoose.model('Record', recordSchema);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'PIS Backend is running'
  });
});

// Get All Records
app.get('/api/records', async (req, res) => {
  try {
    const records = await Record.find().sort({ updatedAt: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch records' });
  }
});

// Add New Record
app.post('/api/records', async (req, res) => {
  try {
    const record = await Record.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update Record
app.put('/api/records/:id', async (req, res) => {
  try {
    const record = await Record.findOneAndUpdate(
      { id: req.params.id },
      { ...req.body, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete Record
app.delete('/api/records/:id', async (req, res) => {
  try {
    const record = await Record.findOneAndDelete({
      id: req.params.id
    });

    if (!record) {
      return res.status(404).json({ message: 'Record not found' });
    }

    res.json({ success: true, message: 'Record deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete record' });
  }
});

// Serve Frontend
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Connect MongoDB and Start Server
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing in environment variables');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log('MongoDB Connected Successfully');

    app.listen(PORT, () => {
      console.log(`PIS Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server Error:', error.message);
    process.exit(1);
  }
}

startServer();
