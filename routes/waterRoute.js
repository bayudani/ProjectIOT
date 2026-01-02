import express from 'express';
import { 
    createWaterLog, 
    getLatestWaterLog, 
    getHistoryLog 
} from '../controllers/waterController.js'; 

const router = express.Router();



router.post('/water-level', createWaterLog); 
router.get('/water-latest', getLatestWaterLog); 
router.get('/water-history', getHistoryLog); 

export default router;