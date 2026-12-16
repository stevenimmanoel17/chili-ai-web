import time
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import classification_report, confusion_matrix
import torch
import torch.nn as nn
from torchinfo import summary
import config
from dataset import create_dataloaders
from engine import train_one_epoch, validate_one_epoch
from model import ChiliCNNClassifier
from utils import load_json, save_json, seed_everything


def build_optimizer(params, lr: float):
    """Memilih optimizer RMSprop atau Adamax sesuai pengaturan di config.py."""
    opt_name = config.OPTIMIZER_NAME.lower()
    if opt_name == "rmsprop":
        return torch.optim.RMSprop(
            params, lr=lr, momentum=0.9, weight_decay=config.WEIGHT_DECAY
        )
    elif opt_name == "adamax":
        return torch.optim.Adamax(
            params, lr=lr, weight_decay=config.WEIGHT_DECAY
        )
    raise ValueError(f"Optimizer '{config.OPTIMIZER_NAME}' tidak didukung.")


def save_model_summary(model, title: str, filename: str):
    """Mencetak dan menyimpan ringkasan arsitektur serta jumlah parameter."""
    model_stats = summary(
        model,
        input_size=(config.BATCH_SIZE, 3, config.IMG_SIZE, config.IMG_SIZE),
        col_names=["input_size", "output_size", "num_params", "trainable"],
        device=config.DEVICE,
        verbose=0
    )
    summary_str = f"=== {title} ===\n{model_stats}"
    print(f"\n{summary_str}")

    with open(config.LOGS_DIR / filename, "w", encoding="utf-8") as f:
        f.write(summary_str)


def format_duration(seconds: float) -> str:
    mins, secs = divmod(seconds, 60)
    hours, mins = divmod(mins, 60)
    if hours > 0:
        return f"{int(hours)}j {int(mins)}m {secs:.2f}d"
    return f"{int(mins)}m {secs:.2f}d"


def plot_curves(history: dict, title_prefix: str, filename: str, finetune_start: int = None):
    """Menggambar grafik kurva loss dan accuracy."""
    epochs = range(1, len(history["train_loss"]) + 1)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(13, 5))

    ax1.plot(epochs, history["train_loss"], label="Train Loss")
    ax1.plot(epochs, history["val_loss"], label="Val Loss")
    if finetune_start and len(epochs) >= finetune_start:
        ax1.axvline(x=finetune_start, color="red", linestyle="--", label="Mulai Fine-Tuning")
    ax1.set_title(f"{title_prefix} - Loss")
    ax1.set_xlabel("Epoch")
    ax1.set_ylabel("Loss")
    ax1.legend()
    ax1.grid(True)

    ax2.plot(epochs, history["train_acc"], label="Train Acc")
    ax2.plot(epochs, history["val_acc"], label="Val Acc")
    if finetune_start and len(epochs) >= finetune_start:
        ax2.axvline(x=finetune_start, color="red", linestyle="--", label="Mulai Fine-Tuning")
    ax2.set_title(f"{title_prefix} - Accuracy")
    ax2.set_xlabel("Epoch")
    ax2.set_ylabel("Accuracy")
    ax2.legend()
    ax2.grid(True)

    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / filename, dpi=150)
    plt.close()


