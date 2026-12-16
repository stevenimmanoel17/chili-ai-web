import io
import json
from pathlib import Path
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import onnxruntime as ort
from PIL import Image

# Konfigurasi jalur direktori (relatif terhadap file api.py)
BASE_DIR = Path(__file__).resolve().parent.parent
WEIGHTS_DIR = BASE_DIR / "artifacts" / "weights"
ONNX_MODEL_PATH = WEIGHTS_DIR / "model.onnx"
LABELS_PATH = WEIGHTS_DIR / "labels.json"

# Konstanta pra-pemrosesan (wajib identik dengan dataset.py & config.py)
IMG_SIZE = 224
IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

app = FastAPI(
    title="Chili Plant Disease Classification API",
    description="API deteksi penyakit tanaman cabai menggunakan ResNet50 (ONNX Runtime).",
    version="1.0.0"
)

# Mengizinkan frontend React (Vite localhost:5173 / localhost:3000) mengakses API ini
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Saat production, ganti dengan domain spesifik frontend Anda
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Memuat model ONNX dan pemetaan label satu kali saat server menyala
if not ONNX_MODEL_PATH.exists() or not LABELS_PATH.exists():
    raise RuntimeError(
        f"File model.onnx atau labels.json tidak ditemukan di {WEIGHTS_DIR}. "
        "Pastikan kedua file sudah diunduh dari Google Drive."
    )

with open(LABELS_PATH, "r", encoding="utf-8") as f:
    IDX_TO_LABEL: dict[str, str] = json.load(f)

ort_session = ort.InferenceSession(
    str(ONNX_MODEL_PATH),
    providers=["CPUExecutionProvider"]
)
INPUT_NAME = ort_session.get_inputs()[0].name


def preprocess_image(image_bytes: bytes) -> np.ndarray:
    """
    Mengubah bytes gambar menjadi tensor NCHW (1, 3, 224, 224)
    yang identik dengan eval_transform pada dataset.py.
    """
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    image = image.resize((IMG_SIZE, IMG_SIZE), Image.Resampling.BILINEAR)

    # Rescale 1./255 dan normalisasi ImageNet
    img_array = np.asarray(image, dtype=np.float32) / 255.0
    img_array = (img_array - IMAGENET_MEAN) / IMAGENET_STD

    # Ubah urutan dimensi dari HWC (224, 224, 3) ke NCHW (1, 3, 224, 224)
    img_tensor = np.transpose(img_array, (2, 0, 1))
    img_tensor = np.expand_dims(img_tensor, axis=0)
    return img_tensor


def softmax(logits: np.ndarray) -> np.ndarray:
    """Menghitung distribusi probabilitas dari skor mentah (logits)."""
    exp_scores = np.exp(logits - np.max(logits))
    return exp_scores / np.sum(exp_scores)


@app.get("/")
def health_check():
    """Endpoint pengecekan status server dan kelas yang terdaftar."""
    return {
        "status": "online",
        "model": "ResNet50-ONNX",
        "classes": IDX_TO_LABEL
    }


@app.post("/predict")
async def predict_disease(file: UploadFile = File(...)):
    """Menerima file gambar daun/tanaman cabai dan mengembalikan hasil prediksi."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="File yang diunggah harus berupa gambar (JPG, PNG, atau WEBP)."
        )

    try:
        image_bytes = await file.read()
        input_tensor = preprocess_image(image_bytes)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Gagal memproses file gambar: {str(e)}"
        )

    # Jalankan inferensi ONNX Runtime
    outputs = ort_session.run(None, {INPUT_NAME: input_tensor})
    logits = outputs[0][0]
    probabilities = softmax(logits)

    predicted_idx = int(np.argmax(probabilities))
    predicted_class = IDX_TO_LABEL[str(predicted_idx)]
    confidence = float(probabilities[predicted_idx])

    # Susun probabilitas seluruh kelas dari tertinggi ke terendah
    all_predictions = sorted(
        [
            {
                "class_name": IDX_TO_LABEL[str(i)],
                "confidence": round(float(probabilities[i]), 4),
                "confidence_percent": round(float(probabilities[i]) * 100, 2)
            }
            for i in range(len(IDX_TO_LABEL))
        ],
        key=lambda item: item["confidence"],
        reverse=True
    )

    return {
        "filename": file.filename,
        "prediction": predicted_class,
        "confidence": round(confidence, 4),
        "confidence_percent": round(confidence * 100, 2),
        "all_predictions": all_predictions
    }