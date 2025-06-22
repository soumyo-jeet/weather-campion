import CardLoader from '@/components/cardLoader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleGenAI } from '@google/genai'
import { Droplet, Flame, GlassWater, IceCreamBowl, Moon, Sun, Sunrise, Wheat } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react'

function Food({ data }) {
    const genai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
    const [foodData, setfoodData] = useState(null)


    const getAIFoodSuggestions = async () => {
        try {
            const prompt = `
            **Today's Weather**
            temparature: ${Math.round(data.main?.temp)}°C
            feels like: ${Math.round(data?.main?.feels_like)}°C
            humidity: ${data?.main?.humidity}%
            Wind: ${data?.wind?.speed} m/s
            Pressure: ${data?.main?.pressure} hPa
            location: ${data?.name}, ${data?.sys?.country}
    
            GENARATE A FOOD CHART FOR TODAY FOCUSING ON TODAY'S WEATHER.THE FORMAT IS GIVEN.REMEMBER FOOD SUGGESTIONS SHOULD RESSEMBLE THE *LOCATION*.

            **FORMAT**
            {
                calories: MINIMUM_CALORY_REQUIRED_FOR_TODAY (in Kcal, mention units),
                carbs: MINIMUM_CARBOHYDRATE_REQUIRED_FOR_TODAY (in g, mention units),
                fats: MINIMUM_FAT_REQUIRED_FOR_TODAY (in g, mention units),
                water: MINIMUM_WATER_REQUIRED_FOR_TODAY (in L, mention units),
                breakf: [item1, item2, item3],
                lunch: [item1, item2, item3],
                dinner: [item1, item2, item3],
                tips: ONE_TIPS_FROM_YOU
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
            getAIFoodSuggestions().then((response) => setfoodData(response))
        }
    }, [data])


    if (!data || !data.weather || !data.weather[0]) {
        return <CardLoader />
    }

    return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <IceCreamBowl className="h-5 w-5 text-indigo-900" />
                    Today&apos;s Nutrition Guide
                </CardTitle>
                <CardDescription>
                    Personalized for {data?.name}&apos;s weather
                </CardDescription>
            </CardHeader>


           {
               foodData ?
            <CardContent className="grid gap-6">
            
                {/* Nutrition Summary */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                        <Flame className="h-4 w-4 text-orange-500" />
                        <div>
                            <p className="text-sm font-medium">Calories</p>
                            <p className="text-lg font-bold">{foodData.calories}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Wheat className="h-4 w-4 text-amber-600" />
                        <div>
                            <p className="text-sm font-medium">Carbs</p>
                            <p className="text-lg font-bold">{foodData.carbs}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Droplet className="h-4 w-4 text-blue-500" />
                        <div>
                            <p className="text-sm font-medium">Fats</p>
                            <p className="text-lg font-bold">{foodData.fats}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <GlassWater className="h-4 w-4 text-cyan-500" />
                        <div>
                            <p className="text-sm font-medium">Water</p>
                            <p className="text-lg font-bold">{foodData.water}</p>
                        </div>
                    </div>
                </div>

                {/* Meal Sections */}
                <div className="space-y-6">
                    <div className="bg-amber-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Sunrise className="h-4 w-4 text-amber-500" />
                            <h3 className="font-semibold">Breakfast</h3>
                        </div>
                        <ul className="space-y-2">
                            {foodData.breakf?.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="text-amber-500">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Sun className="h-4 w-4 text-green-500" />
                            <h3 className="font-semibold">Lunch</h3>
                        </div>
                        <ul className="space-y-2">
                            {foodData.lunch?.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="text-green-500">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-indigo-50 p-4 rounded-lg">
                        <div className="flex items-center gap-2 mb-3">
                            <Moon className="h-4 w-4 text-indigo-500" />
                            <h3 className="font-semibold">Dinner</h3>
                        </div>
                        <ul className="space-y-2">
                            {foodData.dinner?.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="text-indigo-500">•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Health Tip */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <p className="text-sm italic text-blue-700">
                        <span className="font-medium">Pro Tip: </span>
                        {foodData.tips}
                    </p>
                </div>
                </CardContent>
           : <div className='flex justify-center w-full text-indigo-500 animate-pulse'>Loading...</div>
           } 
        </Card>
    )
}

export default Food