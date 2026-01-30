# Airport Digital Signage: gRPC Video Streaming Architecture

This document outlines the design and implementation of the real-time video streaming system used in the AeroLink Digital Signage dashboard.

## 1. High-Level Architecture

The system follows a "Streaming Pipeline" approach to deliver low-latency video from static or live sources to the browser without using external embeds (like YouTube).

```mermaid
graph LR
    A[MP4 Video Source] --> B[FFmpeg Transcoder]
    B --> C[gRPC Stream Service]
    C --> D[gRPC-to-Socket Gateway]
    D --> E[React Frontend]
    E --> F[MSE / HTML5 Video]
```

## 2. Component Breakdown

### A. Backend: gRPC Streaming Server (`grpcServer.js`)
- **Role**: Serves as the high-performance media engine.
- **Workflow**:
    1. Receives a gRPC request specifying a video source (e.g., `grpc (1).mp4`).
    2. Spawns an FFmpeg process to transcode the file on-the-fly.
    3. Uses `-re` (read at native frame rate) and `-stream_loop -1` to simulate a continuous live broadcast.
    4. Outputs **Fragmented MP4 (fMP4)** via a pipe.
    5. Streams binary chunks (`Uint8Array`) back to the client via gRPC Server-side streaming.

### B. Gateway: gRPC-to-Browser Bridge (`grpcGateway.js`)
- **Role**: Bridges the gap between gRPC (Backend) and the Browser (Frontend).
- **Workflow**:
    1. Listens for Socket.io connections from the dashboard.
    2. Acting as a gRPC client, it initiates a stream for each requested tile.
    3. Forwards raw binary data chunks directly to the dashboard over WebSockets.

### C. Frontend: MSE Component (`StreamingVideo.jsx`)
- **Role**: Consumes binary data and renders it in real-time.
- **Workflow**:
    1. Uses **Media Source Extensions (MSE)** to create a managed buffer.
    2. Appends incoming binary chunks to a `SourceBuffer` using the `avc1.42E01E` codec (Baseline H.264).
    3. Implements auto-reconnect logic and "Live" status synchronization.

## 3. Performance Tuning
- **Zero Latency**: FFmpeg is tuned with `-tune zerolatency` and `-preset ultrafast`.
- **Memory Management**: The frontend automatically clears old buffer data every 30 seconds to prevent browser memory bloat.
- **Protocol**: Binary data transfer ensures minimal overhead compared to Base64 encoding.

## 4. How to Add New Streams
1. Place the MP4 file in the `/Videos` directory.
2. Update the `sections` array in `AirportDigitalSignage.jsx` with the new filename.
3. The system will automatically handle the transcoding and broadcast-style looping.
