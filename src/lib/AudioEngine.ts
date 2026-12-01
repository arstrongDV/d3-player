class AudioEngine {
    private context = new AudioContext();
    private gain: GainNode;
    private buffer: AudioBuffer | null = null;
    private source: AudioBufferSourceNode | null = null;
    private offset = 0;
    private startedAt = 0;
    private isPlaying = false;
    private onEnded?: () => void;

    constructor(onEnable?: () => void) {
        this.onEnded = onEnable;
        this.gain = this.context.createGain();
        this.gain.connect(this.context.destination);
    }

    async load(file: File): Promise<AudioBuffer> {
        this.stopSource();
        const bytes = await file.arrayBuffer();
        this.buffer = await this.context.decodeAudioData(bytes);
        this.offset = 0;
        return this.buffer;
    }

    async play(): Promise<void> {
        if(!this.buffer || this.isPlaying) return;

        const source = this.context.createBufferSource();
        source.buffer = this.buffer;
        source.connect(this.gain);
        source.onended = () => this.handleEnded();
        source.start(0, this.offset);

        this.source = source;
        this.startedAt = this.context.currentTime - this.offset;
        this.isPlaying = true;

        if(this.context.state === 'suspended') {
            await this.context.resume();
        }
    }

    pause(): void {
        if(!this.isPlaying) return;
        this.offset = this.context.currentTime - this.startedAt;
        this.stopSource();
    }

    stop(): void {
        this.stopSource();
        this.offset = 0;
    }

    setVolume(value: number): void {
        this.gain.gain.value = Math.min(1, Math.max(0, value));
    }

    destroy(): void {
        this.stopSource();
        void this.context.close();
    }

    getCurrentTime(): number {
        if(!this.buffer) return 0;
        const time = this.isPlaying ? this.context.currentTime - this.startedAt : this.offset;
        return Math.min(time, this.buffer.duration);
    }

    seek(seconds: number): void {
        if(!this.buffer) return;

        const wasPlaying = this.isPlaying;
        this.stopSource();
        this.offset = Math.max(0, Math.min(seconds, this.buffer.duration));

        if(wasPlaying) void this.play();
    }

    private stopSource(): void {
        if (!this.source) return;
        this.source.onended = null; // a manual stop is not "track finished"
        this.source.stop();
        this.source.disconnect();
        this.source = null;
        this.isPlaying = false;
    }

    private handleEnded(): void {
        this.source?.disconnect();
        this.source = null;
        this.isPlaying = false;
        this.offset = 0;
        this.onEnded?.();
    }
}

export default AudioEngine;