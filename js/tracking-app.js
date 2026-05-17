// SITTA Tracking Management Logic
// Didefinisikan sebagai variable global, di-merge oleh dataBahanAjar.js

window.TrackingAppMixin = {
    data() {
        return {
            selectedPaketIndex: '',
            form: {
                nim: '',
                nama: '',
                ekspedisi: ''
            }
        }
    },
    computed: {
        generateNextDO() {
            if (!this.tracking) return 'DO2025-0001';
            let count = Object.keys(this.tracking).length + 1;
            return `DO2025-${String(count).padStart(4, '0')}`;
        },
        isValid() {
            return this.form.nim && this.form.nama && this.selectedPaketIndex !== '';
        }
    },
    watch: {
        'form.nim': function(newVal) {
            if (newVal) {
                this.form.nim = newVal.replace(/\D/g, '');
            }
        }
    },
    methods: {
        simpanDO() {
            const newKey = this.generateNextDO;
            const pkt = this.paket[this.selectedPaketIndex];
            const now = new Date();
            const tanggal = now.toISOString().split('T')[0];

            this.$set(this.tracking, newKey, {
                nim: this.form.nim,
                nama: this.form.nama,
                status: "Menunggu Pengiriman",
                ekspedisi: this.form.ekspedisi || "Reguler (3-5 hari)",
                tanggalKirim: tanggal,
                paket: pkt.kode,
                total: pkt.harga,
                perjalanan: [
                    { waktu: now.toLocaleString('id-ID'), keterangan: "Pesanan Diterima (Proses Validasi)" }
                ]
            });

            this.persistData();
            alert("DO " + newKey + " Berhasil ditambahkan dan tersimpan ke file!");
            this.form = { nim: '', nama: '', ekspedisi: '' };
            this.selectedPaketIndex = '';
        },
        persistData() {
            fetch('/api/save', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    stok: this.stok,
                    tracking: this.tracking,
                    paket: this.paket,
                    upbjjList: this.upbjjList,
                    kategoriList: this.kategoriList,
                    pengirimanList: this.pengirimanList
                })
            })
            .then(r => r.json())
            .then(data => { if(!data.success) console.error('Save error:', data.error); })
            .catch(err => console.error('Persist failed:', err));
        }
    }
};