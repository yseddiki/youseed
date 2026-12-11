# Réels courts tirés des visuels (décembre 2026)

Chaque visuel 1080 × 1350 devient un réel 1080 × 1920 de 8 s : bandes haut et bas à la couleur du visuel
(`tall.py`), zoom lent de 6 % (ffmpeg `zoompan`), piste son muette. Aucun outil IA payant.

```
python3 tall.py visuel.jpg haut.jpg
ffmpeg -loop 1 -framerate 30 -t 8 -i haut.jpg -f lavfi -t 8 -i anullsrc=r=44100:cl=stereo \
  -filter_complex "[0:v]scale=2160:3840,zoompan=z='1+0.06*on/240':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps=30,format=yuv420p[v]" \
  -map "[v]" -map 1:a -c:v libx264 -crf 23 -c:a aac -movflags +faststart reel.mp4
```

`metricool_map.txt` : identifiant du post Metricool (marque youseed.eu) → visuel d'origine. Metricool lit les
vidéos par leur adresse `raw.githubusercontent.com` à ce commit.
