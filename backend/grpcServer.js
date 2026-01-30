const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

const PROTO_PATH = path.join(__dirname, 'proto', 'stream.proto');
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
});

const signageProto = grpc.loadPackageDefinition(packageDefinition).signage;

function getVideoStream(call) {
    const { video_url, width, height } = call.request;
    console.log(`[gRPC] Streaming requested for: ${video_url}`);

    let source;
    if (video_url && (video_url.startsWith('http') || video_url.startsWith('rtsp'))) {
        source = video_url;
    } else {
        source = path.join(__dirname, '..', 'Videos', video_url || 'grpc (1).mp4');
        if (!fs.existsSync(source)) {
            console.error(`[gRPC] Local file not found: ${source}. Falling back to default.`);
            source = 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
        }
    }

    console.log(`[gRPC] Streaming from source: ${source}`);

    // -re: read at native frame rate
    // -stream_loop -1: loop infinitely
    const command = ffmpeg(source)
        .inputOptions(['-re', '-stream_loop -1'])
        .format('mp4')
        .videoCodec('libx264')
        .noAudio()
        .outputOptions([
            '-movflags frag_keyframe+empty_moov+default_base_moof+omit_tfhd_offset',
            '-tune zerolatency',
            '-preset ultrafast',
            `-vf scale=${width || 640}:${height || 360},format=yuv420p`,
            '-g 30', // Keyframes every 1s
            '-bufsize 1000k',
            '-maxrate 1000k',
            '-profile:v baseline',
            '-level 3.0'
        ])
        .on('start', (cmd) => {
            console.log(`[gRPC] FFmpeg started: ${cmd}`);
        })
        .on('error', (err) => {
            console.error(`[gRPC] FFmpeg Error for ${source}: ${err.message}`);
            call.end();
        })
        .on('end', () => {
            console.log(`[gRPC] FFmpeg stream ended for ${source}`);
            call.end();
        });

    const ffStream = command.pipe();

    ffStream.on('data', (chunk) => {
        try {
            call.write({ data: chunk });
        } catch (e) {
            console.error('[gRPC] Write error (probably client cancelled)');
            command.kill();
        }
    });

    call.on('cancelled', () => {
        console.log(`[gRPC] Stream cancelled for ${source}`);
        command.kill();
    });
}

function main() {
    const server = new grpc.Server({
        'grpc.max_send_message_length': 10 * 1024 * 1024,
        'grpc.max_receive_message_length': 10 * 1024 * 1024
    });

    server.addService(signageProto.StreamService.service, { getVideoStream: getVideoStream });
    const port = '0.0.0.0:50051';
    server.bindAsync(port, grpc.ServerCredentials.createInsecure(), (err, port) => {
        if (err) {
            console.error(`[gRPC] Server failed to bind: ${err.message}`);
            return;
        }
        console.log(`[gRPC] Server running at ${port}`);
        server.start();
    });
}

main();
