import express from 'express';
import {
  createOrganization,
  getOrganizations,
  getOrganization,
  updateOrganization
} from '../controllers/organizationController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';

const router = express.Router();

router.post('/', protect, authorize('receiver', 'admin'), validate(schemas.createOrg), createOrganization);
router.get('/', getOrganizations);
router.get('/:id', getOrganization);
router.patch('/:id', protect, authorize('admin'), updateOrganization);

export default router;
