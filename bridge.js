import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import axios from 'axios';

// ==========================================
// ⚙️ KONFIGURASI (WAJIB DIGANTI SESUAI LAPTOP)
// ==========================================

// 1. Cek Port Arduino! 
// Windows: Biasanya 'COM3', 'COM4', dll. (Cek Device Manager)
// Mac/Linux: Biasanya '/dev/tty.usbmodem...' atau '/dev/ttyUSB0'
const ARDUINO_PORT = 'COM3';

// 2. URL API Tujuan
// Kalau server jalan di laptop yang sama: pake localhost
// Kalau pake Ngrok: ganti jadi link https ngrok lo
const API_URL = 'http://localhost:3000/api/water-level';

// ==========================================

console.log("========================================");
console.log("🌉 MEMULAI JEMBATAN ARDUINO <-> API");
console.log(`🔌 Target Port: ${ARDUINO_PORT}`);
console.log(`🚀 Target API : ${API_URL}`);
console.log("========================================\n");

// 1. Buka Koneksi ke USB
const port = new SerialPort({
    path: ARDUINO_PORT,
    baudRate: 9600, // Harus sama persis dengan 'Serial.begin' di Arduino!
    autoOpen: false, // Kita buka manual biar bisa nangkep error pas open
});

// 2. Setup Parser (Biar bacanya per baris / per "println")
const parser = port.pipe(new ReadlineParser({ delimiter: '\r\n' }));

// Buka Port
port.open((err) => {
    if (err) {
        console.error(`🔥 GAGAL BUKA PORT ${ARDUINO_PORT}:`, err.message);
        console.error("👉 Tips: Cek kabel USB atau pastikan Serial Monitor di Arduino IDE udah ditutup.");
        return;
    }
    console.log("✅ Port USB Terbuka! Menunggu data dari sensor...");
});

// 3. Logic Pas Data Masuk
parser.on('data', async (rawLine) => {
    // Bersihin data dari spasi/enter
    const dataBersih = rawLine.trim();

    // Ubah jadi angka
    const levelAir = parseFloat(dataBersih);

    // Validasi: Kalau bukan angka, skip aja (misal log text debugging)
    if (isNaN(levelAir)) return;

    console.log(`📡 Terima Data: ${levelAir} cm`);

    // Kirim ke API
    try {
        const response = await axios.post(API_URL, {
            level: levelAir,
            device_id: "ARDUINO_BRIDGE_V1" // Nama alat bebas
        });

        console.log(`✨ Upload Sukses! (Status: ${response.status})`);
    } catch (error) {
        console.error(`❌ Gagal Upload ke API: ${error.message}`);
        if (error.response) {
            console.error(`   Server Response: ${error.response.status} - ${error.response.statusText}`);
        } else {
            console.error(`   Tips: Pastikan server backend lo (npm run dev) udah nyala!`);
        }
    }
});

// Handling Error Putus Koneksi
port.on('close', () => {
    console.log('⚠️ Koneksi USB Terputus!');
});