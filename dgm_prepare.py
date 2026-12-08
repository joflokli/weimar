# dgm_prepare.py - Weimar_DTM.tif -> weimar_dgm_data.js (Spiel-Heightmap)
# Aufruf: py dgm_prepare.py  (im Ordner mit Weimar_DTM.tif)
# Erzeugt weimar_dgm_data.js; diese Datei neben weimar3d_herder_chars_dgm.html legen.
# Ohne weimar_dgm_data.js laeuft die DGM-Version wie das Original (Fallback).
import base64
import numpy as np
import rasterio
from pyproj import Transformer

LAT0, LON0 = 50.9795, 11.3297            # identisch zum Spiel (LAT/LON, MX/MZ)
MX = 111320.0 * np.cos(np.radians(LAT0))  # Meter pro Grad lon
MZ = 111320.0                             # Meter pro Grad lat
X0, Z0, CELL = -5000.0, -5000.0, 5.0
N = 2001                                  # 2*5000/5 + 1
HMIN, SCALE = 150.0, 0.1                  # NHN 150..500 m -> uint16

r = rasterio.open("Weimar_DTM.tif")
a = r.read(1).astype(np.float64)

xs = X0 + CELL * np.arange(N)             # Spiel-x (Ost), Spalten
zs = Z0 + CELL * np.arange(N)             # Spiel-z, Zeile 0 = z0 (Nord, da z=-(lat-LAT)*MZ)
lon = LON0 + xs / MX
lat = LAT0 - zs / MZ
LO, LA = np.meshgrid(lon, lat)

E, Nn = Transformer.from_crs("EPSG:4326", "EPSG:25832", always_xy=True).transform(LO, LA)
tr_ = r.transform
col_f = (E - tr_.c) / tr_.a - 0.5          # -0.5: Werte gelten am Pixelzentrum
row_f = (Nn - tr_.f) / tr_.e - 0.5
c0 = np.clip(np.floor(col_f).astype(int), 0, r.width - 2)
r0 = np.clip(np.floor(row_f).astype(int), 0, r.height - 2)
tc = np.clip(col_f - c0, 0.0, 1.0)
tr = np.clip(row_f - r0, 0.0, 1.0)
v = (a[r0, c0] * (1 - tc) + a[r0, c0 + 1] * tc) * (1 - tr) \
    + (a[r0 + 1, c0] * (1 - tc) + a[r0 + 1, c0 + 1] * tc) * tr
v = np.clip(np.nan_to_num(v, nan=200.0), HMIN, HMIN + 65535 * SCALE)

q = np.round((v - HMIN) / SCALE).astype("<u2")
with open("weimar_dgm_data.js", "w") as f:
    f.write('window.WEIMAR_DGM={x0:%g,z0:%g,cell:%g,n:%d,hmin:%g,scale:%g,data:"%s"};'
            % (X0, Z0, CELL, N, HMIN, SCALE, base64.b64encode(q.tobytes()).decode()))


def nhn_at(x, z):
    i = int(round((x - X0) / CELL)); j = int(round((z - Z0) / CELL))
    i = min(max(i, 0), N - 1); j = min(max(j, 0), N - 1)
    return v[j, i]


print("Grid %dx%d @ %g m, NHN min %.1f max %.1f" % (N, N, CELL, v.min(), v.max()))
print("Spiel-Origin (0,0):            %.1f m NHN" % nhn_at(0, 0))
print("Echter Markt (-433, 30):       %.1f m NHN (soll ~208.6)" % nhn_at(-433, 30))
print("Ettersberg-Gipfel (-4956,-3841): %.1f m NHN (soll ~479-482)" % nhn_at(-4956, -3841))
print("FERTIG: weimar_dgm_data.js")
