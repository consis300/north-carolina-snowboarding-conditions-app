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
| `refresh.py` | Fetches the weather and writes it to `app/data/` |
| `app/reports/` | Latest resort reports, each with its source and date |
| `index.html` | Sends visitors to `app/` |
| `cells.json` | Ground elevation of each forecast cell, used by `refresh.py` |
| `tools/` | Scripts that made the map images and the state border |
| `tests/` | Browser checks (Playwright) |

## Run it

```
pip install eccodes numpy
python3 refresh.py app/data
node tests/app.test.js
node tests/site.test.js
node tests/screens.js real    # screenshots in tests/out/
```

## As a website

`.github/workflows/site.yml` fetches fresh weather every three hours and publishes the app with GitHub Pages. GitHub Pages has to be on in Settings > Pages; with either source setting, the site opens the app.

The same page also runs as a Claude artifact, where it reads `weather/<id>` and `reports/<id>` from the artifact's database and riders can post how busy it is. The website has no rider reports.

## Where the data comes from

- Forecast: NOAA National Blend of Models
- Recent snowfall and snow depth: NOAA HRRR (an estimate, not a stake reading)
- Alerts: National Weather Service
- Elevation: Terrain Tiles on AWS
- Resort reports: resort sites and snow-report sites, named in each file

No live crowd counts were found for these resorts. Crowd levels are an estimate from the day of the week, holidays, weather and open runs.
