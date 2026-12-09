#!/bin/bash
N=$(ls "$1" | wc -l); T=$(python3 -c "print($N/30)")
ffmpeg -nostdin -loglevel error -y -loop 1 -t $T -i "$2" -framerate 30 -i "$1/%04d.jpg" -loop 1 -t $T -i mask_v.png -f lavfi -t $T -i anullsrc=r=44100:cl=stereo \
 -filter_complex "[1:v]scale=660:1428,format=rgba[s];[2:v]format=gray[m];[s][m]alphamerge[sm];[0:v][sm]overlay=210:440,format=yuv420p[v]" \
 -map "[v]" -map 3:a -r 30 -c:v libx264 -crf 20 -preset veryfast -c:a aac -t $T "$3"
