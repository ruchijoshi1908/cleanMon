"""YOLOv8 OpenVINO output parsing, NMS, coordinate mapping, and coverage estimation."""

from dataclasses import dataclass

import cv2
import numpy as np


@dataclass
class RawDetection:
    class_id: int
    class_name: str
    confidence: float
    x1: float
    y1: float
    x2: float
    y2: float


def postprocess_yolo_output(
    output_tensor: np.ndarray,
    labels: dict[int, str],
    orig_width: int,
    orig_height: int,
    scale: float,
    pad_x: int,
    pad_y: int,
    conf_threshold: float = 0.25,
    iou_threshold: float = 0.45,
) -> list[RawDetection]:
    """Parse YOLOv8 output tensor (1, 4+C, N), apply NMS, and map boxes to original coords."""
    preds = np.squeeze(output_tensor, axis=0)
    if preds.ndim != 2:
        return []
    # YOLOv8 exports (4 + num_classes, num_anchors); transpose to (num_anchors, 4 + num_classes)
    if preds.shape[0] < preds.shape[1]:
        preds = preds.T

    if preds.shape[1] <= 4:
        return []

    boxes_xywh = preds[:, :4]
    class_scores = preds[:, 4:]

    class_ids = np.argmax(class_scores, axis=1)
    confidences = np.max(class_scores, axis=1)

    mask = confidences >= conf_threshold
    if not np.any(mask):
        return []

    boxes_xywh = boxes_xywh[mask]
    class_ids = class_ids[mask]
    confidences = confidences[mask]

    # Convert cx, cy, w, h -> x1, y1, w, h for cv2.dnn.NMSBoxes
    x1 = boxes_xywh[:, 0] - boxes_xywh[:, 2] / 2.0
    y1 = boxes_xywh[:, 1] - boxes_xywh[:, 3] / 2.0
    w = boxes_xywh[:, 2]
    h = boxes_xywh[:, 3]

    nms_boxes = np.stack([x1, y1, w, h], axis=1).tolist()
    indices = cv2.dnn.NMSBoxes(
        nms_boxes,
        confidences.tolist(),
        score_threshold=conf_threshold,
        nms_threshold=iou_threshold,
    )
    if len(indices) == 0:
        return []

    results: list[RawDetection] = []
    for idx in np.array(indices).flatten():
        bx1 = (x1[idx] - pad_x) / scale
        by1 = (y1[idx] - pad_y) / scale
        bx2 = (x1[idx] + w[idx] - pad_x) / scale
        by2 = (y1[idx] + h[idx] - pad_y) / scale

        cx1 = float(max(0.0, min(orig_width, bx1)))
        cy1 = float(max(0.0, min(orig_height, by1)))
        cx2 = float(max(0.0, min(orig_width, bx2)))
        cy2 = float(max(0.0, min(orig_height, by2)))

        if cx2 <= cx1 or cy2 <= cy1:
            continue

        cid = int(class_ids[idx])
        cname = labels.get(cid, f"class_{cid}")
        results.append(
            RawDetection(
                class_id=cid,
                class_name=cname,
                confidence=float(confidences[idx]),
                x1=round(cx1, 2),
                y1=round(cy1, 2),
                x2=round(cx2, 2),
                y2=round(cy2, 2),
            )
        )
    return results


def estimate_bbox_coverage_percent(
    detections: list[RawDetection],
    orig_width: int,
    orig_height: int,
) -> float:
    """Approximate visible waste coverage (%) using union of bounding boxes."""
    if not detections or orig_width <= 0 or orig_height <= 0:
        return 0.0

    grid_w, grid_h = 256, 256
    mask = np.zeros((grid_h, grid_w), dtype=np.uint8)
    for d in detections:
        gx1 = max(0, min(grid_w, int(d.x1 / orig_width * grid_w)))
        gy1 = max(0, min(grid_h, int(d.y1 / orig_height * grid_h)))
        gx2 = max(0, min(grid_w, int(d.x2 / orig_width * grid_w)))
        gy2 = max(0, min(grid_h, int(d.y2 / orig_height * grid_h)))
        if gx2 > gx1 and gy2 > gy1:
            mask[gy1:gy2, gx1:gx2] = 1

    coverage = float(np.mean(mask) * 100.0)
    return round(min(100.0, max(0.0, coverage)), 2)
