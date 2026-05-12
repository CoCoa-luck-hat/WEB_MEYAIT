const express = require('express');
const router = express.Router();
const knex = require('../db/knex');
const auth = require('../middleware/auth');
const { z } = require('zod');

// Asset validation schema
const assetSchema = z.object({
  name: z.string().min(1, "Name is required"),
  vendor: z.string().optional().nullable(),
  type: z.enum(['Domain', 'Hosting', 'SSL', 'Service Contract']),
  start_date: z.string().min(1, "Start date is required"),
  expiry_date: z.string().min(1, "Expiry date is required"),
  owner_email: z.string().email("Must be a valid email"),
  line_user_id: z.string().optional().nullable(),
  status: z.enum(['Active', 'Expiring Soon', 'Expired', 'Renewed']).optional().default('Active'),
  notes: z.string().optional().nullable()
});

router.use(auth);

// Get active assets
router.get('/', async (req, res) => {
  try {
    const assets = await knex('assets').whereNull('deleted_at');
    res.json(assets);
  } catch (error) {
    console.error('Get assets error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create asset
router.post('/', async (req, res) => {
  try {
    const validatedData = assetSchema.parse(req.body);
    const [id] = await knex('assets').insert(validatedData);
    const asset = await knex('assets').where({ id }).first();
    res.json(asset);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    console.error('Create asset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Renew asset
router.post('/:id/renew', async (req, res) => {
  try {
    const { id } = req.params;
    const asset = await knex('assets').where({ id }).first();
    
    if (!asset) return res.status(404).json({ error: 'Not found' });

    const currentExpiry = new Date(asset.expiry_date);
    currentExpiry.setFullYear(currentExpiry.getFullYear() + 1); // Add 1 Year

    await knex('assets').where({ id }).update({
      expiry_date: currentExpiry,
      status: 'Active',
      last_notified_at: null
    });

    res.json({ message: 'Renewed successfully', new_expiry: currentExpiry });
  } catch (error) {
    console.error('Renew asset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Soft Delete
router.delete('/:id', async (req, res) => {
  try {
    await knex('assets').where({ id: req.params.id }).update({ deleted_at: new Date() });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    console.error('Delete asset error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;