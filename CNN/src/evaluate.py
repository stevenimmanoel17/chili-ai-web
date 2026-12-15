import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from PIL import Image
from pytorch_grad_cam import GradCAM
from pytorch_grad_cam.utils.image import show_cam_on_image
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
import torch
import config
from dataset import create_dataloaders, get_transforms
from model import ChiliCNNClassifier
from utils import load_json

def generate_gradcam_samples(model, test_csv_path, idx_to_label, num_samples=5):
    """Menghasilkan visualisasi Grad-CAM menggunakan blok konvolusi terakhir ResNet50."""
    df = pd.read_csv(test_csv_path)
    samples = df.groupby("label").first().reset_index().head(num_samples)
    _, eval_transform = get_transforms()

    # Menargetkan blok residual terakhir (layer4) pada arsitektur ResNet50
    target_layers = [model.backbone.layer4[-1]]
    cam = GradCAM(model=model, target_layers=target_layers)

    fig, axes = plt.subplots(1, len(samples), figsize=(4 * len(samples), 4))
    if len(samples) == 1:
        axes = [axes]

    for ax, (_, row) in zip(axes, samples.iterrows()):
        orig_img = Image.open(row["filepath"]).convert("RGB").resize((config.IMG_SIZE, config.IMG_SIZE))
        rgb_img = np.float32(orig_img) / 255.0
        input_tensor = eval_transform(orig_img).unsqueeze(0).to(config.DEVICE)

        grayscale_cam = cam(input_tensor=input_tensor, targets=None)[0, :]
        visualization = show_cam_on_image(rgb_img, grayscale_cam, use_rgb=True)

        true_name = idx_to_label[str(row["label"])]
        ax.imshow(visualization)
        ax.set_title(f"Kelas: {true_name}")
        ax.axis("off")

    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / "gradcam_samples.png", dpi=150)
    plt.close()

@torch.no_grad()
def main():
    idx_to_label = load_json(config.WEIGHTS_DIR / "labels.json")
    class_names = [idx_to_label[str(i)] for i in range(config.NUM_CLASSES)]

    _, _, test_loader = create_dataloaders()

    model = ChiliCNNClassifier(pretrained=False).to(config.DEVICE)
    best_weights = torch.load(config.WEIGHTS_DIR / "best_model.pth", map_location=config.DEVICE)
    model.load_state_dict(best_weights)
    model.eval()

    all_preds = []
    all_labels = []

    for images, labels in test_loader:
        images = images.to(config.DEVICE)
        outputs = model(images)
        preds = outputs.argmax(dim=1).cpu().numpy()

        all_preds.extend(preds)
        all_labels.extend(labels.numpy())

    # 1. Cetak dan simpan Classification Report
    report = classification_report(all_labels, all_preds, target_names=class_names, digits=4)
    print("\n=== HASIL EVALUASI TEST SET (ResNet50) ===")
    print(report)

    with open(config.LOGS_DIR / "classification_report.txt", "w", encoding="utf-8") as f:
        f.write(report)

    # 2. Gambar dan simpan Confusion Matrix
    cm = confusion_matrix(all_labels, all_preds)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", xticklabels=class_names, yticklabels=class_names)
    plt.xlabel("Prediksi Model")
    plt.ylabel("Label Sebenarnya")
    plt.title(f"Confusion Matrix ({config.MODEL_NAME} - {config.OPTIMIZER_NAME})")
    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / "confusion_matrix.png", dpi=150)
    plt.close()

    # 3. Hasilkan visualisasi Grad-CAM (memerlukan gradien aktif sementara)
    with torch.enable_grad():
        try:
            generate_gradcam_samples(model, config.SPLITS_DIR / "test.csv", idx_to_label)
            print(f"Grafik Confusion Matrix & Grad-CAM tersimpan di: {config.LOGS_DIR}")
        except Exception as e:
            print(f"[WARNING] Grad-CAM gagal dibuat: {e}")

if __name__ == "__main__":
    main()