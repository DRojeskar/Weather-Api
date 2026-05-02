const express = require('express')
const app = express();
const axios = require('axios')

app.use(express.json())

const API_KEY ="13331eca4adb44d4bf771247260205"
const BASE_URL ='https://api.weatherapi.com/v1'


app.post('/analytics/cities', async (req, res) => {
  const { cities } = req.body;
console.log("jjjjjjjjjjjjjj")
  try {
    const results = await Promise.all(
      cities.map(async (city) => {
        const response = await axios.get(`${BASE_URL}/current.json`, {
          params: {
            key: API_KEY,
            q: city,
          },
        });

        return {
          city,
          temp: response.data.current.temp_c,
        };
      })
    );

    const temps = results.map(r => r.temp);

    const avg =
      temps.reduce((sum, t) => sum + t, 0) / temps.length;

    const highest = results.reduce((a, b) =>
      a.temp > b.temp ? a : b
    );

    const lowest = results.reduce((a, b) =>
      a.temp < b.temp ? a : b
    );

    const hotCities = results
      .filter(r => r.temp > 30)
      .map(r => r.city);

    res.json({
     success:"Successfully message",
      averageTemperature: avg,
      highestTemperature: highest,
      lowestTemperature: lowest,
      hotCities,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
})


app.get('/analytics/city/:name', async (req, res) => {
  const city = req.params.name;

  try {
    // Current weather
    const currentRes = await axios.get(`${BASE_URL}/current.json`, {
      params: {
        key: API_KEY,
        q: city,
      },
    });

    
    const forecastRes = await axios.get(`${BASE_URL}/forecast.json`, {
      params: {
        key: API_KEY,
        q: city,
        days: 5,
      },
    });

    const currentTemp = currentRes.data.current.temp_c;
    console.log(currentTemp,"currentTemp")

    const temps = forecastRes.data.forecast.forecastday.map(day => ({
      min: day.day.mintemp_c,
      max: day.day.maxtemp_c,
    }));

    const minTemp = Math.min(...temps.map(t => t.min));
    const maxTemp = Math.max(...temps.map(t => t.max));

    res.json({
      city,
      currentTemperature: currentTemp,
      forecastMin: minTemp,
      forecastMax: maxTemp,
      warning: currentTemp > 35 ? 'Heat Alert ⚠️' : null,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.listen(3000,()=>{
    console.log("Server running on port 3000")
})