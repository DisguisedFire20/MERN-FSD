const express = require('express');
const controller = require('../controller/requestController');
const { protect, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();
router.use(protect);
router.post('/', authorizeRole('USER'), controller.createDraft);
router.get('/my', authorizeRole('USER'), controller.listMine);
router.get('/', authorizeRole('ADMIN'), controller.listAll);
router.get('/:id', controller.getOne);
router.patch('/:id/submit', controller.submitDraft);
router.patch('/:id/cancel', controller.cancelPending);
router.patch('/:id/status', authorizeRole('ADMIN'), controller.decidePending);
router.delete('/:id', controller.discardDraft);
router.patch('/:id', controller.updateDraft);

module.exports = router;
