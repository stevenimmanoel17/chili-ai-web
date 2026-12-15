import pandas as pd
from PIL import Image
import torch
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from torchvision.transforms import InterpolationMode
import config

def get_transforms():
    """
    Pipeline pra-pemrosesan dan augmentasi data yang disesuaikan dari parameter:
    - rotation_range=30
    - width_shift_range=0.2, height_shift_range=0.3
    - shear_range=0.2 (~11.5 derajat)
    - zoom_range=0.2 (scale 0.8 - 1.2)
    - horizontal_flip=True
    - brightness_range=[0.9, 1.1]
    """
    train_transform = transforms.Compose([
        transforms.Resize((config.IMG_SIZE, config.IMG_SIZE)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomAffine(
            degrees=30,
            translate=(0.2, 0.3),
            scale=(0.8, 1.2),
            shear=11.5,
            interpolation=InterpolationMode.BILINEAR
        ),
        transforms.ColorJitter(brightness=(0.9, 1.1)),
        transforms.ToTensor(),  # Otomatis melakukan rescale 1./255
        transforms.Normalize(mean=config.IMAGENET_MEAN, std=config.IMAGENET_STD),
    ])

    # Validation dan Test set tidak boleh menggunakan augmentasi acak
    eval_transform = transforms.Compose([
        transforms.Resize((config.IMG_SIZE, config.IMG_SIZE)),
        transforms.ToTensor(),  # Otomatis melakukan rescale 1./255
        transforms.Normalize(mean=config.IMAGENET_MEAN, std=config.IMAGENET_STD),
    ])

    return train_transform, eval_transform

class ChiliDiseaseDataset(Dataset):
    def __init__(self, csv_file, transform=None):
        self.df = pd.read_csv(csv_file)
        self.transform = transform

    def __len__(self):
        return len(self.df)

    def __getitem__(self, idx):
        row = self.df.iloc[idx]
        image = Image.open(row["filepath"]).convert("RGB")
        label = int(row["label"])

        if self.transform:
            image = self.transform(image)

        return image, torch.tensor(label, dtype=torch.long)

def create_dataloaders():
    """Membuat DataLoader untuk train, validation, dan test set."""
    train_transform, eval_transform = get_transforms()

    train_dataset = ChiliDiseaseDataset(config.SPLITS_DIR / "train.csv", transform=train_transform)
    val_dataset = ChiliDiseaseDataset(config.SPLITS_DIR / "val.csv", transform=eval_transform)
    test_dataset = ChiliDiseaseDataset(config.SPLITS_DIR / "test.csv", transform=eval_transform)

    pin_mem = config.DEVICE == "cuda"

    train_loader = DataLoader(
        train_dataset,
        batch_size=config.BATCH_SIZE,
        shuffle=True,
        num_workers=config.NUM_WORKERS,
        pin_memory=pin_mem,
        drop_last=True
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=config.BATCH_SIZE,
        shuffle=False,
        num_workers=config.NUM_WORKERS,
        pin_memory=pin_mem
    )
    test_loader = DataLoader(
        test_dataset,
        batch_size=config.BATCH_SIZE,
        shuffle=False,
        num_workers=config.NUM_WORKERS,
        pin_memory=pin_mem
    )

    return train_loader, val_loader, test_loader