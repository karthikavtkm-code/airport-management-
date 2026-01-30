const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '..', 'proto', 'stream.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const signageProto = grpc.loadPackageDefinition(packageDefinition).signage;
const client = new signageProto.StreamService('localhost:50051', grpc.credentials.createInsecure());

// Simple Stream Manager to multiplex gRPC streams
const activeStreams = new Map();

function setupSignageGateway(io) {
    const signageNamespace = io.of('/digital-signage');

    signageNamespace.on('connection', (socket) => {
        console.log(`[Gateway] Screen connected: ${socket.id}`);

        socket.on('start_stream', (request) => {
            const streamId = request.video_url || 'default';
            console.log(`[Gateway] Client ${socket.id} joining stream: ${streamId}`);

            // Join the room for this stream
            socket.join(streamId);

            if (!activeStreams.has(streamId)) {
                console.log(`[Gateway] Creating new gRPC broadcast for: ${streamId}`);

                const gRPCStream = client.getVideoStream({
                    video_url: request.video_url,
                    width: request.width || 640,
                    height: request.height || 360
                });

                const streamState = {
                    call: gRPCStream,
                    clients: new Set([socket.id]),
                    lastChunkTime: Date.now()
                };

                activeStreams.set(streamId, streamState);

                gRPCStream.on('data', (chunk) => {
                    streamState.lastChunkTime = Date.now();
                    // Broadcast chunk to all clients in the room
                    signageNamespace.to(streamId).emit('video_chunk', {
                        streamId,
                        data: chunk.data
                    });
                });

                gRPCStream.on('error', (err) => {
                    console.error(`[Gateway] gRPC Stream Error for ${streamId}: ${err.message}`);
                    signageNamespace.to(streamId).emit('stream_error', { message: err.message });
                    activeStreams.delete(streamId);
                });

                gRPCStream.on('end', () => {
                    console.log(`[Gateway] gRPC Stream Ended for ${streamId}`);
                    signageNamespace.to(streamId).emit('stream_ended');
                    activeStreams.delete(streamId);
                });
            } else {
                activeStreams.get(streamId).clients.add(socket.id);
            }
        });

        socket.on('stop_stream', (request) => {
            const streamId = request.video_url || 'default';
            socket.leave(streamId);

            const state = activeStreams.get(streamId);
            if (state) {
                state.clients.delete(socket.id);
                if (state.clients.size === 0) {
                    console.log(`[Gateway] No more clients for ${streamId}, closing gRPC`);
                    state.call.cancel();
                    activeStreams.delete(streamId);
                }
            }
        });

        socket.on('disconnect', () => {
            console.log(`[Gateway] Screen disconnected: ${socket.id}`);
            activeStreams.forEach((state, streamId) => {
                if (state.clients.has(socket.id)) {
                    state.clients.delete(socket.id);
                    if (state.clients.size === 0) {
                        state.call.cancel();
                        activeStreams.delete(streamId);
                    }
                }
            });
        });
    });

    // Heartbeat to clear stale streams every 10 seconds
    setInterval(() => {
        const now = Date.now();
        activeStreams.forEach((state, streamId) => {
            if (now - state.lastChunkTime > 5000) {
                console.warn(`[Gateway] Stream ${streamId} stalled. Cleaning up.`);
                state.call.cancel();
                activeStreams.delete(streamId);
            }
        });
    }, 10000);
}

module.exports = { setupSignageGateway };
