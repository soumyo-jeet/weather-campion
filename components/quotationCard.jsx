"use client"
import { ArrowRight, MapPin, SmilePlus, Sun, SunSnowIcon, WifiZero } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import CardLoader from './cardLoader'
import { GoogleGenAI } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Link from 'next/link';
import { Button } from './ui/button';

export default function QuotationCard({ weatherdata }) {
    const genai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
    const [quote, setQuote] = useState("");



    const getAIQuote = async () => {

        try {
            const prompt = `
        **Today's Weather**
        temparature: ${Math.round(weatherdata.main?.temp)}°C
        feels like: ${Math.round(weatherdata?.main?.feels_like)}°C
        humidity: ${weatherdata?.main?.humidity}%
        Wind: ${weatherdata?.wind?.speed} m/s
        Pressure: ${weatherdata?.main?.pressure} hPa


        GENARATE A CREATIVE QUOTATION FOR TODAY FOCUSING ON TODAY'S WEATHER

        **Instruction**
        1. The quotation should be concise (NOT MORE THAN 2-3 LINES) and mood-maker.
        2. Use relevant emojies.
        3. Your response should contain only the quotation no extra things and descriptions should be there.
        `

        const response = await genai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        console.log(response.text)
        return response.text    
        } catch (error) {
            return "Today, the sun turns up the volume. Find your calm oasis, sip slow, and let the warmth inspire peace. ☀️💧"
        }
        

    };

    useEffect(() => {
        if (weatherdata && weatherdata.weather && weatherdata.weather[0])
            getAIQuote().then(result => setQuote(result));
    }, [weatherdata])

    if (!weatherdata || !weatherdata.weather || !weatherdata.weather[0]) {
        return <CardLoader />
    }



    return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <SunSnowIcon className="h-5 w-5 text-red-500" />
                    About Today
                </CardTitle>
            </CardHeader>

            <CardContent>
                <div className="flex items-center flex-col justify-between mb-6 gap-5">
                    <div className="flex items-center gap-4">
                        {
                            quote !== '' ? <p className='italic'>{quote}</p> : <p className='italic'>Hmm... Today?...🤔</p>
                        }
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <Link href='/suggestions'>
                            <Button
                                className="gap-2 bg-blue-600 hover:bg-blue-700"
                            >
                                <SmilePlus className="h-4 w-4"/>Get Suggestions For Today<ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
