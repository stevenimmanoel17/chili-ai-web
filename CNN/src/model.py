import timm
import torch.nn as nn
import config

class ChiliCNNClassifier(nn.Module):
    def __init__(self, model_name: str = config.MODEL_NAME, num_classes: int = config.NUM_CLASSES, pretrained: bool = True):
        super().__init__()
        # Memuat backbone pre-trained ImageNet dengan classifier head baru sejumlah num_classes
        self.model = timm.create_model(
            model_name,
            pretrained=pretrained,
            num_classes=num_classes,
            drop_rate=0.3
        )

    def freeze_backbone(self):
        """Membekukan seluruh lapisan kecuali classifier head."""
        for name, param in self.model.named_parameters():
            if "head" not in name and "fc" not in name and "classifier" not in name:
                param.requires_grad = False

    def unfreeze_all(self):
        """Membuka seluruh lapisan untuk fine-tuning menyeluruh."""
        for param in self.model.parameters():
            param.requires_grad = True

    def forward(self, x):
        return self.model(x)