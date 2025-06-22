import CardLoader from '@/components/cardLoader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleGenAI } from '@google/genai'
import { AlertCircle, Bike, Dumbbell, Footprints, HeartPulse, MapPin, Waves } from 'lucide-react';
import React, { useEffect, useState } from 'react'

function Health({ data }) {
    const genai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
    const [healthData, sethealthData] = useState(null)


    const getAIHealthSuggestions = async () => {
        try {
            const prompt = `
            **Today's Weather**
            temparature: ${Math.round(data.main?.temp)}°C
            feels like: ${Math.round(data?.main?.feels_like)}°C
            humidity: ${data?.main?.humidity}%
            Wind: ${data?.wind?.speed} m/s
            Pressure: ${data?.main?.pressure} hPa
            location: ${data?.name}, ${data?.sys?.country}
    
            GENARATE A Health CHART FOR TODAY FOCUSING ON TODAY'S WEATHER.THE FORMAT IS GIVEN.REMEMBER ALL SUGGESTIONS SHOULD RESSEMBLE THE *LOCATION*.

            **FORMAT**
            {
                walking: PRESCRIBED_DURATION_FOR_TODAY (in miles, no timings, mention units),
                gym: PRESCRIBED_DURATION_FOR_TODAY (in Hrs, no timings, mention units),
                cycling: PRESCRIBED_DURATION_FOR_TODAY (in miles, no timings, mention units),
                swimming: PRESCRIBED_DURATION_FOR_TODAY (in Hrs, no timings, mention units),
                probable_issues: [issue1, issue2, issue3],
                solutions_for_probable_issues: [item1, item2, item3],
                place_can_go: [place1, place2, place3],
                tips: ONE_HEALTH_TIPS_FROM_YOU
            }
    
            **Instruction**
            1. Return ONLY the JSON-formatted string. No markdown, no code fences, no additional text.
            2. Ensure all property names are double-quoted.
            3. All string values must be double-quoted.
            `
            const response = await genai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt
            });
            // Extract the text response
            const responseText = response.text;
            console.log(response.text)

            // Clean the response to extract just the JSON portion
            const jsonStart = responseText.indexOf('{');
            const jsonEnd = responseText.lastIndexOf('}') + 1;
            const jsonString = responseText.slice(jsonStart, jsonEnd);

            // Parse the JSON
            const foodData = JSON.parse(jsonString)
            console.log(foodData)
            return foodData;
        } catch (error) {
            console.log("FOOD ERROR", error)
            return null
        }
    }


    useEffect(() => {
        if (data && data.weather && data.weather[0]) {
            getAIHealthSuggestions().then((response) => sethealthData(response))
        }
    }, [data])


    if (!data || !data.weather || !data.weather[0]) {
        return <CardLoader />
    }

    return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <HeartPulse className="h-5 w-5 text-blue-900" />
                    Today&apos;s Activity Plan
                </CardTitle>
                <CardDescription>
                    Personalized for {data?.name}&apos;s weather
                </CardDescription>
            </CardHeader>



            {
                healthData ?

                    <CardContent className="grid gap-6">
                        {/* Activity Summary */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="flex items-center gap-2">
                                <Footprints className="h-4 w-4 text-amber-500" />
                                <div>
                                    <p className="text-sm font-medium">Walking</p>
                                    <p className="text-lg font-bold">{healthData.walking}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Dumbbell className="h-4 w-4 text-red-500" />
                                <div>
                                    <p className="text-sm font-medium">Gym</p>
                                    <p className="text-lg font-bold">{healthData.gym}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Bike className="h-4 w-4 text-green-500" />
                                <div>
                                    <p className="text-sm font-medium">Cycling</p>
                                    <p className="text-lg font-bold">{healthData.cycling}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Waves className="h-4 w-4 text-blue-500" />
                                <div>
                                    <p className="text-sm font-medium">Swimming</p>
                                    <p className="text-lg font-bold">{healthData.swimming}</p>
                                </div>
                            </div>
                        </div>

                        {/* Activity Sections */}
                        <div className="space-y-6">
                            <div className="bg-red-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-3">
                                    <AlertCircle className="h-4 w-4 text-red-500" />
                                    <h3 className="font-semibold">Potential Issues</h3>
                                </div>
                                <ul className="space-y-2">
                                    {healthData.probable_issues.map((issue, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="text-red-500">•</span>
                                            <span>{issue}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-green-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-3">
                                    <HeartPulse className="h-4 w-4 text-green-500" />
                                    <h3 className="font-semibold">Solutions</h3>
                                </div>
                                <ul className="space-y-2">
                                    {healthData.solutions_for_probable_issues.map((solution, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="text-green-500">•</span>
                                            <span>{solution}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-lg">
                                <div className="flex items-center gap-2 mb-3">
                                    <MapPin className="h-4 w-4 text-blue-500" />
                                    <h3 className="font-semibold">Recommended Places</h3>
                                </div>
                                <ul className="space-y-2">
                                    {healthData.place_can_go.map((place, i) => (
                                        <li key={i} className="flex items-start gap-2">
                                            <span className="text-blue-500">•</span>
                                            <span>{place}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Health Tip */}
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                            <p className="text-sm italic text-purple-700">
                                <span className="font-medium">Activity Tip: </span>
                                {healthData.tips}
                            </p>
                        </div>
                    </CardContent>

                    : <div className='flex justify-center w-full text-indigo-500 animate-pulse'>Loading...</div>
            }
        </Card>
    )
}

export default Health