@torch.no_grad()
def evaluate_validation_set(model, val_loader, criterion):
    """Evaluasi akhir fine-tuning pada Validation Set."""
    idx_to_label = load_json(config.WEIGHTS_DIR / "labels.json")
    class_names = [idx_to_label[str(i)] for i in range(config.NUM_CLASSES)]

    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0
    all_preds = []
    all_labels = []

    for images, labels in val_loader:
        images = images.to(config.DEVICE)
        labels = labels.to(config.DEVICE)

        outputs = model(images)
        loss = criterion(outputs, labels)

        running_loss += loss.item() * images.size(0)
        preds = outputs.argmax(dim=1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)

        all_preds.extend(preds.cpu().numpy())
        all_labels.extend(labels.cpu().numpy())

    val_loss = running_loss / total
    val_acc = correct / total

    print("\n[INFO] Langkah 8: Evaluating on Validation Set (After Fine-tuning)")
    print(f"[INFO] Val Loss: {val_loss:.4f}")
    print(f"[INFO] Val Accuracy: {val_acc * 100:.2f}%\n")

    save_json(
        {"val_loss": round(val_loss, 4), "val_accuracy_percent": round(val_acc * 100, 2)},
        config.LOGS_DIR / "04_val_metrics_finetuning.json"
    )

    report = classification_report(all_labels, all_preds, target_names=class_names, digits=4)
    print("=== LANGKAH 10: CLASSIFICATION REPORT (VALIDATION SET) ===")
    print(report)

    with open(config.LOGS_DIR / "06_val_classification_report.txt", "w", encoding="utf-8") as f:
        f.write(f"Val Loss: {val_loss:.4f}\nVal Accuracy: {val_acc * 100:.2f}%\n\n{report}")

    cm = confusion_matrix(all_labels, all_preds)
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Greens", xticklabels=class_names, yticklabels=class_names)
    plt.xlabel("Prediksi Model")
    plt.ylabel("Label Sebenarnya")
    plt.title(f"Validation Confusion Matrix After Fine-Tuning (Acc: {val_acc * 100:.2f}%)")
    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / "06_val_confusion_matrix.png", dpi=150)
    plt.close()


