"""Insert silence before each paragraph of a voiceover.
Usage: python3 tools/add_pauses.py IN OUT GAP start1 start2 ...   (paragraph speech starts, seconds)"""
import subprocess, sys
src, dst, gap = sys.argv[1], sys.argv[2], float(sys.argv[3])
starts = [float(x) for x in sys.argv[4:]]
cuts = [s - 0.15 for s in starts]  # cut inside the pause just before the paragraph
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
edges = [0.0] + cuts + [dur]
f = ''
parts = []
for i in range(len(edges) - 1):
    f += f'[0:a]atrim={edges[i]}:{edges[i+1]},asetpts=PTS-STARTPTS[s{i}];'
    parts.append(f'[s{i}]')
    if i < len(cuts):
        f += f'anullsrc=r=44100:cl=mono,atrim=0:{gap}[g{i}];'
        parts.append(f'[g{i}]')
f += ''.join(parts) + f'concat=n={len(parts)}:v=0:a=1[out]'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-filter_complex', f, '-map', '[out]', '-ar', '44100', '-ac', '1', dst], check=True)
print('ok', dur, '->', dur + gap * len(cuts))
