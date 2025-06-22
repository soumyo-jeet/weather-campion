import {
  Sun, Cloud, CloudRain, CloudSnow, CloudFog,
  Wind, Droplets, Thermometer, Gauge, MapPin
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import CardLoader from './cardLoader'

export default function WeatherCard({ weatherdata }) {  // Destructure the prop here
  // Add safety checks at the start of the component
  if (!weatherdata || !weatherdata.weather || !weatherdata.weather[0]) {
    return <CardLoader />
  }

  
  const getWeatherIcon = (main) => {
    switch (main?.toLowerCase()) {  // Add optional chaining
      case 'clear': return <Sun className="h-10 w-10 text-yellow-400" />
      case 'clouds': return <Cloud className="h-10 w-10 text-gray-400" />
      case 'rain': return <CloudRain className="h-10 w-10 text-blue-400" />
      case 'snow': return <CloudSnow className="h-10 w-10 text-blue-200" />
      case 'mist': case 'fog': case 'haze':
        return <CloudFog className="h-10 w-10 text-gray-300" />
      default: return <Sun className="h-10 w-10 text-yellow-400" />
    }
  }

  return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-red-500" />
              {weatherdata?.name}, {weatherdata?.sys?.country}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {getWeatherIcon(weatherdata.weather[0]?.main)}
                <div>
                  <p className="text-4xl font-bold">
                    {Math.round(weatherdata?.main?.temp)}°C
                  </p>
                  <p className="text-gray-600 capitalize">
                    {weatherdata.weather[0]?.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Thermometer className="h-4 w-4 text-red-400" />
                <span>Feels like {Math.round(weatherdata?.main?.feels_like)}°C</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Droplets className="h-4 w-4 text-blue-300" />
                <span>Humidity: {weatherdata?.main?.humidity}%</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Wind className="h-4 w-4 text-gray-500" />
                <span>Wind: {weatherdata?.wind?.speed} m/s</span>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <Gauge className="h-4 w-4 text-purple-400" />
                <span>Pressure: {weatherdata?.main?.pressure} hPa</span>
              </div>
            </div>
          </CardContent>
        </Card>
  )
}