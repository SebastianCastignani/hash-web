import hashlib

def calcular_hash_sha256(ruta_archivo):
    # Inicializamos el algoritmo SHA-256 (el estándar forense/legal)
    sha256_hash = hashlib.sha256()
    
    try:
        # Abrimos el archivo en modo lectura binaria ('rb')
        with open(ruta_archivo, "rb") as f:
            # Leemos el archivo en bloques de 4096 bytes para no saturar la RAM
            for byte_block in iter(lambda: f.read(4096), b""):
                sha256_hash.update(byte_block)
                
        # Devolvemos el hash final en formato de texto (hexadecimal)
        return sha256_hash.hexdigest()
        
    except FileNotFoundError:
        return "Error: No se encontró el archivo. Revisá bien la ruta."
    except Exception as e:
        return f"Error inesperado: {e}"

# ==========================================
# INSTRUCCIONES:
# Reemplazá la ruta de acá abajo por la de tu video o audio.
# Tip: La 'r' antes de las comillas es para que Windows lea bien las barras (\).
# ==========================================

ruta_de_tu_video = r"/Users/sebastiancastignani/Downloads/WhatsApp Video 2026-04-28 at 13.02.51 (1).mp4" 

print("Calculando hash, por favor esperá...")
resultado = calcular_hash_sha256(ruta_de_tu_video)

print("\n--- RESULTADO ---")
print(f"Hash SHA-256: {resultado}")

