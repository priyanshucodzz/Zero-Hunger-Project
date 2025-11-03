import express from 'express';
import { getSummary, getHeatmap } from '../controllers/metricsController.js';

const router = express.Router();

router.get('/summary', getSummary);
router.get('/heatmap', getHeatmap);

export default router;
