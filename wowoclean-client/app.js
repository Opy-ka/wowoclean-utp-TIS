// app.js - WowoClean Industrial Logistics Client

// 1. Konfigurasi Dasar Axios
const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', // Sesuaikan jika port Laravel Anda berbeda
    headers: {
        'Content-Type': 'application/json'
    }
});

// Referensi elemen utama di DOM
const containerList = document.getElementById('container-list');
const totalWeightElement = document.getElementById('total-weight');
const formInput = document.getElementById('container-form');
const searchForm = document.getElementById('search-form');

// Fungsi untuk menghapus semua pesan error lama sebelum submit baru
function clearErrors() {
    const errorMessages = document.querySelectorAll('.error-msg');
    errorMessages.forEach(el => el.remove());
    const errorInputs = document.querySelectorAll('.border-red-500');
    errorInputs.forEach(el => el.classList.remove('border-red-500'));
}

// Fungsi untuk menampilkan error tepat di bawah field yang bermasalah
function showFieldError(fieldId, message) {
    const field = document.getElementById(fieldId);
    if (!field) return;

    // Tambahkan class merah ke input
    field.classList.add('border-red-500');

    // Buat elemen teks error
    const errorSpan = document.createElement('span');
    errorSpan.className = 'error-msg text-xs font-bold text-red-500 mt-1 block uppercase tracking-wide';
    errorSpan.innerText = message;

    // Sisipkan tepat setelah input field
    field.parentNode.insertBefore(errorSpan, field.nextSibling);
}

// 2. Fungsi Utama: Menampilkan Data (GET)
function fetchContainers(queryParams = '') {
    api.get(`/containers${queryParams}`)
        .then(response => {
            const data = response.data;
            renderCards(data);
            calculateTotalWeight(data);
        })
        .catch(error => {
            console.error('Gagal mengambil data:', error);
            alert('Kesalahan saat memuat data kontainer. Pastikan server Backend menyala.');
        });
}

// 3. Menghitung Total Muatan (Client-Side)
function calculateTotalWeight(data) {
    // Menggunakan method 'reduce' untuk menjumlahkan weight_kg
    const total = data.reduce((sum, item) => sum + Number(item.weight_kg), 0);
    
    // Format angka dengan pemisah ribuan
    totalWeightElement.innerText = total.toLocaleString('en-US');
}

// 4. Render Data JSON ke bentuk HTML (Card)
function renderCards(data) {
    containerList.innerHTML = ''; // Bersihkan list sebelumnya

    if (data.length === 0) {
        containerList.innerHTML = `<div class="col-span-full text-center py-12 text-secondary opacity-50"><span class="material-symbols-outlined text-4xl mb-2" data-icon="inbox">inbox</span><p class="font-bold uppercase tracking-widest text-xs">Tidak ada data kontainer ditemukan</p></div>`;
        return;
    }

    data.forEach(item => {
        // Logika untuk warna tipe limbah
        const typeClass = item.waste_type === 'Kimia' || item.waste_type === 'Chemical' 
            ? 'bg-primary-container text-white' 
            : 'bg-secondary-container text-on-secondary-container';
        
        // Logika untuk status aktif/arsip
        const statusClass = item.status === 'Active'
            ? 'text-green-700 bg-green-50'
            : 'text-secondary bg-surface-container';

        // Logika untuk tombol aksi (Archive vs Pulihkan - meskipun backend cuma support archive, ini untuk UI)
        const actionButton = item.status === 'Active'
            ? `<button onclick="archiveContainer('${item.container_id}')" class="w-full flex items-center justify-center gap-2 py-3 bg-surface-container text-primary font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-primary hover:text-white transition-all">
                <span class="material-symbols-outlined text-sm" data-icon="archive">archive</span> Arsipkan
               </button>`
            : `<button onclick="deleteContainer('${item.container_id}')" class="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-700 font-bold text-xs uppercase tracking-widest rounded-lg hover:bg-red-700 hover:text-white transition-all">
                <span class="material-symbols-outlined text-sm" data-icon="delete">delete</span> Hapus
               </button>`;

        // Logika untuk visual kondisi bersih/kotor
        const conditionUI = item.condition === 'Bersih'
            ? `<div class="flex items-center gap-2 px-3 py-1 bg-blue-50 text-blue-700 rounded-full">
                <span class="material-symbols-outlined text-sm" data-icon="check_circle">check_circle</span>
                <span class="text-[10px] font-bold uppercase">Bersih</span>
               </div>`
            : `<div class="flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-700 rounded-full">
                <span class="material-symbols-outlined text-sm" data-icon="warning">warning</span>
                <span class="text-[10px] font-bold uppercase">Kotor</span>
               </div>`;

        const cardHTML = `
            <div class="group bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/5 hover:border-primary/20 transition-all heavy-shadow relative ${item.status === 'Archived' ? 'opacity-70' : ''}">
                <div class="flex justify-between items-start mb-6">
                    <div>
                        <span class="${typeClass} text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-tighter">${item.waste_type}</span>
                        <h4 class="text-2xl font-black text-primary mt-2">${item.container_id}</h4>
                    </div>
                    <div class="text-right">
                        <span class="block text-[10px] font-bold uppercase text-secondary tracking-widest">Status</span>
                        <span class="inline-flex items-center text-xs font-bold px-2 py-0.5 rounded uppercase ${statusClass}">${item.status}</span>
                    </div>
                </div>
                
                <div class="space-y-4 mb-8">
                    <div class="flex justify-between items-end border-b border-outline-variant/10 pb-2">
                        <p class="text-xs font-medium text-secondary">Nama Klien</p>
                        <p class="text-sm font-bold text-primary truncate max-w-[150px]">${item.client_name}</p>
                    </div>
                    <div class="flex justify-between items-end border-b border-outline-variant/10 pb-2">
                        <p class="text-xs font-medium text-secondary">Berat Muatan</p>
                        <p class="text-sm font-bold text-primary">${Number(item.weight_kg).toLocaleString('en-US')} kg</p>
                    </div>
                    <div class="flex justify-between items-center pt-2">
                        <p class="text-xs font-medium text-secondary">Kondisi</p>
                        ${conditionUI}
                    </div>
                </div>
                ${actionButton}
            </div>
        `;
        containerList.innerHTML += cardHTML;
    });
}

