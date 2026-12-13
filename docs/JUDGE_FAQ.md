# CleanMon GO — Judge Technical FAQ

1. **Why is CleanMon GO different from existing garbage reporting apps?**  
   In ordinary games, defeating a monster changes the virtual world. In CleanMon GO, defeating a monster requires verified real-world cleanup and improves the physical environment.
2. **Where does AI inference execute?**  
   Locally on the Intel Core Ultra 7 155H Windows laptop using Intel OpenVINO `2026.5.1` (`CPU` execution device). No images are sent to cloud AI APIs.
3. **Which AI model is used?**  
   `kendrickfff/waste-classification-yolov8-ken` (`yolov8n-waste-12cls-best.pt`, CC-BY-4.0), converted to OpenVINO IR FP16 (`49.06 MB`).
4. **What are the measured OpenVINO latencies?**  
   Isolated CPU benchmark (30 runs after 5 warm-up): mean `178.16 ms`, median `176.55 ms`, P95 `193.97 ms`. Live end-to-end `/api/ai/detect` inference: `782.57 ms` (includes preprocessing, inference, postprocessing, and Supabase persistence).
5. **Does CleanMon GO automatically submit government complaints?**  
   No. Complaints remain in `draft` status for user review and copy/sharing; we never fabricate government submissions or acknowledgements.
6. **How is citizen privacy protected?**  
   EXIF metadata is stripped before storage, evidence images are stored in a private Supabase bucket (`evidence-images`) with RLS, and hazardous waste (`Toxigon`) is strictly remote-report-only.
