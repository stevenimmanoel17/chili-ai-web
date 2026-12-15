import matplotlib.pyplot as plt
import torch
import torch.nn as nn
import config
from dataset import create_dataloaders
from engine import train_one_epoch, validate_one_epoch
from model import ChiliCNNClassifier
from utils import save_json, seed_everything

def plot_training_history(history: dict):
    """Menyimpan grafik kurva loss dan accuracy ke folder logs."""
    epochs = range(1, len(history["train_loss"]) + 1)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))

    ax1.plot(epochs, history["train_loss"], label="Train Loss")
    ax1.plot(epochs, history["val_loss"], label="Val Loss")
    ax1.set_title("Training vs Validation Loss")
    ax1.set_xlabel("Epoch")
    ax1.set_ylabel("Loss")
    ax1.legend()
    ax1.grid(True)

    ax2.plot(epochs, history["train_acc"], label="Train Acc")
    ax2.plot(epochs, history["val_acc"], label="Val Acc")
    ax2.set_title("Training vs Validation Accuracy")
    ax2.set_xlabel("Epoch")
    ax2.set_ylabel("Accuracy")
    ax2.legend()
    ax2.grid(True)

    plt.tight_layout()
    plt.savefig(config.LOGS_DIR / "training_curves.png", dpi=150)
    plt.close()

def main():
    seed_everything(config.SEED)
    print(f"Memulai training menggunakan device: {config.DEVICE} | Arsitektur: {config.MODEL_NAME}")

    train_loader, val_loader, _ = create_dataloaders()
    model = ChiliCNNClassifier().to(config.DEVICE)

    # Label smoothing membantu mencegah overfitting pada dataset ukuran kecil-menengah
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    scaler = torch.amp.GradScaler("cuda", enabled=(config.DEVICE == "cuda"))

    # Tahap 1: Bekukan backbone, latih classifier head saja
    model.freeze_backbone()
    optimizer = torch.optim.AdamW(
        filter(lambda p: p.requires_grad, model.parameters()),
        lr=config.LR_HEAD,
        weight_decay=config.WEIGHT_DECAY
    )
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=config.FREEZE_EPOCHS)

    best_val_loss = float("inf")
    patience_counter = 0
    best_model_path = config.WEIGHTS_DIR / "best_model.pth"

    history = {"train_loss": [], "val_loss": [], "train_acc": [], "val_acc": []}

    for epoch in range(1, config.TOTAL_EPOCHS + 1):
        # Transisi ke Tahap 2: Buka seluruh backbone untuk fine-tuning
        if epoch == config.FREEZE_EPOCHS + 1:
            print(f"\n[INFO] Epoch {epoch}: Membuka freeze backbone untuk fine-tuning penuh...")
            model.unfreeze_all()
            optimizer = torch.optim.AdamW(
                model.parameters(),
                lr=config.LR_FINETUNE,
                weight_decay=config.WEIGHT_DECAY
            )
            remaining_epochs = config.TOTAL_EPOCHS - config.FREEZE_EPOCHS
            scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=remaining_epochs)

        train_loss, train_acc = train_one_epoch(
            model, train_loader, criterion, optimizer, scaler, config.DEVICE
        )
        val_loss, val_acc = validate_one_epoch(
            model, val_loader, criterion, config.DEVICE
        )
        scheduler.step()

        history["train_loss"].append(train_loss)
        history["val_loss"].append(val_loss)
        history["train_acc"].append(train_acc)
        history["val_acc"].append(val_acc)

        print(
            f"Epoch [{epoch:02d}/{config.TOTAL_EPOCHS:02d}] | "
            f"Train Loss: {train_loss:.4f} Acc: {train_acc:.4f} | "
            f"Val Loss: {val_loss:.4f} Acc: {val_acc:.4f}"
        )

        # Simpan bobot terbaik berdasarkan Val Loss terendah
        if val_loss < best_val_loss:
            best_val_loss = val_loss
            patience_counter = 0
            torch.save(model.state_dict(), best_model_path)
            print(f"  --> Rekor baru! Model disimpan ke {best_model_path}")
        else:
            patience_counter += 1
            if patience_counter >= config.EARLY_STOPPING_PATIENCE and epoch > config.FREEZE_EPOCHS:
                print(f"\n[EARLY STOPPING] Tidak ada peningkatan Val Loss selama {config.EARLY_STOPPING_PATIENCE} epoch.")
                break

    save_json(history, config.LOGS_DIR / "history.json")
    plot_training_history(history)
    print(f"\nTraining selesai. Val Loss terbaik: {best_val_loss:.4f}")

if __name__ == "__main__":
    main()