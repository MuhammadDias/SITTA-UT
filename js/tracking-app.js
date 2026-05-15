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

            this.$set(this.tracking, newKey, {
                nim: this.form.nim,
                nama: this.form.nama,
                status: "Menunggu Pengiriman",
                ekspedisi: this.form.ekspedisi || "Reguler (3-5 hari)",
                total: pkt.harga,
                perjalanan: [
                    { waktu: new Date().toLocaleString(), keterangan: "Pesanan Diterima (Proses Validasi)" }
                ]
            });

            alert("DO Berhasil ditambahkan!");
            this.form = { nim: '', nama: '', ekspedisi: '' };
            this.selectedPaketIndex = '';
        }
    }
};