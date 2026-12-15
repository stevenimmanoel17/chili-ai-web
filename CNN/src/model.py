import timm
import torch.nn as nn
import config

class ChiliCNNClassifier(nn.Module):
    def __init__(
        self,
        model_name: str = config.MODEL_NAME,
        num_classes: int = config.NUM_CLASSES,
        hidden_dim: int = config.HIDDEN_DIM,
        pretrained: bool = True
    ):
        super().__init__()
        # Memuat ResNet50 tanpa classifier bawaan (output fitur = 2048)
        self.backbone = timm.create_model(
            model_name,
            pretrained=pretrained,
            num_classes=0
        )
        in_features = self.backbone.num_features  # 2048 untuk ResNet50

        # Custom Classifier Head dengan lapisan tersembunyi 1024
        self.classifier = nn.Sequential(
            nn.Dropout(p=0.4),
            nn.Linear(in_features, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(inplace=True),
            nn.Dropout(p=0.3),
            nn.Linear(hidden_dim, num_classes)
        )

    def freeze_backbone(self):
        """Membekukan seluruh lapisan ResNet50, hanya melatih head 1024 -> 5."""
        for param in self.backbone.parameters():
            param.requires_grad = False
        for param in self.classifier.parameters():
            param.requires_grad = True

    def unfreeze_all(self):
        """Membuka seluruh lapisan ResNet50 untuk fine-tuning penuh."""
        for param in self.backbone.parameters():
            param.requires_grad = True
        for param in self.classifier.parameters():
            param.requires_grad = True

    def forward(self, x):
        features = self.backbone(x)
        logits = self.classifier(features)
        return logits