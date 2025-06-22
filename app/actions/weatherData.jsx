import axios from "axios";

const getLocation = async () => {
    const position = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
    return position
}


export const weatherCurrentData = async () => {
    const position = await getLocation()
    try {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      console.log(position)

      const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${process.env.NEXT_PUBLIC_WEATHER_API}`)
      const data = response.data
      console.log(data)
      return data

    } catch (error) {
        console.log(error)
      return null
    }
}


export const hourlyData = async () => {
    try {
      const position = await getLocation()
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      console.log(position)

      const response = await axios.get(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${process.env.NEXT_PUBLIC_WEATHER_API}`)

      const sortedData = response.data.list.slice(0, 5)
      return sortedData
    } catch (error) {
        console.log(error)
      return null
    }
  }
