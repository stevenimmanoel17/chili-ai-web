import time
import matplotlib.pyplot as plt
import torch
import torch.nn as nn
from torchinfo import summary
import config
from dataset import create_dataloaders
from engine import train_one_epoch, validate_one_epoch
from model import ChiliCNNClassifier
from utils import save_json, seed_everything


def build_optimizer(params, lr: float):
    """Memilih optimizer RMSprop atau Adamax sesuai pengaturan di config.py."""
    opt_name = config.OPTIMIZER_NAME.lower()
    if opt_name == "rmsprop":
        return torch.optim.RMSprop(
            params,
            lr=lr,
            momentum=0.9,
            weight_decay=config.WEIGHT_DECAY
        )
    elif opt_name == "adamax":
        return torch.optim.Adamax(
            params,
            lr=lr,
            weight_decay=config.WEIGHT_DECAY
        )
    else:
        raise ValueError(
            f"Optimizer '{config.OPTIMIZER_NAME}' tidak didukung. Pilih 'RMSprop' atau 'Adamax'."
        )


def save_model_summary(model):
    """Mencetak dan menyimpan ringkasan arsitektur serta jumlah parameter model."""
    model_stats = summary(
        model,
        input_size=(config.BATCH_SIZE, 3, config.IMG_SIZE, config.IMG_SIZE),
        col_names=["input_size", "output_size", "num_params", "trainable"],
        device=config.DEVICE,
        verbose=0
    )
    summary_str = str(model_stats)
    print("\n=== RINGKASAN ARSITEKTUR MODEL ===")
    print(summary_str)

    with open(config.LOGS_DIR / "model_summary.txt", "w", encoding="utf-8") as f:
        f.write(summary_str)


def format_duration(seconds: float) -> str:
    """Mengubah detik menjadi format jam, menit, dan detik yang mudah dibaca."""
    mins, secs = divmod(seconds, 60)
    hours, mins = divmod(mins, 60)
    if hours > 0:
        return f"{int(hours)}j {int(mins)}m {secs:.2f}d"
    return f"{int(mins)}m {secs:.2f}d"


def plot_training_history(history: dict):
    """Menyimpan grafik kurva loss dan accuracy ke folder logs."""
    epochs = range(1, len(history["train_loss"]) + 1)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))

    ax1.plot(epochs, history["train_loss"], label="Train Loss")
    ax1.plot(epochs, history["val_loss"], label="Val Loss")
    ax1.set_title(f"Loss ({config.MODEL_NAME} + {config.OPTIMIZER_NAME})")
    ax1.set_xlabel("Epoch")
    ax1.set_ylabel("Loss")
    ax1.legend()
    ax1.grid(True)

    ax2.plot(epochs, history["train_acc"], label="Train Acc")
    ax2.plot(epochs, history["val_acc"], label="Val Acc")
    ax2.set_title(f"Accuracy ({config.MODEL_NAME} + {config.OPTIMIZER_NAME})")
    ax2.set_xlabel("Epoch")
    ax2.set_ylabel("Accuracy")
    ax2.legend()
    ax2.grid(True)

    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / "training_curves.png", dpi=150)
    plt.close()


def main():
    seed_everything(config.SEED)
    train_loader, val_loader, _ = create_dataloaders()
    steps_per_epoch = len(train_loader)

    print(
        f"Memulai training | Device: {config.DEVICE} | "
        f"Model: {config.MODEL_NAME} (Head {config.HIDDEN_DIM}) | "
        f"Optimizer: {config.OPTIMIZER_NAME} | Batch: {config.BATCH_SIZE} "
        f"({steps_per_epoch} steps/epoch)"
    )

    model = ChiliCNNClassifier().to(config.DEVICE)

    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    scaler = torch.amp.GradScaler("cuda", enabled=(config.DEVICE == "cuda"))

    # Tahap 1: Bekukan backbone ResNet50, latih classifier head (2048 -> 1024 -> 5)
    model.freeze_backbone()
    save_model_summary(model)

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
        "train_loss": [],
        "val_loss": [],
        "train_acc": [],
        "val_acc": [],
        "epoch_time_sec": [],
        "sec_per_step": []
    }

    total_start_time = time.perf_counter()

    for epoch in range(1, config.TOTAL_EPOCHS + 1):
        epoch_start_time = time.perf_counter()

        # Transisi ke Tahap 2: Buka seluruh lapisan ResNet50 untuk fine-tuning penuh
        if epoch == config.FREEZE_EPOCHS + 1:
            print(f"\n[INFO] Epoch {epoch}: Membuka freeze backbone ResNet50 untuk fine-tuning penuh...")
            model.unfreeze_all()
            optimizer = build_optimizer(
                model.parameters(),
                lr=config.LR_FINETUNE
            )
            remaining_epochs = config.TOTAL_EPOCHS - config.FREEZE_EPOCHS
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
                optimizer, T_max=remaining_epochs
            )

        # Hitung waktu khusus fase training untuk akurasi sec/step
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

        print(
            f"Epoch [{epoch:02d}/{config.TOTAL_EPOCHS:02d}] | "
            f"Waktu: {epoch_elapsed:.2f}s ({sec_per_step:.3f}s/step) | "
            f"Train Loss: {train_loss:.4f} Acc: {train_acc:.4f} | "
            f"Val Loss: {val_loss:.4f} Acc: {val_acc:.4f}"
        )

        # Simpan bobot terbaik berdasarkan Val Loss terendah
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
    plot_training_history(history)

    print("\n=== RINGKASAN WAKTU & PERFORMA TRAINING ===")
    print(f"- Total Epoch Dijalankan : {len(history['train_loss'])} / {config.TOTAL_EPOCHS}")
    print(f"- Total Waktu Training   : {format_duration(total_elapsed)} ({total_elapsed:.2f} detik)")
    print(f"- Rata-rata Kecepatan    : {avg_sec_per_step:.4f} second/step ({steps_per_epoch} steps/epoch)")
    print(f"- Val Loss Terbaik       : {best_val_loss:.4f}")


if __name__ == "__main__":
    main()