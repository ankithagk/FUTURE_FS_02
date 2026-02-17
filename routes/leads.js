const express = require('express');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const { getDatabase, saveDatabase } = require('../db/sqlite');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Helper function to get lead with relationships
function getLeadWithRelations(db, leadId) {
  const leadResult = db.exec(`SELECT * FROM leads WHERE id = ?`, [leadId]);
  if (!leadResult.length || !leadResult[0].values[0]) return null;

  const leadData = leadResult[0].values[0];
  const lead = {
    id: leadData[0],
    name: leadData[1],
    email: leadData[2],
    phone: leadData[3],
    source: leadData[4],
    status: leadData[5],
    company: leadData[6],
    budget: leadData[7],
    message: leadData[8],
    assignedTo: leadData[9],
    createdAt: leadData[10],
    notes: [],
    followUps: []
  };

  // Get notes
  const notesResult = db.exec(`SELECT * FROM notes WHERE leadId = ?`, [leadId]);
  if (notesResult.length > 0) {
    lead.notes = notesResult[0].values.map(n => ({
      id: n[0],
      leadId: n[1],
      author: n[2],
      content: n[3],
      createdAt: n[4]
    }));
  }

  // Get followups
  const followupsResult = db.exec(`SELECT * FROM followups WHERE leadId = ?`, [leadId]);
  if (followupsResult.length > 0) {
    lead.followUps = followupsResult[0].values.map(f => ({
      id: f[0],
      leadId: f[1],
      date: f[2],
      description: f[3],
      completed: f[4],
      createdAt: f[5]
    }));
  }

  return lead;
}

