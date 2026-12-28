# Carolina Pow

Snowboarding conditions for the six ski areas in North Carolina: Beech Mountain, Sugar Mountain, Appalachian Ski Mtn, Cataloochee, Hatley Pointe and Sapphire Valley. Built for phones.

- Snow map: snow that fell, snow forecast and snow on the ground, over real terrain
- Seven-day and hourly forecast for each summit, with snowmaking hours and storm alerts
- Resort reports: base depth, runs and lifts open
- Crowds: an estimate by day and hour, plus reports from riders

## What is here

| Path | What it is |
| --- | --- |
| `app/` | The page: plain HTML, CSS and JavaScript, no build step |
| `refresh.py` | Fetches the weather and writes it to `data/` (not committed) |
| `reports/` | Latest resort reports, each with its source and date |
| `cells.json` | Ground elevation of each forecast cell, used by `refresh.py` |
| `tools/` | Scripts that made the map images and the state border |
| `tests/` | Browser checks (Playwright) |

## Run it

```
pip install eccodes numpy
python3 refresh.py data
node tests/app.test.js
node tests/screens.js real    # screenshots in tests/out/
```

The page runs as a Claude artifact and reads its data from the artifact's database: `weather/<id>`, `reports/<id>` and `checkins/<id>`. Opened anywhere else, it says that live conditions could not load.

## Where the data comes from

- Forecast: NOAA National Blend of Models
- Recent snowfall and snow depth: NOAA HRRR (an estimate, not a stake reading)
- Alerts: National Weather Service
- Elevation: Terrain Tiles on AWS
- Resort reports: resort sites and snow-report sites, named in each file

No live crowd counts were found for these resorts. Crowd levels are an estimate from the day of the week, holidays, weather and open runs.