def main():
    seed_everything(config.SEED)
    train_loader, val_loader, _ = create_dataloaders()
    steps_per_epoch = len(train_loader)

    # Model Gabungan Arsitektur ResNet50 & CNN
    model = ChiliCNNClassifier().to(config.DEVICE)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    scaler = torch.amp.GradScaler("cuda", enabled=(config.DEVICE == "cuda"))

    # Ringkasan Model Gabungan (Transfer Learning - Backbone Frozen)
    model.freeze_backbone()
    save_model_summary(
        model,
        title="RINGKASAN MODEL GABUNGAN (TRANSFER LEARNING - BACKBONE FROZEN)",
        filename="01_summary_transfer_learning.txt"
    )

    optimizer = build_optimizer(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=config.LR_HEAD
    )
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        optimizer, T_max=config.FREEZE_EPOCHS
    )

    best_val_loss = float("inf")
    patience_counter = 0
    best_model_path = config.WEIGHTS_DIR / "best_model.pth"

    history = {
        "train_loss": [], "val_loss": [],
        "train_acc": [], "val_acc": [],
        "epoch_time_sec": [], "sec_per_step": []
    }

    total_start_time = time.perf_counter()

    # Training Loop (Tahap 1 Transfer Learning -> Tahap 2 Fine-Tuning)
    for epoch in range(1, config.TOTAL_EPOCHS + 1):
        epoch_start_time = time.perf_counter()

        # Plot Akurasi & Loss Khusus Transfer Learning tepat setelah tahap 1 selesai
        if epoch == config.FREEZE_EPOCHS + 1:
            plot_curves(
                history,
                title_prefix="Langkah 4: Transfer Learning (Frozen Backbone)",
                filename="02_curves_transfer_learning.png"
            )

            # Fine Tuning Model (Membuka seluruh lapisan ResNet50)
            print(f"\n[INFO] Langkah 5 (Epoch {epoch}): Membuka freeze backbone ResNet50 untuk Fine-Tuning...")
            model.unfreeze_all()

            # Ringkasan Arsitektur Setelah Fine-Tuning dengan Learning Rate Kecil
            save_model_summary(
                model,
                title=f"LANGKAH 6: RINGKASAN ARSITEKTUR SETELAH FINE-TUNING (LR={config.LR_FINETUNE})",
                filename="03_summary_finetuning.txt"
            )

            optimizer = build_optimizer(model.parameters(), lr=config.LR_FINETUNE)
            remaining_epochs = config.TOTAL_EPOCHS - config.FREEZE_EPOCHS
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
                optimizer, T_max=remaining_epochs
            )

        train_start = time.perf_counter()
        train_loss, train_acc = train_one_epoch(
            model, train_loader, criterion, optimizer, scaler, config.DEVICE
        )
        if config.DEVICE == "cuda":
            torch.cuda.synchronize()
        train_elapsed = time.perf_counter() - train_start

        val_loss, val_acc = validate_one_epoch(
            model, val_loader, criterion, config.DEVICE
        )
        if config.DEVICE == "cuda":
            torch.cuda.synchronize()

        scheduler.step()

        epoch_elapsed = time.perf_counter() - epoch_start_time
        sec_per_step = train_elapsed / steps_per_epoch

        history["train_loss"].append(train_loss)
        history["val_loss"].append(val_loss)
        history["train_acc"].append(train_acc)
        history["val_acc"].append(val_acc)
        history["epoch_time_sec"].append(round(epoch_elapsed, 3))
        history["sec_per_step"].append(round(sec_per_step, 4))

        phase_tag = "TL" if epoch <= config.FREEZE_EPOCHS else "FT"
        print(
            f"[{phase_tag}] Epoch [{epoch:02d}/{config.TOTAL_EPOCHS:02d}] | "
            f"Waktu: {epoch_elapsed:.2f}s ({sec_per_step:.3f}s/step) | "
            f"Train Loss: {train_loss:.4f} Acc: {train_acc:.4f} | "
            f"Val Loss: {val_loss:.4f} Acc: {val_acc:.4f}"
        )

        if val_loss < best_val_loss:
            best_val_loss = val_loss
            patience_counter = 0
            torch.save(model.state_dict(), best_model_path)
            print(f"  --> Rekor baru! Bobot model disimpan ke {best_model_path}")
        else:
            patience_counter += 1
            if patience_counter >= config.EARLY_STOPPING_PATIENCE and epoch > config.FREEZE_EPOCHS:
                print(
                    f"\n[EARLY STOPPING] Tidak ada peningkatan Val Loss selama "
                    f"{config.EARLY_STOPPING_PATIENCE} epoch berturut-turut."
                )
                break

    total_elapsed = time.perf_counter() - total_start_time
    avg_sec_per_step = sum(history["sec_per_step"]) / len(history["sec_per_step"])

    history["summary_timing"] = {
        "total_epochs_run": len(history["train_loss"]),
        "steps_per_epoch": steps_per_epoch,
        "total_training_time_sec": round(total_elapsed, 2),
        "total_training_time_formatted": format_duration(total_elapsed),
        "average_sec_per_step": round(avg_sec_per_step, 4)
    }

    save_json(history, config.LOGS_DIR / "history.json")

    # Plot Akurasi & Loss Gabungan (dengan garis batas vertikal transisi Fine-Tuning)
    plot_curves(
        history,
        title_prefix="Gabungan (Transfer Learning + Fine-Tuning)",
        filename="05_curves_combined.png",
        finetune_start=config.FREEZE_EPOCHS + 1
    )

    # Memuat bobot terbaik untuk Langkah 8 & 10
    model.load_state_dict(torch.load(best_model_path, map_location=config.DEVICE))
    evaluate_validation_set(model, val_loader, criterion)

    print("\n=== RINGKASAN WAKTU & PERFORMA TRAINING ===")
    print(f"- Total Epoch Dijalankan : {len(history['train_loss'])} / {config.TOTAL_EPOCHS}")
    print(f"- Total Waktu Training   : {format_duration(total_elapsed)} ({total_elapsed:.2f} detik)")
    print(f"- Rata-rata Kecepatan    : {avg_sec_per_step:.4f} second/step ({steps_per_epoch} steps/epoch)")
    print(f"- Val Loss Terbaik       : {best_val_loss:.4f}")


if __name__ == "__main__":
    main()