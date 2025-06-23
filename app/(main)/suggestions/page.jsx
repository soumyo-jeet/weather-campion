"use client"
import { Bot, ArrowLeft, ContactRound, Contact, BotMessageSquare, BotOffIcon, IceCream2, HeartPlus, SearchXIcon, Search, VerifiedIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Food from './_components/Food'
import axios from 'axios'
import CardLoader from '@/components/cardLoader'
import Health from './_components/Health'
import { weatherCurrentData } from '@/app/actions/weatherData'

export default function AISuggestionsPage() {

    const [weatherdata, setweatherdata] = useState({})
    const [loading, setloading] = useState(false)

    useEffect(() => {
        async function fetchData() {
            try {
                setloading(true)
                const wd = await weatherCurrentData()
                setweatherdata(wd)
            } catch (error) {
                console.log(error)
            } finally {
                setloading(false)
            }
        }
        fetchData()
    }, [])


    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
            {/* Header with Back Button */}
            <header className="max-w-4xl mx-auto flex items-center justify-between mb-8">
                <Link href='/'>
                    <Button
                        variant="ghost"
                        className="flex items-center gap-2"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Weather
                    </Button>
                </Link>

            </header>

            {/* Main Content Area */}
            <main className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full mb-4">
                        <Bot className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Your AI-Powered Weather Guide
                    </h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Personalized recommendations based on current conditions
                    </p>
                </div>

                {/* AI Suggestions will be dynamically inserted here */}
                <div className="w-full mb-12">
                    {weatherdata ? (
                        <div className='w-full grid md:grid-cols-2 grid-cols-1 mx-auto md:10 gap-5'>
                            <Food data={weatherdata} />
                            <Health data={weatherdata} />
                        </div>
                    ) : (
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg text-center">
                            <CloudRain className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                            <p className="text-gray-600">Weather data unavailable</p>
                        </div>
                    )}

                </div>

                <div className='w-full grid grid-cols-1 gap-5'>
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg max-w-2xl mx-auto">
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="flex items-center gap-4">
                                <div className="bg-green-200 p-3 rounded-full">
                                    <HeartPlus className="h-8 w-8 text-blue-600" />
                                </div>
                                <div className="text-left">
                                    <h3 className="text-xl font-semibold text-gray-800">
                                        Want to verify your food?
                                    </h3>
                                    <p className="text-gray-600">
                                        Upload your food image and get personalized recommendations
                                    </p>
                                </div>
                            </div>
                            <Link href='/foodverify'>
                                <Button
                                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                                >
                                    Verify Now <VerifiedIcon className="h-4 w-4" />
                                </Button>
                            </Link >
                        </div>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg max-w-2xl mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="bg-green-200 p-3 rounded-full">
                                <BotMessageSquare className="h-8 w-8 text-green-600" />
                            </div>
                            <div className="text-left">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    Want More Suggestions?
                                </h3>
                                <p className="text-gray-600">
                                    Directly interact with AI and get personalized recommendations
                                </p>
                            </div>
                        </div>
                        <Link href='/voicecall'>
                            <Button
                                className="gap-2 bg-green-600 hover:bg-green-700"
                            >
                                Contact Now <Contact className="h-4 w-4" />
                            </Button>
                        </Link >
                    </div>
                </div>
                </div>


            </main>
        </div>
    )
}