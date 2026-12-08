# wega_dtm_fetch.py  -  WEGA-3D DTM (quantized-mesh) -> GeoTIFF + Heightmap PNG
# Aufruf: py wega_dtm_fetch.py  [optional: <v-Wert>]  (nimmt automatisch das feinste Level)
# Tiling: GeographicTilingScheme, Level z -> 2^(z+1) Spalten x 2^z Zeilen, TMS (y von Sued)
import gzip, os, sys, time, struct, urllib.request, urllib.error
import numpy as np
import rasterio
from rasterio.fill import fillnodata
from rasterio.transform import from_origin
from rasterio.warp import transform as wtransform
from PIL import Image

VERSION = sys.argv[1] if len(sys.argv) > 1 else "1.1777410053974323"
BASE = "https://wega3d.geoportal-th.de/wega-3d-data/dtm"
ACCEPT = "application/vnd.quantized-mesh,application/octet-stream;q=0.9"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) weimar-dtm-fetch"

# Game-Map: +-4500 m um Origin (11.3297, 50.9795) + 500 m Puffer (UTM 32N)
XMIN, YMIN, XMAX, YMAX = 658185.0, 5644481.0, 668879.0, 5655782.0

REFS = [("Markt",      11.3235, 50.9795, 208.6),
        ("Ettersberg", 11.2590, 51.0140, 479.3),
        ("Belvedere",  11.3153, 50.9648, 262.0)]

OUTDIR = os.path.dirname(os.path.abspath(__file__))

def set_level(z):
    global Z, SPAN, CELL
    Z = z
    SPAN = 180.0 / (1 << z)          # Kachelausdehnung in Grad (lon == lat)
    CELL = 5.0 if z <= 16 else 2.0   # Rasterweite in m

def find_level():
    """Hoechstes Level, auf dem es an allen drei Referenzpunkten eine Kachel gibt."""
    for z in range(20, 0, -1):
        span = 180.0 / (1 << z)
        try:
            if all(fetch(z, int((lon + 180.0) / span), int((lat + 90.0) / span))
                   for _, lon, lat, _ in REFS):
                return z
        except Exception as e:
            print("  Level %d: %s" % (z, e))
    return None

def fetch(z, x, y):
    url = "%s/%d/%d/%d.terrain?v=%s" % (BASE, z, x, y, VERSION)
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": ACCEPT})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if attempt == 2:
                raise
        except Exception:
            if attempt == 2:
                raise
        time.sleep(1.0)

def decode(buf):
    if buf[:2] == b"\x1f\x8b":
        buf = gzip.decompress(buf)
    if len(buf) < 0x5C:
        raise ValueError("zu kurz")
    hmin, hmax = struct.unpack_from("<2f", buf, 0x18)
    n = struct.unpack_from("<I", buf, 0x58)[0]
    if n == 0 or 0x5C + 6 * n > len(buf):
        raise ValueError("Format unerwartet: n=%d len=%d" % (n, len(buf)))

    # u, v, h: Zigzag-kodierte Differenzen zum Vorgaenger, Wertebereich 0..32767
    def undelta(off):
        z = np.frombuffer(buf, "<u2", n, off).astype(np.int64)
        return np.cumsum((z >> 1) ^ -(z & 1))

    u, v, h = (undelta(0x5C + k * 2 * n) for k in range(3))
    for a in (u, v, h):
        if a.min() < 0 or a.max() > 32767:
            raise ValueError("Dekodierung ausserhalb 0..32767")

    # Dreiecke: "High-Water-Mark"-kodierte Indizes
    size, typ = (4, "<u4") if n > 65536 else (2, "<u2")
    off = 0x5C + 6 * n
    off += -off % size
    nt = struct.unpack_from("<I", buf, off)[0]
    code = np.frombuffer(buf, typ, 3 * nt, off + 4).astype(np.int64)
    high = np.concatenate(([0], np.cumsum(code == 0)[:-1]))
    tri = (high - code).reshape(-1, 3)
    return u / 32767.0, v / 32767.0, hmin + h / 32767.0 * (hmax - hmin), tri

def rasterize(grid, px, py, H, tri):
    """Dreiecke linear auf die Pixelzentren (ganzzahlige px/py) interpolieren."""
    ny, nx = grid.shape
    for t in tri:
        x, y, h = px[t], py[t], H[t]
        det = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(det) < 1e-12:
            continue
        c0, c1 = max(int(np.ceil(x.min())), 0), min(int(np.floor(x.max())), nx - 1)
        r0, r1 = max(int(np.ceil(y.min())), 0), min(int(np.floor(y.max())), ny - 1)
        if c0 > c1 or r0 > r1:
            continue
        X, Y = np.meshgrid(np.arange(c0, c1 + 1), np.arange(r0, r1 + 1))
        w0 = ((y[1] - y[2]) * (X - x[2]) + (x[2] - x[1]) * (Y - y[2])) / det
        w1 = ((y[2] - y[0]) * (X - x[2]) + (x[0] - x[2]) * (Y - y[2])) / det
        w2 = 1.0 - w0 - w1
        g = (w0 >= -1e-9) & (w1 >= -1e-9) & (w2 >= -1e-9)
        grid[Y[g], X[g]] = (w0 * h[0] + w1 * h[1] + w2 * h[2])[g]

