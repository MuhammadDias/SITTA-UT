const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5500;
const DATA_FILE = path.join(__dirname, 'dataBahanAjar.js');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve static files (html, css, js, etc.)
app.use(express.static(__dirname));

// API: Save data back to dataBahanAjar.js
app.post('/api/save', (req, res) => {
    const { stok, tracking, paket, upbjjList, kategoriList, pengirimanList } = req.body;

    if (!stok || !tracking) {
        return res.status(400).json({ error: 'Data stok dan tracking wajib ada.' });
    }

    // Build the JS file content
    const dataObj = {
        upbjjList: upbjjList || ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
        kategoriList: kategoriList || ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],
        pengirimanList: pengirimanList || [
            { kode: "REG", nama: "Reguler (3-5 hari)" },
            { kode: "EXP", nama: "Ekspres (1-2 hari)" }
        ],
        paket: paket || [],
        stok: stok,
        tracking: tracking
    };

    const fileContent = `var pageMixin = window.StokAppMixin || window.TrackingAppMixin || {};
 
var app = new Vue({
  el: '#app',
  mixins: [pageMixin],
  data: ${JSON.stringify(dataObj, null, 4)}
});
`;

    fs.writeFile(DATA_FILE, fileContent, 'utf8', (err) => {
        if (err) {
            console.error('Gagal menyimpan:', err);
            return res.status(500).json({ error: 'Gagal menyimpan data.' });
        }
        console.log('[SAVED] dataBahanAjar.js berhasil diperbarui.');
        res.json({ success: true, message: 'Data berhasil disimpan ke file.' });
    });
});

app.listen(PORT, () => {
    console.log(`\n  ✅ SITTA UT Server berjalan di http://localhost:${PORT}\n`);
});
