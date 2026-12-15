import os
from pathlib import Path
import torch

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

for directory in [SPLITS_DIR, WEIGHTS_DIR, LOGS_DIR]:
    directory.mkdir(parents=True, exist_ok=True)

# Pengaturan Dataset & Hyperparameter Anda
SEED = 42
NUM_CLASSES = 5
IMG_SIZE = 224
BATCH_SIZE = 100
NUM_WORKERS = 2 if IS_COLAB else 0

# Pengaturan Arsitektur ResNet50 + Custom Head 1024
MODEL_NAME = "resnet50"
HIDDEN_DIM = 1024
OPTIMIZER_NAME = "RMSprop"    # Pilihan: "RMSprop" atau "Adamax"

FREEZE_EPOCHS = 10            # 10 epoch awal melatih lapisan 1024 -> 5
TOTAL_EPOCHS = 50             # Total 50 epoch sesuai rencana Anda
LR_HEAD = 1e-3                # Learning rate tahap 1 (gunakan 2e-3 jika pakai Adamax)
LR_FINETUNE = 1e-4            # Learning rate tahap 2 (gunakan 2e-4 jika pakai Adamax)
WEIGHT_DECAY = 1e-4
EARLY_STOPPING_PATIENCE = 10

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"