// Audio Enhancer Module
class AudioEnhancer {
    constructor() {
        this.canvas = document.getElementById('audioCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.playBtn = document.getElementById('playDemo');
        this.bassSlider = document.getElementById('bassSlider');
        this.trebleSlider = document.getElementById('trebleSlider');
        this.reverbSlider = document.getElementById('reverbSlider');
        
        this.isPlaying = false;
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.source = null;
        this.gainNode = null;
        this.bassFilter = null;
        this.trebleFilter = null;
        this.reverbNode = null;
        
        this.animationId = null;
        this.frequencies = [];
        this.phase = 0;
        
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.setupEventListeners();
        this.generateDemoFrequencies();
        this.startVisualization();
    }
    
    setupCanvas() {
        // Set canvas size
        this.canvas.width = this.canvas.offsetWidth;
        this.canvas.height = this.canvas.offsetHeight;
        
        // Handle resize
        window.addEventListener('resize', () => {
            this.canvas.width = this.canvas.offsetWidth;
            this.canvas.height = this.canvas.offsetHeight;
        });
    }
    
    setupEventListeners() {
        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.bassSlider.addEventListener('input', (e) => this.updateBass(e.target.value));
        this.trebleSlider.addEventListener('input', (e) => this.updateTreble(e.target.value));
        this.reverbSlider.addEventListener('input', (e) => this.updateReverb(e.target.value));
    }
    
    generateDemoFrequencies() {
        // Generate demo frequency data for visualization
        this.frequencies = [];
        for (let i = 0; i < 128; i++) {
            this.frequencies.push(Math.random() * 0.5 + 0.1);
        }
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.stopDemo();
        } else {
            this.startDemo();
        }
    }
    
    startDemo() {
        this.isPlaying = true;
        this.playBtn.classList.add('playing');
        this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        
        // Initialize Web Audio API
        if (!this.audioContext) {
            this.initAudioContext();
        }
        
        // Generate demo audio
        this.generateDemoAudio();
    }
    
    stopDemo() {
        this.isPlaying = false;
        this.playBtn.classList.remove('playing');
        this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
        
        if (this.source) {
            this.source.stop();
            this.source = null;
        }
    }
    
    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.gainNode = this.audioContext.createGain();
            
            // Create filters
            this.bassFilter = this.audioContext.createBiquadFilter();
            this.bassFilter.type = 'lowshelf';
            this.bassFilter.frequency.value = 200;
            
            this.trebleFilter = this.audioContext.createBiquadFilter();
            this.trebleFilter.type = 'highshelf';
            this.trebleFilter.frequency.value = 3000;
            
            // Create reverb (simple delay-based)
            this.reverbNode = this.audioContext.createDelay();
            this.reverbNode.delayTime.value = 0.1;
            
            // Connect nodes
            this.gainNode.connect(this.bassFilter);
            this.bassFilter.connect(this.trebleFilter);
            this.trebleFilter.connect(this.reverbNode);
            this.reverbNode.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);
            
            // Setup analyser
            this.analyser.fftSize = 256;
            this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
            
        } catch (error) {
            console.log('Web Audio API not supported, using demo mode');
        }
    }
    
    generateDemoAudio() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const noise = this.audioContext.createOscillator();
        
        oscillator.type = 'sine';
        oscillator.frequency.value = 440;
        
        noise.type = 'sawtooth';
        noise.frequency.value = 220;
        
        oscillator.connect(this.gainNode);
        noise.connect(this.gainNode);
        
        this.gainNode.gain.value = 0.1;
        
        oscillator.start();
        noise.start();
        
        this.source = { oscillator, noise };
        
        // Stop after 10 seconds
        setTimeout(() => {
            if (this.isPlaying) {
                this.stopDemo();
            }
        }, 10000);
    }
    
    updateBass(value) {
        if (this.bassFilter) {
            this.bassFilter.gain.value = (value - 50) / 10;
        }
        this.updateVisualization();
    }
    
    updateTreble(value) {
        if (this.trebleFilter) {
            this.trebleFilter.gain.value = (value - 50) / 10;
        }
        this.updateVisualization();
    }
    
    updateReverb(value) {
        if (this.reverbNode) {
            this.reverbNode.delayTime.value = value / 1000;
        }
        this.updateVisualization();
    }
    
    startVisualization() {
        this.animate();
    }
    
    animate() {
        this.animationId = requestAnimationFrame(() => this.animate());
        this.draw();
    }
    
    draw() {
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // Clear canvas
        this.ctx.clearRect(0, 0, width, height);
        
        if (this.isPlaying && this.analyser && this.dataArray) {
            // Get real frequency data
            this.analyser.getByteFrequencyData(this.dataArray);
            this.drawFrequencyBars(this.dataArray, width, height);
        } else {
            // Draw demo visualization
            this.drawDemoVisualization(width, height);
        }
    }
    
    drawFrequencyBars(dataArray, width, height) {
        const barWidth = width / dataArray.length;
        const barSpacing = 2;
        
        for (let i = 0; i < dataArray.length; i++) {
            const barHeight = (dataArray[i] / 255) * height * 0.8;
            const x = i * (barWidth + barSpacing);
            const y = height - barHeight;
            
            // Create gradient
            const gradient = this.ctx.createLinearGradient(0, y, 0, height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(0.5, '#764ba2');
            gradient.addColorStop(1, '#f093fb');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x, y, barWidth - barSpacing, barHeight);
            
            // Add glow effect
            this.ctx.shadowColor = '#667eea';
            this.ctx.shadowBlur = 10;
            this.ctx.fillRect(x, y, barWidth - barSpacing, barHeight);
            this.ctx.shadowBlur = 0;
        }
    }
    
    drawDemoVisualization(width, height) {
        // Animate demo frequencies
        this.phase += 0.02;
        
        for (let i = 0; i < this.frequencies.length; i++) {
            const barWidth = width / this.frequencies.length;
            const barSpacing = 2;
            
            // Animate frequency
            const animatedFreq = this.frequencies[i] * (0.8 + 0.4 * Math.sin(this.phase + i * 0.1));
            const barHeight = animatedFreq * height * 0.6;
            const x = i * (barWidth + barSpacing);
            const y = height - barHeight;
            
            // Create gradient
            const gradient = this.ctx.createLinearGradient(0, y, 0, height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(0.5, '#764ba2');
            gradient.addColorStop(1, '#f093fb');
            
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(x, y, barWidth - barSpacing, barHeight);
            
            // Add glow effect
            this.ctx.shadowColor = '#667eea';
            this.ctx.shadowBlur = 8;
            this.ctx.fillRect(x, y, barWidth - barSpacing, barHeight);
            this.ctx.shadowBlur = 0;
        }
        
        // Draw waveform
        this.drawWaveform(width, height);
    }
    
    drawWaveform(width, height) {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        
        for (let x = 0; x < width; x++) {
            const y = height / 2 + Math.sin(x * 0.02 + this.phase) * 30;
            if (x === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        }
        
        this.ctx.stroke();
    }
    
    updateVisualization() {
        // Trigger visual update when sliders change
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.animate();
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        if (this.audioContext) {
            this.audioContext.close();
        }
    }
}

// Initialize audio enhancer when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const audioEnhancer = new AudioEnhancer();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        audioEnhancer.destroy();
    });
});

// Export for use in other modules
window.AudioEnhancer = AudioEnhancer;
