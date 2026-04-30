const fileInput = document.getElementById('fileInput');
const hashBtn = document.getElementById('hashBtn');
const filenameEl = document.getElementById('filename');
const filesizeEl = document.getElementById('filesize');
const resultEl = document.getElementById('result');
const hashOutput = document.getElementById('hashOutput');
const loadingEl = document.getElementById('loading');

function humanFileSize(bytes) {
    const thresh = 1024;
    if (Math.abs(bytes) < thresh) return bytes + ' B';
    const units = ['KB', 'MB', 'GB', 'TB'];
    let u = -1;
    do { bytes /= thresh; ++u } while (Math.abs(bytes) >= thresh && u < units.length - 1);
    return bytes.toFixed(1) + ' ' + units[u];
}

async function calcularHashSHA256(file) {
    try {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hex;
    } catch (err) {
        throw new Error('Error calculando hash: ' + err.message);
    }
}

hashBtn.addEventListener('click', async () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) {
        alert('Por favor selecciona un archivo');
        return;
    }

    // Mostrar loading
    resultEl.hidden = true;
    loadingEl.hidden = false;
    hashOutput.textContent = '';

    try {
        const hash = await calcularHashSHA256(file);
        
        // Mostrar resultado
        filenameEl.textContent = file.name;
        filesizeEl.textContent = humanFileSize(file.size);
        hashOutput.textContent = hash;
        resultEl.hidden = false;
    } catch (err) {
        hashOutput.textContent = 'Error: ' + (err.message || String(err));
        resultEl.hidden = false;
    } finally {
        loadingEl.hidden = true;
    }
});
