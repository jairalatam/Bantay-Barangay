require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

// Database Connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

// Test DB Connection
pool.connect()
  .then(() => console.log('✅ Connected to database successfully!'))
  .catch(err => console.error('❌ Database connection error:', err.message));

// Middleware
app.use(cors());
app.use(express.json());

// ==========================================
// REPORTS API
// ==========================================

// GET ALL REPORTS
app.get('/api/reports', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        r.report_id,
        r.reporter_id,
        r.staff_id,
        r.time_reported,
        r.date_reported,
        r.incident_time,
        r.incident_date,
        r.incident_address,
        r.incident_cat,
        r.description,
        r.report_status,
        r.remarks,
        rp.first_name,
        rp.last_name,
        rp.contact_number,
        rp.reporter_address
      FROM reports r
      LEFT JOIN reporters rp ON r.reporter_id = rp.reporter_id
      ORDER BY r.report_id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// CREATE NEW REPORT
app.post('/api/reports', async (req, res) => {
  try {
    const {
      first_name, last_name, contact_number, reporter_address,
      incident_cat, incident_date, incident_time, incident_address, description
    } = req.body;

    // Check or Insert Reporter
    let reporterResult = await pool.query(
      'SELECT reporter_id FROM reporters WHERE first_name = $1 AND last_name = $2',
      [first_name, last_name]
    );

    let reporter_id;
    if (reporterResult.rows.length > 0) {
      reporter_id = reporterResult.rows[0].reporter_id;
    } else {
      const newReporter = await pool.query(
        `INSERT INTO reporters (first_name, last_name, contact_number, reporter_address)
         VALUES ($1, $2, $3, $4) RETURNING reporter_id`,
        [first_name, last_name, contact_number, reporter_address]
      );
      reporter_id = newReporter.rows[0].reporter_id;
    }

    // Insert Report
    const reportResult = await pool.query(
      `INSERT INTO reports 
        (reporter_id, incident_cat, incident_date, incident_time, incident_address, description, date_reported, time_reported, report_status, remarks)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE, CURRENT_TIME, 'Pending', '-')
       RETURNING *`,
      [reporter_id, incident_cat, incident_date, incident_time, incident_address, description]
    );

    res.status(201).json(reportResult.rows[0]);
  } catch (err) {
    console.error('Error creating report:', err);
    res.status(500).json({ error: 'Failed to create report: ' + err.message });
  }
});

// UPDATE REPORT STATUS
app.put('/api/reports/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;
    
    const result = await pool.query(
      'UPDATE reports SET report_status = $1, remarks = $2 WHERE report_id = $3 RETURNING *',
      [status, remarks, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating status:', err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// DELETE REPORT
app.delete('/api/reports/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM reports WHERE report_id = $1', [id]);
    res.json({ message: 'Report deleted successfully' });
  } catch (err) {
    console.error('Error deleting report:', err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 API: http://localhost:${PORT}/api/reports`);
});
