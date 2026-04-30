// ============================================
// VARIABLES GLOBALES Y ELEMENTOS DEL DOM
// ============================================
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const calculateBtn = document.getElementById('calculateBtn');
const resultsArea = document.getElementById('resultsArea');
const fileNameEl = document.getElementById('fileName');
const fileSizeEl = document.getElementById('fileSize');
const hashValue = document.getElementById('hashValue');
const copyBtn = document.getElementById('copyBtn');
const copyFeedback = document.getElementById('copyFeedback');
const uploadStatus = document.getElementById('uploadStatus');
const themeToggle = document.getElementById('themeToggle');

let selectedFile = null;

// ============================================
// GESTIÓN DE TEMAS (OSCURO/CLARO)
// ============================================

/**
 * Inicializa el tema basado en preferencia guardada
 */
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
}

/**
 * Toggle de tema oscuro/claro
 */
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const isDarkTheme = !document.body.classList.contains('light-theme');
    localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light');
});

// ============================================
// FUNCIONES UTILITARIAS
// ============================================

/**
 * Convierte bytes a formato legible (KB, MB, GB, etc)
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} Tamaño formateado
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(2) + ' ' + sizes[i];
}

/**
 * Calcula el hash SHA-256 de un archivo usando Web Crypto API
 * 
 * SEGURIDAD: Todo el procesamiento ocurre 100% localmente en el navegador
 * El archivo NUNCA se envía a ningún servidor externo.
 * 
 * @param {File} file - El archivo a procesar
 * @returns {Promise<string>} Hash SHA-256 en formato hexadecimal
 */
async function calculateSHA256Hash(file) {
    try {
        // Leer archivo como ArrayBuffer
        const buffer = await file.arrayBuffer();
        
        // Usar Web Crypto API para calcular SHA-256
        // NOTA: Esto es 100% local - no se envía a ningún servidor
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        
        // Convertir ArrayBuffer a hexadecimal
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
        
        return hashHex;
    } catch (error) {
        console.error('Error al calcular hash:', error);
        throw new Error('Error al calcular el hash del archivo');
    }
}

// ============================================
// GESTIÓN DE CARGA DE ARCHIVOS
// ============================================

/**
 * Maneja cuando el usuario selecciona un archivo
 */
fileInput.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (file) {
        selectedFile = file;
        calculateBtn.disabled = false;
        uploadArea.classList.add('file-selected');
        uploadStatus.textContent = `Archivo cargado: ${file.name}`;
    }
});

/**
 * Soporte para Drag & Drop
 */
uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.classList.remove('drag-over');
    
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
        selectedFile = files[0];
        fileInput.files = files;
        calculateBtn.disabled = false;
        uploadArea.classList.add('file-selected');
        uploadStatus.textContent = `Archivo cargado: ${selectedFile.name}`;
    }
});

/**
 * Permitir clic en el área de upload para seleccionar archivo
 */
uploadArea.addEventListener('click', () => {
    fileInput.click();
});

// ============================================
// CÁLCULO Y VISUALIZACIÓN DE HASH
// ============================================

/**
 * Evento click del botón calcular
 */
calculateBtn.addEventListener('click', async () => {
    if (!selectedFile) {
        alert('Por favor selecciona un archivo');
        return;
    }

    // Mostrar estado "calculando"
    calculateBtn.disabled = true;
    calculateBtn.classList.add('calculating');
    resultsArea.style.display = 'none';
    copyFeedback.style.opacity = '0';

    try {
        // Calcular hash (esto toma algunos ms-segundos según el tamaño)
        const hash = await calculateSHA256Hash(selectedFile);
        
        // Mostrar resultados
        fileNameEl.textContent = selectedFile.name;
        fileSizeEl.textContent = formatFileSize(selectedFile.size);
        hashValue.textContent = hash;
        
        resultsArea.style.display = 'block';
        
        // Animación suave de entrada
        setTimeout(() => {
            resultsArea.classList.add('show');
        }, 10);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al calcular el hash: ' + error.message);
    } finally {
        // Restaurar estado del botón
        calculateBtn.disabled = false;
        calculateBtn.classList.remove('calculating');
    }
});

// ============================================
// COPIAR HASH AL PORTAPAPELES
// ============================================

/**
 * Copia el hash al portapapeles
 */
copyBtn.addEventListener('click', async () => {
    const hashText = hashValue.textContent;
    
    try {
        // Usar Clipboard API moderna
        await navigator.clipboard.writeText(hashText);
        
        // Mostrar retroalimentación
        copyFeedback.style.opacity = '1';
        
        // Ocultar después de 2 segundos
        setTimeout(() => {
            copyFeedback.style.opacity = '0';
        }, 2000);
        
    } catch (error) {
        // Fallback para navegadores más antiguos
        const textArea = document.createElement('textarea');
        textArea.value = hashText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        copyFeedback.style.opacity = '1';
        setTimeout(() => {
            copyFeedback.style.opacity = '0';
        }, 2000);
    }
});

// ============================================
// INICIALIZACIÓN
// ============================================

/**
 * Inicializa la aplicación cuando el DOM está listo
 */
window.addEventListener('DOMContentLoaded', () => {
    initTheme();
});
