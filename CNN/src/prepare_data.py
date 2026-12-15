import pandas as pd
from PIL import Image
from sklearn.model_selection import train_test_split
import config
from utils import save_json, seed_everything

VALID_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

def verify_and_collect_images():
    """Memindai folder dataset, membuang gambar rusak, dan memetakan kelas."""
    if not config.DATA_RAW_DIR.exists():
        raise FileNotFoundError(f"Direktori dataset tidak ditemukan: {config.DATA_RAW_DIR}")

    class_folders = sorted([d for d in config.DATA_RAW_DIR.iterdir() if d.is_dir()])
    if len(class_folders) != config.NUM_CLASSES:
        raise ValueError(
            f"Ditemukan {len(class_folders)} folder kelas, seharusnya {config.NUM_CLASSES}. "
            f"Folder ditemukan: {[f.name for f in class_folders]}"
        )

    label_to_idx = {folder.name: idx for idx, folder in enumerate(class_folders)}
    idx_to_label = {str(idx): folder.name for idx, folder in enumerate(class_folders)}

    records = []
    corrupted_count = 0

    for folder in class_folders:
        class_name = folder.name
        label_idx = label_to_idx[class_name]

        for img_path in folder.iterdir():
            if img_path.suffix.lower() not in VALID_EXTENSIONS:
                continue
            try:
                with Image.open(img_path) as img:
                    img.verify()
                records.append({
                    "filepath": str(img_path.resolve()),
                    "class_name": class_name,
                    "label": label_idx
                })
            except Exception as e:
                corrupted_count += 1
                print(f"[WARNING] Gambar rusak dilewati: {img_path} ({e})")

    print(f"Total gambar valid: {len(records)} | Gambar rusak dilewati: {corrupted_count}")
    return pd.DataFrame(records), idx_to_label

def main():
    seed_everything(config.SEED)
    df, idx_to_label = verify_and_collect_images()

    # Simpan pemetaan indeks ke nama kelas untuk evaluasi & deployment
    save_json(idx_to_label, config.WEIGHTS_DIR / "labels.json")

    # Stratified Split: 70% Train, 15% Val, 15% Test
    train_df, temp_df = train_test_split(
        df, test_size=0.30, stratify=df["label"], random_state=config.SEED
    )
    val_df, test_df = train_test_split(
        temp_df, test_size=0.50, stratify=temp_df["label"], random_state=config.SEED
    )

    train_df.to_csv(config.SPLITS_DIR / "train.csv", index=False)
    val_df.to_csv(config.SPLITS_DIR / "val.csv", index=False)
    test_df.to_csv(config.SPLITS_DIR / "test.csv", index=False)

    print("Pembagian dataset selesai:")
    print(f"- Train : {len(train_df)} gambar")
    print(f"- Val   : {len(val_df)} gambar")
    print(f"- Test  : {len(test_df)} gambar")
    print(f"File CSV & labels.json tersimpan di: {config.ARTIFACTS_DIR}")

if __name__ == "__main__":
    main()