def tile_bbox(x, y):
    return x * SPAN - 180.0, y * SPAN - 90.0, (x + 1) * SPAN - 180.0, (y + 1) * SPAN - 90.0

def main():
    z = find_level()
    if z is None:
        print("Kein Level gefunden - Server nicht erreichbar oder ?v=... veraltet.")
        return
    set_level(z)
    print("Feinstes Level: %d, Raster %g m" % (Z, CELL))
    # alle 4 Ecken: UTM ist gegen lon/lat verdreht (~1.8 Grad)
    lons, lats = wtransform("EPSG:25832", "EPSG:4326",
                            [XMIN, XMAX, XMIN, XMAX], [YMIN, YMIN, YMAX, YMAX])
    lon_min, lon_max = [min(lons)], [max(lons)]
    lat_min, lat_max = [min(lats)], [max(lats)]
    x0 = int((lon_min[0] + 180.0) / SPAN); x1 = int((lon_max[0] + 180.0) / SPAN)
    y0 = int((lat_min[0] + 90.0) / SPAN);  y1 = int((lat_max[0] + 90.0) / SPAN)
    tiles = [(y, x) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]
    print("Extent lon %.4f..%.4f lat %.4f..%.4f -> %d Kacheln (Level %d, x %d..%d, y %d..%d)"
          % (lon_min[0], lon_max[0], lat_min[0], lat_max[0], len(tiles), Z, x0, x1, y0, y1))

    gx0, gy1 = XMIN, YMAX
    nx = int((XMAX - XMIN) / CELL) + 1
    ny = int((YMAX - YMIN) / CELL) + 1
    grid = np.full((ny, nx), np.nan)
    ok = fail = 0
    for i, (ty, tx) in enumerate(tiles):
        try:
            buf = fetch(Z, tx, ty)
            if buf is None:
                fail += 1
            else:
                u, v, H, tri = decode(buf)
                lo0, la0, lo1, la1 = tile_bbox(tx, ty)
                E, N = wtransform("EPSG:4326", "EPSG:25832",
                                  lo0 + u * (lo1 - lo0), la0 + v * (la1 - la0))  # v ab Sueden
                px = (np.asarray(E) - XMIN) / CELL - 0.5
                py = (YMAX - np.asarray(N)) / CELL - 0.5
                rasterize(grid, px, py, H, tri)
                ok += 1
        except Exception as e:
            fail += 1
            print("  FAIL %d/%d/%d: %s" % (Z, tx, ty, e))
        if (i + 1) % 200 == 0:
            print("  %d/%d (ok=%d fail=%d)" % (i + 1, len(tiles), ok, fail))
        time.sleep(0.03)
    print("Kacheln: ok=%d fail=%d" % (ok, fail))
    if ok == 0:
        print("Nichts geladen - siehe FAIL-Meldungen oben; evtl. ist ?v=... veraltet. Aktuellen")
        print("v-Wert im Viewer (DevTools/Netzwerk) ablesen: py wega_dtm_fetch.py <v-wert>")
        return
    if fail > 0.02 * len(tiles):
        print("Zu viele Kacheln fehlen - nichts geschrieben. Bitte erneut starten.")
        return

    for name, rlon, rlat, soll in REFS:
        E, N = wtransform("EPSG:4326", "EPSG:25832", [rlon], [rlat])
        val = grid[int((YMAX - N[0]) / CELL), int((E[0] - XMIN) / CELL)]
        print("  Check %-11s geladen=%.1f soll=%.1f" % (name, val, soll))

    holes = np.isnan(grid)
    print("Lochfuellung: %d Pixel" % holes.sum())
    if holes.any():
        grid = fillnodata(np.nan_to_num(grid).astype("float32"), mask=(~holes).astype("uint8"),
                          max_search_distance=100)
    print("Hoehen: min=%.1f max=%.1f" % (grid.min(), grid.max()))

    tif = os.path.join(OUTDIR, "Weimar_DTM.tif")
    png = os.path.join(OUTDIR, "Weimar_DTM_heightmap.png")
    with rasterio.open(tif, "w", driver="GTiff", height=ny, width=nx, count=1,
                       dtype="float32", crs="EPSG:25832",
                       transform=from_origin(gx0, gy1, CELL, CELL)) as dst:
        dst.write(grid.astype("float32"), 1)
    lo, hi = grid.min(), grid.max()
    img = ((grid - lo) / max(hi - lo, 1e-9) * 255).astype(np.uint8)
    Image.fromarray(img, "L").save(png)
    print("FERTIG:\n  %s\n  %s" % (tif, png))

if __name__ == "__main__":
    main()