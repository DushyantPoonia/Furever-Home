import express from 'express';
import adoptionRoutes from './adoptionRoutes.js';

const router = express.Router();

// Mount adoption routes
router.use('/adoptions', adoptionRoutes);


// Example GET route
router.get('/hello', (req, res) => {
  res.json({ message: 'Hello from API routes' });
});

// Example POST route
router.post('/data', (req, res) => {
  const { data } = req.body;
  
  if (!data) {
    return res.status(400).json({ error: 'Data is required' });
  }
  
  res.json({ message: 'Data received', data });
});

export default router;
