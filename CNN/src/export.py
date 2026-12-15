import onnx
import onnxruntime as ort
import numpy as np
import torch
import config
from model import ChiliCNNClassifier

def main():
    model = ChiliCNNClassifier(pretrained=False).to("cpu")
    weights_path = config.WEIGHTS_DIR / "best_model.pth"
    model.load_state_dict(torch.load(weights_path, map_location="cpu"))
    model.eval()

    dummy_input = torch.randn(1, 3, config.IMG_SIZE, config.IMG_SIZE, device="cpu")
    onnx_path = config.WEIGHTS_DIR / "model.onnx"

    torch.onnx.export(
        model,
        dummy_input,
        str(onnx_path),
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=["input"],
        output_names=["logits"],
        dynamic_axes={"input": {0: "batch_size"}, "logits": {0: "batch_size"}}
    )

    # Verifikasi integritas struktur grafik ONNX
    onnx_model = onnx.load(str(onnx_path))
    onnx.checker.check_model(onnx_model)

    # Uji konsistensi output numerik antara PyTorch dan ONNX Runtime
    with torch.no_grad():
        torch_out = model(dummy_input).numpy()

    ort_session = ort.InferenceSession(str(onnx_path))
    ort_out = ort_session.run(None, {"input": dummy_input.numpy()})[0]

    np.testing.assert_allclose(torch_out, ort_out, rtol=1e-3, atol=1e-5)
    print(f"[SUKSES] Model berhasil diekspor dan terverifikasi identik ke: {onnx_path}")

if __name__ == "__main__":
    main()