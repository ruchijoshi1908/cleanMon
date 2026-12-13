"""Thread-safe lazy OpenVINO model loader with CPU fallback."""

import json
import logging
import threading
from pathlib import Path

import numpy as np
import openvino as ov

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)


class OpenVINOModelLoader:
    """Loads, compiles, and caches the OpenVINO IR model."""

    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()
        self._lock = threading.Lock()
        self._core: ov.Core | None = None
        self._compiled_model: ov.CompiledModel | None = None
        self._labels: dict[int, str] = {}
        self._input_height: int = 640
        self._input_width: int = 640
        self._actual_device: str | None = None
        self._available_devices: list[str] = []
        self._model_size_bytes: int = 0
        self._ready: bool = False
        self._last_error: str | None = None

    @property
    def is_ready(self) -> bool:
        return self._ready

    @property
    def actual_device(self) -> str | None:
        return self._actual_device

    @property
    def available_devices(self) -> list[str]:
        return self._available_devices

    @property
    def labels(self) -> dict[int, str]:
        return self._labels

    @property
    def input_shape(self) -> tuple[int, int]:
        return self._input_height, self._input_width

    @property
    def model_size_bytes(self) -> int:
        return self._model_size_bytes

    @property
    def last_error(self) -> str | None:
        return self._last_error

    def _resolve_model_xml(self) -> Path:
        configured = self._settings.AI_MODEL_PATH.strip()
        if configured:
            p = Path(configured)
            return p if p.is_file() else p / "model.xml"
        return Path(__file__).resolve().parent.parent.parent / "models" / "openvino" / "model.xml"

    def initialize(self) -> bool:
        """Load, compile, and run a warm-up check on the OpenVINO model."""
        if self._ready and self._compiled_model is not None:
            return True

        with self._lock:
            if self._ready and self._compiled_model is not None:
                return True

            if not self._settings.AI_ENABLED:
                self._last_error = "AI_ENABLED is false."
                self._ready = False
                return False

            xml_path = self._resolve_model_xml()
            bin_path = xml_path.with_suffix(".bin")
            if not xml_path.exists() or not bin_path.exists():
                self._last_error = f"OpenVINO model files not found at {xml_path}."
                logger.warning(self._last_error)
                self._ready = False
                return False

            try:
                self._core = ov.Core()
                self._available_devices = list(self._core.available_devices)
                ov_model = self._core.read_model(model=str(xml_path))

                input_shape = ov_model.input(0).partial_shape
                if len(input_shape) == 4:
                    h_dim = input_shape[2]
                    w_dim = input_shape[3]
                    if h_dim.is_static and w_dim.is_static:
                        self._input_height = int(h_dim.get_length())
                        self._input_width = int(w_dim.get_length())

                requested_device = self._settings.AI_DEVICE.strip().upper() or "CPU"
                target_device = (
                    requested_device if requested_device in self._available_devices else "CPU"
                )
                try:
                    self._compiled_model = self._core.compile_model(ov_model, target_device)
                    self._actual_device = target_device
                except Exception as exc:  # noqa: BLE001
                    logger.warning(
                        "Failed to compile on %s (%s); falling back to CPU.",
                        target_device,
                        type(exc).__name__,
                    )
                    self._compiled_model = self._core.compile_model(ov_model, "CPU")
                    self._actual_device = "CPU"

                labels_path = xml_path.parent.parent / "labels.json"
                if labels_path.exists():
                    raw_labels = json.loads(labels_path.read_text(encoding="utf-8"))
                    self._labels = {int(k): str(v) for k, v in raw_labels.items()}

                self._model_size_bytes = xml_path.stat().st_size + bin_path.stat().st_size

                # Warm-up inference check
                dummy = np.zeros((1, 3, self._input_height, self._input_width), dtype=np.float32)
                self._compiled_model([dummy])

                self._ready = True
                self._last_error = None
                logger.info(
                    "OpenVINO model ready on %s (%dx%d, %.2f MB).",
                    self._actual_device,
                    self._input_width,
                    self._input_height,
                    self._model_size_bytes / (1024 * 1024),
                )
                return True
            except Exception as exc:  # noqa: BLE001
                self._last_error = f"OpenVINO initialization failed: {type(exc).__name__}"
                logger.error(self._last_error)
                self._ready = False
                return False

    def infer(self, input_tensor: np.ndarray) -> np.ndarray:
        """Execute synchronous OpenVINO inference and return the first output tensor."""
        if not self._ready or self._compiled_model is None:
            raise RuntimeError(self._last_error or "OpenVINO model is not ready.")
        result = self._compiled_model([input_tensor])
        output_layer = self._compiled_model.output(0)
        return np.asarray(result[output_layer])


_model_loader: OpenVINOModelLoader | None = None


def get_model_loader() -> OpenVINOModelLoader:
    """Return singleton OpenVINOModelLoader."""
    global _model_loader
    if _model_loader is None:
        _model_loader = OpenVINOModelLoader()
    return _model_loader
