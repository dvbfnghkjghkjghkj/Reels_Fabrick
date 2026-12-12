python sound.py
ffmpeg -loglevel error -y -i voice.wav -i bed.wav -filter_complex "[0:a]highpass=f=75,acompressor=threshold=0.1:ratio=2:attack=10:release=100:makeup=1.6[v];[v][1:a]amix=inputs=2:normalize=0,alimiter=limit=0.89:latency=true,aresample=48000" mix.wav
