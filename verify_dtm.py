import rasterio, numpy as np
from rasterio.warp import transform
r = rasterio.open(r"C:\Users\Admin\Desktop\Weimar_DGM1\Weimar_DTM.tif")
a = r.read(1)
print("Grid:", a.shape, "min/max: %.1f / %.1f" % (np.nanmin(a), np.nanmax(a)))
i, j = np.unravel_index(np.nanargmax(a), a.shape)
E, N = r.xy(i, j)
lon, lat = transform("EPSG:25832", "EPSG:4326", [E], [N])
print("Max %.1f m at %.4f/%.4f  (Ettersberg-Gipfel soll ~11.259/51.014, 481.6)" % (a[i,j], lon[0], lat[0]))
for name, rlon, rlat, soll in [("Markt",11.3235,50.9795,208.6),("Hbf",11.3318,50.9745,206.0),
                               ("Sternbruecke",11.3345,50.9773,205.0),("Belvedere",11.3153,50.9648,262.0),
                               ("Oberweimar",11.3610,50.9748,193.0),("Ehringsdorf",11.3560,50.9540,215.0)]:
    x, y = transform("EPSG:4326", "EPSG:25832", [rlon], [rlat])
    row, col = r.index(x[0], y[0])
    print("%-12s %.1f m  (soll %.1f)" % (name, a[row, col], soll))