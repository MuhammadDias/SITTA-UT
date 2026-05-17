// SITTA Stok Management Logic
// Didefinisikan sebagai variable global, di-merge oleh dataBahanAjar.js

window.StokAppMixin = {
    data() {
        return {
            filterUpbjj: '',
            filterKategori: '',
            sortBy: 'judul',
            searchQuery: '',
            // Detail modal
            showDetail: false,
            detailItem: null,
            // Edit modal
            showEdit: false,
            editItem: null,
            editForm: {},
            // Add modal
            showAdd: false,
            addForm: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            },
            // Toast notification
            toastMessage: '',
            toastType: 'success',
            showToast: false
        }
    },
    computed: {
        filteredStok() {
            if (!this.stok) return [];
            let result = this.stok.filter(item => {
                let matchUpbjj = this.filterUpbjj ? item.upbjj === this.filterUpbjj : true;
                let matchKategori = this.filterKategori ? item.kategori === this.filterKategori : true;
                let matchSearch = this.searchQuery
                    ? item.judul.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                      item.kode.toLowerCase().includes(this.searchQuery.toLowerCase())
                    : true;
                return matchUpbjj && matchKategori && matchSearch;
            });

            return result.sort((a, b) => {
                if (this.sortBy === 'judul') return a.judul.localeCompare(b.judul);
                if (this.sortBy === 'judul_desc') return b.judul.localeCompare(a.judul);
                if (this.sortBy === 'qty') return a.qty - b.qty;
                if (this.sortBy === 'qty_desc') return b.qty - a.qty;
                if (this.sortBy === 'harga') return a.harga - b.harga;
                if (this.sortBy === 'harga_desc') return b.harga - a.harga;
                return 0;
            });
        },
        needsReorder() {
            if (!this.stok) return [];
            return this.stok.filter(item => item.qty < item.safety || item.qty === 0);
        }
    },
    methods: {
        getStatus(item) {
            if (item.qty === 0) return 'Kosong';
            if (item.qty < item.safety) return 'Menipis';
            return 'Aman';
        },
        statusClass(item) {
            if (item.qty === 0) return 'badge-danger';
            if (item.qty < item.safety) return 'badge-warning';
            return 'badge-success';
        },
        statusIcon(item) {
            if (item.qty === 0) return 'alert-circle';
            if (item.qty < item.safety) return 'trending-down';
            return 'check-circle';
        },
        resetFilter() {
            this.filterUpbjj = '';
            this.filterKategori = '';
            this.searchQuery = '';
            this.sortBy = 'judul';
        },
        formatRupiah(val) {
            return 'Rp' + Number(val).toLocaleString('id-ID');
        },
        // Detail
        openDetail(item) {
            this.detailItem = item;
            this.showDetail = true;
        },
        closeDetail() {
            this.showDetail = false;
            this.detailItem = null;
        },
        // Edit
        openEdit(item) {
            this.editItem = item;
            this.editForm = {
                kode: item.kode,
                judul: item.judul,
                kategori: item.kategori,
                upbjj: item.upbjj,
                lokasiRak: item.lokasiRak,
                harga: item.harga,
                qty: item.qty,
                safety: item.safety,
                catatanHTML: item.catatanHTML
            };
            this.showEdit = true;
        },
        closeEdit() {
            this.showEdit = false;
            this.editItem = null;
            this.editForm = {};
        },
        saveEdit() {
            if (!this.editForm.kode || !this.editForm.judul) {
                this.triggerToast('Kode dan Judul wajib diisi!', 'error');
                return;
            }
            let idx = this.stok.findIndex(s => s.kode === this.editItem.kode);
            if (idx !== -1) {
                this.$set(this.stok, idx, {
                    kode: this.editForm.kode,
                    judul: this.editForm.judul,
                    kategori: this.editForm.kategori,
                    upbjj: this.editForm.upbjj,
                    lokasiRak: this.editForm.lokasiRak,
                    harga: Number(this.editForm.harga),
                    qty: Number(this.editForm.qty),
                    safety: Number(this.editForm.safety),
                    catatanHTML: this.editForm.catatanHTML
                });
                this.triggerToast('Data berhasil diperbarui!', 'success');
                this.closeEdit();
                this.persistData();
            }
        },
        // Add
        openAdd() {
            this.addForm = {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            };
            this.showAdd = true;
        },
        closeAdd() {
            this.showAdd = false;
        },
        saveAdd() {
            if (!this.addForm.kode || !this.addForm.judul || !this.addForm.kategori || !this.addForm.upbjj) {
                this.triggerToast('Kode, Judul, Kategori, dan UPBJJ wajib diisi!', 'error');
                return;
            }
            // Check duplicate kode
            if (this.stok.some(s => s.kode === this.addForm.kode)) {
                this.triggerToast('Kode bahan ajar sudah ada!', 'error');
                return;
            }
            this.stok.push({
                kode: this.addForm.kode,
                judul: this.addForm.judul,
                kategori: this.addForm.kategori,
                upbjj: this.addForm.upbjj,
                lokasiRak: this.addForm.lokasiRak,
                harga: Number(this.addForm.harga),
                qty: Number(this.addForm.qty),
                safety: Number(this.addForm.safety),
                catatanHTML: this.addForm.catatanHTML
            });
            this.triggerToast('Bahan ajar baru berhasil ditambahkan!', 'success');
            this.closeAdd();
            this.persistData();
        },
        // Delete
        deleteItem(item) {
            if (confirm('Apakah Anda yakin ingin menghapus "' + item.judul + '"?')) {
                let idx = this.stok.findIndex(s => s.kode === item.kode);
                if (idx !== -1) {
                    this.stok.splice(idx, 1);
                    this.triggerToast('Data berhasil dihapus!', 'success');
                    this.persistData();
                }
            }
        },
        // Persist data to server/file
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
        },
        // Toast
        triggerToast(message, type) {
            this.toastMessage = message;
            this.toastType = type || 'success';
            this.showToast = true;
            setTimeout(() => {
                this.showToast = false;
            }, 3000);
        }
    }
};