import os
from pathlib import Path
import torch

# Deteksi otomatis apakah kode berjalan di Google Colab atau Laptop Lokal
IS_COLAB = "COLAB_GPU" in os.environ or os.path.exists("/content")

if IS_COLAB:
    BASE_DIR = Path("/content/chili-ai-web/CNN")
    DATA_RAW_DIR = Path("/content/data/raw/tanaman cabai")
    ARTIFACTS_DIR = Path("/content/drive/MyDrive/chili_ai_project/artifacts")
else:
    BASE_DIR = Path(__file__).resolve().parent.parent
    DATA_RAW_DIR = BASE_DIR / "data" / "raw" / "tanaman cabai"
    ARTIFACTS_DIR = BASE_DIR / "artifacts"

SPLITS_DIR = ARTIFACTS_DIR / "splits"
WEIGHTS_DIR = ARTIFACTS_DIR / "weights"
LOGS_DIR = ARTIFACTS_DIR / "logs"

# Pastikan semua folder output tersedia
for directory in [SPLITS_DIR, WEIGHTS_DIR, LOGS_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

# Pengaturan Dataset & Hyperparameter
SEED = 42
NUM_CLASSES = 5
IMG_SIZE = 224
BATCH_SIZE = 32
NUM_WORKERS = 2 if IS_COLAB else 0

# Pengaturan Model & Training
MODEL_NAME = "convnext_tiny"  # Alternatif ringan: "efficientnet_b0" atau "mobilenetv3_large_100"
FREEZE_EPOCHS = 5             # Epoch awal melatih classifier head saja
TOTAL_EPOCHS = 25             # Total epoch keseluruhan
LR_HEAD = 1e-3                # Learning rate tahap 1 (backbone beku)
LR_FINETUNE = 1e-4            # Learning rate tahap 2 (seluruh model)
WEIGHT_DECAY = 1e-2
EARLY_STOPPING_PATIENCE = 6

# Standar Normalisasi ImageNet
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"