// Create a new lead
router.post('/', [
  body('name', 'Name is required').notEmpty(),
  body('email', 'Valid email is required').isEmail(),
  body('phone', 'Phone is required').notEmpty(),
  body('source', 'Source is required').isIn(['website', 'phone', 'referral', 'email', 'social-media', 'other'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, email, phone, source, company, budget, message } = req.body;
    const db = getDatabase();
    const leadId = uuidv4();

    db.run(
      `INSERT INTO leads (id, name, email, phone, source, status, company, budget, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [leadId, name, email, phone, source, 'new', company || null, budget || null, message || null]
    );
    saveDatabase();

    const lead = getLeadWithRelations(db, leadId);

    res.status(201).json({
      success: true,
      message: 'Lead created successfully',
      lead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all leads
router.get('/', protect, async (req, res) => {
  try {
    const { status, source, search } = req.query;
    const db = getDatabase();
    
    let query = `SELECT * FROM leads WHERE 1=1`;
    let params = [];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }
    if (source) {
      query += ` AND source = ?`;
      params.push(source);
    }
    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company LIKE ?)`;
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    query += ` ORDER BY createdAt DESC`;

    const result = db.exec(query, params);
    let leads = [];

    if (result.length > 0) {
      leads = result[0].values.map(row => ({
        id: row[0],
        name: row[1],
        email: row[2],
        phone: row[3],
        source: row[4],
        status: row[5],
        company: row[6],
        budget: row[7],
        message: row[8],
        assignedTo: row[9],
        createdAt: row[10],
        notes: [],
        followUps: []
      }));

      // Add notes and followups for each lead
      for (let lead of leads) {
        const notesResult = db.exec(`SELECT * FROM notes WHERE leadId = ?`, [lead.id]);
        if (notesResult.length > 0) {
          lead.notes = notesResult[0].values.map(n => ({
            id: n[0],
            content: n[3],
            createdAt: n[4]
          }));
        }

        const followupsResult = db.exec(`SELECT * FROM followups WHERE leadId = ?`, [lead.id]);
        if (followupsResult.length > 0) {
          lead.followUps = followupsResult[0].values.map(f => ({
            id: f[0],
            date: f[2],
            description: f[3],
            completed: f[4]
          }));
        }
      }
    }

    res.json({
      success: true,
      count: leads.length,
      leads
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get single lead
router.get('/:id', protect, async (req, res) => {
  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    res.json({
      success: true,
      lead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update lead
router.put('/:id', protect, [
  body('status').optional().isIn(['new', 'contacted', 'in-progress', 'converted', 'lost'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const { name, email, phone, source, status, company, budget, message, assignedTo } = req.body;

    let updateQuery = `UPDATE leads SET `;
    const updateFields = [];
    const updateParams = [];

    if (name) updateFields.push(`name = ?`), updateParams.push(name);
    if (email) updateFields.push(`email = ?`), updateParams.push(email);
    if (phone) updateFields.push(`phone = ?`), updateParams.push(phone);
    if (source) updateFields.push(`source = ?`), updateParams.push(source);
    if (status) updateFields.push(`status = ?`), updateParams.push(status);
    if (company) updateFields.push(`company = ?`), updateParams.push(company);
    if (budget) updateFields.push(`budget = ?`), updateParams.push(budget);
    if (message) updateFields.push(`message = ?`), updateParams.push(message);
    if (assignedTo) updateFields.push(`assignedTo = ?`), updateParams.push(assignedTo);

    if (updateFields.length > 0) {
      updateQuery += updateFields.join(', ');
      updateQuery += `, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`;
      updateParams.push(req.params.id);

      db.run(updateQuery, updateParams);
      saveDatabase();
    }

    const updatedLead = getLeadWithRelations(db, req.params.id);

    res.json({
      success: true,
      message: 'Lead updated successfully',
      lead: updatedLead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete lead
router.delete('/:id', protect, async (req, res) => {
  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    db.run(`DELETE FROM notes WHERE leadId = ?`, [req.params.id]);
    db.run(`DELETE FROM followups WHERE leadId = ?`, [req.params.id]);
    db.run(`DELETE FROM leads WHERE id = ?`, [req.params.id]);
    saveDatabase();

    res.json({
      success: true,
      message: 'Lead deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add note to lead
router.post('/:id/notes', protect, [
  body('content', 'Note content is required').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const noteId = uuidv4();
    db.run(
      `INSERT INTO notes (id, leadId, author, content) VALUES (?, ?, ?, ?)`,
      [noteId, req.params.id, req.userId, req.body.content]
    );
    saveDatabase();

    const updatedLead = getLeadWithRelations(db, req.params.id);

    res.json({
      success: true,
      message: 'Note added successfully',
      lead: updatedLead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add follow-up to lead
router.post('/:id/followups', protect, [
  body('date', 'Follow-up date is required').notEmpty(),
  body('description', 'Follow-up description is required').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const followupId = uuidv4();
    db.run(
      `INSERT INTO followups (id, leadId, date, description) VALUES (?, ?, ?, ?)`,
      [followupId, req.params.id, req.body.date, req.body.description]
    );
    saveDatabase();

    const updatedLead = getLeadWithRelations(db, req.params.id);

    res.json({
      success: true,
      message: 'Follow-up added successfully',
      lead: updatedLead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update follow-up status
router.put('/:id/followups/:followUpId', protect, [
  body('completed').optional().isBoolean()
], async (req, res) => {
  try {
    const db = getDatabase();
    const lead = getLeadWithRelations(db, req.params.id);
    
    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    const followUp = lead.followUps.find(f => f.id === req.params.followUpId);
    if (!followUp) {
      return res.status(404).json({ success: false, message: 'Follow-up not found' });
    }

    if (req.body.completed !== undefined) {
      db.run(`UPDATE followups SET completed = ? WHERE id = ?`, [req.body.completed ? 1 : 0, req.params.followUpId]);
      saveDatabase();
    }

    const updatedLead = getLeadWithRelations(db, req.params.id);

    res.json({
      success: true,
      message: 'Follow-up updated successfully',
      lead: updatedLead
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
