"use client"
import React, { useEffect, useState } from 'react'
import WeatherCard from '../components/weatherCard'
import axios from 'axios'
import { ArrowRight, Bot, CloudRain, Heading1 } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import CardLoader from '@/components/cardLoader'
import { HourlyChart } from '@/components/hourlyChart'
import QuotationCard from '@/components/quotationCard'
import { hourlyData, weatherCurrentData } from './actions/weatherData'


function page() {

  const [weatherdata, setweatherdata] = useState({})
  const [hourly, sethourly] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  
  useEffect(() => {
    async function fetchDatas() {
      try {
        setLoading(true)
        const wd = await weatherCurrentData()
        const hd = await hourlyData()
        sethourly(hd)
        setweatherdata(wd)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchDatas()
  }, [])


  return (
    <div className="min-h-screen bg-gradient-to-br w-full from-blue-50 to-indigo-50">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-gray-800 mb-4">
          Smart <span className="text-blue-600">Weather</span> Companion
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          Get accurate weather forecasts with AI-powered personalized recommendations for your day
        </p>

        {/* Weather Display Area */}
        <div className="w-full">
          {loading ? (
            <CardLoader />
          ) : weatherdata ? (
            <div className='w-full grid sm:grid-cols-2 grid-cols-1 mx-auto mb-12 gap-5'>
              <WeatherCard weatherdata={weatherdata} />
              <QuotationCard weatherdata={weatherdata} />
            </div>
          ) : (
            <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg text-center">
              <CloudRain className="h-12 w-12 text-blue-400 mx-auto mb-4" />
              <p className="text-gray-600">Weather data unavailable</p>
            </div>
          )}

        </div>
        <div className="w-full grid grid-cols-1 mx-auto mb-12">
          {hourly ? <HourlyChart data={hourly} /> :
            null}
        </div>

        {/* AI Suggestions CTA */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg max-w-2xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <Bot className="h-8 w-8 text-blue-600" />
              </div>
              <div className="text-left">
                <h3 className="text-xl font-semibold text-gray-800">
                  AI-Powered Weather Suggestions
                </h3>
                <p className="text-gray-600">
                  Get personalized recommendations based on current weather in {weatherdata?.name || 'your area'}
                </p>
              </div>
            </div>
            <Link href='/suggestions'>
              <Button
                className="gap-2 bg-blue-600 hover:bg-blue-700"
              >
                Get Suggestions <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>


  )
}

export default page