// 5. Menyimpan Data (POST)
formInput.addEventListener('submit', function(e) {
    e.preventDefault(); // Mencegah reload halaman
    clearErrors();

    // Mengambil nilai aktif dari tombol toggle kondisi (PERBAIKAN DI SINI)
    const conditionButtons = document.querySelectorAll('.condition-btn');
    let conditionValue = 'Bersih';
    conditionButtons.forEach(btn => {
        if(btn.classList.contains('bg-white')) {
            // Ambil teks aslinya dan paksa jadi format yang dimau Laravel
            const text = btn.textContent.trim().toLowerCase();
            conditionValue = text === 'kotor' ? 'Kotor' : 'Bersih';
        }
    });

    const payload = {
        container_id: document.getElementById('container_id').value,
        client_name: document.getElementById('client_name').value,
        waste_type: document.getElementById('waste_type').value,
        weight_kg: document.getElementById('weight_kg').value,
        condition: conditionValue // Sekarang datanya pasti "Bersih" atau "Kotor"
    };

    // (Lanjutan kode di bawahnya tetap sama...)
    // Tombol loading state
    const submitBtn = document.getElementById('submit-btn');

    api.post('/containers', payload)
        .then(response => {
            alert("SUKSES: " + response.data.message);
            formInput.reset(); // Kosongkan form
            
            // Kembalikan toggle kondisi ke default (Bersih)
            setCondition('Bersih');
            
            fetchContainers(); // Refresh list data
        })
        .catch(error => {
            // Menangani Error Validasi (Status 422)
            if (error.response && error.response.status === 422) {
                const errors = error.response.data.errors;
                
                // Menampilkan error di bawah field yang sesuai
                if(errors.container_id) showFieldError('container_id', errors.container_id[0]);
                if(errors.client_name) showFieldError('client_name', errors.client_name[0]);
                if(errors.waste_type) showFieldError('waste_type', errors.waste_type[0]);
                if(errors.weight_kg) showFieldError('weight_kg', errors.weight_kg[0]);
                
            } else {
                alert("Terjadi kesalahan server: " + (error.message || "Pastikan Backend menyala."));
            }
        })
        .finally(() => {
            // Kembalikan tombol ke kondisi semula
            submitBtn.innerText = originalText;
            submitBtn.disabled = false;
        });
});

// Logika Toggle Kondisi (UI Interaction)
function setCondition(selectedCondition) {
    const buttons = document.querySelectorAll('.condition-btn');
    buttons.forEach(btn => {
        if(btn.innerText.trim().toLowerCase() === selectedCondition.toLowerCase()) {
            // Aktifkan styling
            btn.classList.add('bg-white', 'text-primary', 'shadow-sm');
            btn.classList.remove('text-secondary', 'hover:bg-white/50');
        } else {
            // Matikan styling
            btn.classList.remove('bg-white', 'text-primary', 'shadow-sm');
            btn.classList.add('text-secondary', 'hover:bg-white/50');
        }
    });
}

// 6. Mengubah Status (PATCH)
window.archiveContainer = function(id) {
    api.patch(`/containers/${id}`)
        .then(response => {
            alert(response.data.message);
            fetchContainers(); // Refresh data
        })
        .catch(error => {
            alert('Gagal mengarsipkan: ' + error.message);
        });
};

// 7. Menghapus Data (DELETE)
window.deleteContainer = function(id) {
    if(confirm(`PERINGATAN: Yakin ingin menghapus permanen data kontainer ${id}?`)) {
        api.delete(`/containers/${id}`)
            .then(response => {
                alert(response.data.message);
                fetchContainers(); // Refresh data
            })
            .catch(error => {
                alert('Gagal menghapus: ' + error.message);
            });
    }
};

// 8. Fitur Pencarian & Filter
searchForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Ambil nilai filter
    const searchParam = document.getElementById('search_input').value; // Hanya simulasi UI, controller search tidak tangani keyword string bebas
    const typeFilter = document.getElementById('filter_type').value;
    const minWeight = document.getElementById('filter_min_weight').value;

    let query = '?';
    if(typeFilter !== 'Semua Tipe') query += `type=${typeFilter}&`;
    if(minWeight) query += `min_weight=${minWeight}`;

    fetchContainers(query);
});

// Initialize: Tarik data saat halaman pertama kali dimuat
document.addEventListener('DOMContentLoaded', () => {
    fetchContainers();
});