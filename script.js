// --- DOM ELEMENTS ---
const fileInput = document.getElementById('file-input');
const dropZone = document.getElementById('drop-zone');
const workspace = document.getElementById('workspace');

// Settings Elements
const qualityInput = document.getElementById('quality');
const qualityVal = document.getElementById('quality-val');
const maxWidthInput = document.getElementById('max-width');
const formatSelect = document.getElementById('output-format');
const btnApply = document.getElementById('btn-apply');

// Preview Elements
const imgOrig = document.getElementById('img-orig');
const imgNew = document.getElementById('img-new');
const sizeOrig = document.getElementById('size-orig');
const sizeNew = document.getElementById('size-new');
const dimOrig = document.getElementById('dim-orig');
const dimNew = document.getElementById('dim-new');
const savingsBadge = document.getElementById('savings');

// Global Variable
let currentFile = null;

// --- EVENT LISTENERS ---

// 1. Upload Logic
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--primary)';
    dropZone.style.backgroundColor = '#eef2ff';
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.backgroundColor = 'var(--bg-card)';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.backgroundColor = 'var(--bg-card)';
    if(e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', (e) => {
    if(e.target.files.length) handleFile(e.target.files[0]);
});

// 2. Settings Logic
qualityInput.addEventListener('input', (e) => {
    qualityVal.innerText = e.target.value + "%";
});

// Tombol Terapkan (Apply)
btnApply.addEventListener('click', () => {
    if(currentFile) processImage(currentFile);
});

// --- CORE FUNCTIONS ---

function handleFile(file) {
    if (!file.type.match(/image.*/)) {
        alert("Mohon upload file gambar yang valid!");
        return;
    }

    currentFile = file;
    sizeOrig.innerText = formatBytes(file.size);
    
    // Baca file untuk preview original
    const reader = new FileReader();
    reader.onload = (e) => {
        imgOrig.src = e.target.result;
        
        // Ambil dimensi asli saat gambar loading
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
            dimOrig.innerText = `${img.width} x ${img.height} px`;
            
            // Switch view
            dropZone.classList.add('hidden');
            workspace.classList.remove('hidden');
            
            // Auto process pertama kali
            processImage(file);
        }
    };
    reader.readAsDataURL(file);
}

function processImage(file) {
    // Tampilkan loading (opsional bisa ditambah CSS loader)
    imgNew.style.opacity = "0.5";

    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            // 1. Hitung Dimensi Baru (Resize Logic)
            let width = img.width;
            let height = img.height;
            const maxWidth = parseInt(maxWidthInput.value);

            if (maxWidth && width > maxWidth) {
                // Rumus Aspect Ratio: Tinggi Baru = (Tinggi Lama / Lebar Lama) * Lebar Baru
                height = Math.round((height / width) * maxWidth);
                width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;

            // 2. Gambar ke Canvas
            // Jika output JPEG, beri background putih (mencegah background hitam pada PNG transparan)
            if(formatSelect.value === 'image/jpeg') {
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
            }
            
            ctx.drawImage(img, 0, 0, width, height);

            // 3. Kompresi
            const quality = parseInt(qualityInput.value) / 100;
            const outputFormat = formatSelect.value;
            
            const dataUrl = canvas.toDataURL(outputFormat, quality);

            // 4. Tampilkan Hasil
            imgNew.src = dataUrl;
            imgNew.style.opacity = "1";
            dimNew.innerText = `${width} x ${height} px`;

            // Hitung Ukuran Baru (Estimasi base64)
            const head = `data:${outputFormat};base64,`;
            const sizeInBytes = Math.round((dataUrl.length - head.length) * 3 / 4);
            sizeNew.innerText = formatBytes(sizeInBytes);

            // Hitung Hemat
            const savings = Math.round(((currentFile.size - sizeInBytes) / currentFile.size) * 100);
            savingsBadge.innerText = savings > 0 ? `Hemat ${savings}%` : `+${Math.abs(savings)}%`;
            
            // Update warna badge
            if(savings > 0) {
                savingsBadge.style.background = "var(--success)";
            } else {
                savingsBadge.style.background = "#ef4444"; // Merah jika ukuran naik
            }
        }
    }
}

// Helper: Format Bytes
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Function Download
function downloadImage() {
    const link = document.createElement('a');
    
    // Tentukan ekstensi berdasarkan format yang dipilih
    let ext = 'jpg';
    if(formatSelect.value === 'image/png') ext = 'png';
    if(formatSelect.value === 'image/webp') ext = 'webp';

    // Nama file: original-compressed.jpg
    const oldName = currentFile.name.split('.')[0];
    link.download = `${oldName}-compressed.${ext}`;
    
    link.href = imgNew.src;
    link.click();
}

// Reset App
function resetApp() {
    currentFile = null;
    workspace.classList.add('hidden');
    dropZone.classList.remove('hidden');
    fileInput.value = "";
    // Reset settings to default
    qualityInput.value = 80;
    qualityVal.innerText = "80%";
    maxWidthInput.value = "";
}