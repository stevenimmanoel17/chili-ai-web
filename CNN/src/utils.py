import json
import os
import random
from pathlib import Path
import numpy as np
import torch

def seed_everything(seed: int = 42) -> None:
    """Mengunci seluruh random seed untuk menjamin eksperimen deterministik."""
    random.seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False

def save_json(data: dict, filepath: Path) -> None:
    """Menyimpan dictionary ke file JSON."""
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)

def load_json(filepath: Path) -> dict:
    """Membaca file JSON menjadi dictionary."""
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)