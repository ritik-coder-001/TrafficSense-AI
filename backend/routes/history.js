const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const SearchHistory = require('../models/SearchHistory');

// @route   POST api/history
// @desc    Save a route search to history
router.post('/', auth, async (req, res) => {
  try {
    const { origin, destination, type } = req.body;
    
    const newSearch = new SearchHistory({
      user: req.user.id,
      type: type || (destination ? 'route' : 'location'),
      origin,
      destination: destination || undefined
    });
    
    const savedSearch = await newSearch.save();
    res.json(savedSearch);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/history
// @desc    Get user's search history
router.get('/', auth, async (req, res) => {
  try {
    const history = await SearchHistory.find({ user: req.user.id }).sort({ timestamp: -1 });
    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/history
// @desc    Clear user's search history
router.delete('/', auth, async (req, res) => {
  try {
    await SearchHistory.deleteMany({ user: req.user.id });
    res.json({ msg: 'History cleared successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/history/:id
// @desc    Delete a specific history item
router.delete('/:id', auth, async (req, res) => {
  try {
    const item = await SearchHistory.findById(req.params.id);
    if (!item) return res.status(404).json({ msg: 'History item not found' });
    if (item.user.toString() !== req.user.id) return res.status(401).json({ msg: 'Not authorized' });
    
    await item.deleteOne();
    res.json({ msg: 'Item removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
