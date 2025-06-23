"use client"
import { useEffect, useState } from "react"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import CardLoader from "./cardLoader"


export function HourlyChart({ data }) {
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    if (data) {
      const tempData = data.map(element => {
        const timeStr = element.dt_txt.split(" ")[1]
        const hours = parseInt(timeStr.split(":")[0])
        const period = hours >= 12 ? "PM" : "AM"
        const displayHours = hours % 12 || 12

        return {
          time: `${displayHours}${period}`,
          temp: Math.round(element.main.temp),
          hum: Math.round(element.main.feels_like)
        }
      })
      setChartData(tempData)
    }
  }, [data])

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-md border bg-background p-4 shadow-sm">
          <p className="text-sm font-medium text-foreground">{label}</p>
          <div className="grid gap-2 mt-2">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#8884d8]" />
              <p className="text-sm">
                Temp: <span className="font-medium">{payload[0].value}°C</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-[#82ca9d]" />
              <p className="text-sm">
                Feels Like: <span className="font-medium">{payload[1].value}°C</span>
              </p>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  if (!data || chartData.length === 0) {
    return <CardLoader />
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Hourly Forecast</CardTitle>
        <CardDescription>Temperature and Feels Like</CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="w-full h-[180px] min-h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartData}
              margin={{
                top: 10,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(value) => value.slice(0, 3)}
              />
              <YAxis
                domain={['dataMin - 5', 'dataMax + 5']}
                tick={{ fontSize: 11 }}
                width={30}
              />
              <Tooltip 
                content={<CustomTooltip />}
                wrapperStyle={{ outline: 'none' }}
              />
              <Line
                dataKey="temp"
                type="monotone"
                stroke="#8884d8"
                strokeWidth={2}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
              />
              <Line
                dataKey="hum"
                type="monotone"
                stroke="#82ca9d"
                strokeWidth={2}
                dot={{ r: 2 }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}