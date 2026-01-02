import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
// import prisma from '../db/prisma.js';

export const createWaterLog = async (req, res) => {
    try {
        const { level, device_id } = req.body;

        if (level === undefined) {
            return res.status(400).json({ 
                success: false, 
                message: "Level air wajib diisi, Bang!" 
            });
        }

        // Logika nentuin status (Business Logic)
        let status = "AMAN";
        if (level <= 3.0) status = "BANJIR";
        else if (level <= 5.0) status = "WASPADA";

        // Simpan ke DB
        const data = await prisma.waterLog.create({
            data: {
                level: parseFloat(level),
                deviceId: device_id || "UNKNOWN",
                status: status
            }
        });

        console.log(`[LOG] Masuk: ${level}cm | Status: ${status}`);
        
        res.status(201).json({
            success: true,
            message: "Data berhasil diamankan!",
            data: data
        });

    } catch (error) {
        console.error("Error createWaterLog:", error);
        res.status(500).json({ success: false, message: "Server error bro" });
    }
};

// 2. Controller buat Dashboard Realtime (GET Latest)
export const getLatestWaterLog = async (req, res) => {
    try {
        const latest = await prisma.waterLog.findFirst({
            orderBy: { createdAt: 'desc' }
        });

        if (!latest) {
            return res.status(404).json({ success: false, message: "Belum ada data nih" });
        }

        res.json({ success: true, data: latest });

    } catch (error) {
        console.error("Error getLatestWaterLog:", error);
        res.status(500).json({ success: false, message: "Gagal ambil data" });
    }
};

export const getHistoryLog = async (req, res) => {
    try {
        const history = await prisma.waterLog.findMany({
            take: 20,
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: history });

    } catch (error) {
        res.status(500).json({ success: false, message: "Gagal ambil history" });
    }
};