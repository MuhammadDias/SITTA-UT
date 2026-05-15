// SITTA Stok Management Logic
// Didefinisikan sebagai variable global, di-merge oleh dataBahanAjar.js

window.StokAppMixin = {
    data() {
        return {
            filterUpbjj: '',
            filterKategori: '',
            sortBy: 'judul'
        }
    },
    computed: {
        filteredStok() {
            if (!this.stok) return [];
            let result = this.stok.filter(item => {
                let matchUpbjj = this.filterUpbjj ? item.upbjj === this.filterUpbjj : true;
                let matchKategori = this.filterKategori ? item.kategori === this.filterKategori : true;
                return matchUpbjj && matchKategori;
            });

            return result.sort((a, b) => {
                if (this.sortBy === 'judul') return a.judul.localeCompare(b.judul);
                if (this.sortBy === 'qty') return a.qty - b.qty;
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
        }
    }
};