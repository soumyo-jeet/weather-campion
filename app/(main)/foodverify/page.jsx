"use client"
import { weatherCurrentData } from '@/app/actions/weatherData'
import CardLoader from '@/components/cardLoader'
import { Button } from '@/components/ui/button'
import { GoogleGenAI } from '@google/genai'
import axios from 'axios'
import { ArrowLeft, CameraIcon, HeartPlusIcon, Verified } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import Content from './_components/Content'
import Summary from './_components/Summary'

function FoodVerify() {
    const genai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY })
    const [food, setFood] = useState(null)
    const [foodUrl, setFoodUrl] = useState(null)
    const [isUploading, setIsUploading] = useState(false)
    const [isContentFetching, setIsContentFetching] = useState(false)
    const [isAnalysing, setIsAnalysing] = useState(false)
    const [error, setError] = useState(null)
    const [foodContents, setfoodContents] = useState(null)
    const [analysisResult, setanalysisResult] = useState(null)

    // Extracting image url from the uploaded file 
    const generateImgUrl = async () => {
        try {
            const formData = new FormData()
            formData.append('image', food)

            const response = await axios.post(
                `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMG_API}`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            )
            const url = response.data.data.medium.url
            console.log(url)
            return url
        } catch (err) {
            console.error("Upload failed:", err.response?.data || err.message)
            setError("Image upload failed. Please try again.")
            throw err
        }
    }

    // Food contents analysis from uploaded image
    const getFoodContents = async () => {
        if (!food) {
            setError("Please select an image first")
            return
        }
        setIsContentFetching(true)
        try {
            const foodUrl = await generateImgUrl()
            console.log("From ai: ", foodUrl)

            const response = await axios.post(
                'https://api.groq.com/openai/v1/chat/completions',
                {
                    model: "meta-llama/llama-4-scout-17b-16e-instruct",
                    messages: [{
                        role: "user",
                        content: [
                            {
                                type: "text",
                                text: "Analyze this food image and return ONLY a JSON object only with nutritional information including calories(strictly in cal), carbs(strictly in g), fat(strictly in g), protein(strictly in g), water (strictly in L). Give approximate values of the nutritients in mentioned units, no other words should be there. If this is not a food image, return { error: 'Not a food image' }."
                            },
                            {
                                type: "image_url",
                                image_url: {
                                    url: foodUrl
                                }
                            }
                        ]
                    }],
                    temperature: 0.5,
                    max_completion_tokens: 1024,
                    top_p: 1,
                    stream: false,
                    response_format: { type: "json_object" }
                },
                {
                    headers: {
                        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_GORQ_API}`,
                        'Content-Type': 'application/json'
                    }
                }
            );
            const responseText = response.data.choices?.[0].message.content
            // Clean the response to extract just the JSON portion
            const jsonStart = responseText.indexOf('{');
            const jsonEnd = responseText.lastIndexOf('}') + 1;
            const jsonString = responseText.slice(jsonStart, jsonEnd);

            // Parse the JSON
            const foodData = JSON.parse(jsonString)
            console.log(foodData)
            return foodData

        } catch (err) {
            console.error("Verification failed:", err)
            return null
        } finally {
            setIsContentFetching(false)
        }
    }

    // File uploadation handle
    const onChangeHandler = (e) => {
        const file = e.target.files?.[0]
        if (file) {
            const localUrl = URL.createObjectURL(file)
            setFood(file)
            setFoodUrl(localUrl)
            setError(null)
        }
    }

    // Get detailed analysis based on the weather condition
    const getDetailedAnalysis = async (fcs) => {
        setIsAnalysing(true)
        try {
            const weatherData = await weatherCurrentData()
            const prompt = `
            **Today's Weather**
            temparature: ${Math.round(weatherData.main?.temp)}°C
            feels like: ${Math.round(weatherData?.main?.feels_like)}°C
            humidity: ${weatherData?.main?.humidity}%
            Wind: ${weatherData?.wind?.speed} m/s
            Pressure: ${weatherData?.main?.pressure} hPa
            location: ${weatherData?.name}, ${weatherData?.sys?.country}

            **The food contains**
            calories: ${fcs.calories}cal
            carbs: ${fcs.carbs}g
            fat: ${fcs.fat}g
            protein: ${fcs.protein}g
            water: ${fcs.water}L
    
            ANALYSE THE IF IT IS A GOOD FIT FOR TODAY IN CONSIDERATION WITH THE WEATHER CONDITION. GIVE YOUR RESPONSE IN THE FOLLOWING FORMAT.

            **FORMAT**
            {
                stat: ok / healthy / unhealthy (depending on the weather determine the state of the food)
                percentage: PERCENTAGE_OF_GOOD_FITTING_FOR_TODAY
                reason: CONSISE_EXPLANATION_WHY_IT_IS_A_GOOD_OR_BAD_FIT_FOR_TODAY (if stat is ok, highlight both good and bad effects, if it is healthy highlight only good effects, otherwise highlight only bad effects)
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

            // Json parse
            const analysisR = JSON.parse(jsonString)
            console.log(analysisR)
            return analysisR

        } catch (error) {
            console.log(error)
            return null
        } finally {
            setIsAnalysing(false)
        }
    }

    const foodAnalysis = async () => {
        setIsUploading(true)
        try {
            const fcs = await getFoodContents()
            setfoodContents(fcs)
            if (!fcs) {
                setError("Failed to process food. Please try again later.")
                return
            }
            if (fcs?.error) {
                setError(fcs.error)
                return
            }

            const analyse = await getDetailedAnalysis(fcs)
            setanalysisResult(analyse)
            if (!analyse) {
                setError("Failed to analyse food. Please try again later.")
                return
            }
        } catch (error) {
            setError(error)
            console.log(error)
        } finally {
            setIsUploading(false)
        }
    }




    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-6">
            {/* Header with Back Button */}
            <header className="max-w-4xl mx-auto flex items-center justify-between mb-8">
                <Link href='/suggestions'>
                    <Button variant="ghost" className="flex items-center gap-2">
                        <ArrowLeft className="h-4 w-4" />
                        Back to Suggestions
                    </Button>
                </Link>
            </header>

            {/* Main Content Area */}
            <main className="max-w-4xl mx-auto">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center p-4 bg-blue-100 rounded-full mb-4">
                        <HeartPlusIcon className="h-8 w-8 text-blue-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">
                        Your AI-Powered Food Analyser
                    </h1>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Upload your food and get personalized recommendations based on current conditions
                    </p>
                </div>

                <div className="bg-white/80 backdrop-blur-sm rounded-xl p-8 shadow-lg max-w-2xl mx-auto mb-5">
                    <div className="flex flex-col items-center justify-between gap-6">
                        <div className="flex items-center flex-col gap-4">
                            <div className="bg-blue-100 p-3 rounded-full">
                                <CameraIcon className="h-8 w-8 text-blue-600" />
                            </div>
                            <div className="flex flex-col gap-2 items-center">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    Upload your food image here
                                </h3>
                                <input
                                    type='file'
                                    accept='image/*'
                                    onChange={onChangeHandler}
                                    className="block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-md file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-blue-50 file:text-blue-700
                                    hover:file:bg-blue-100"
                                />
                                {error && <p className="text-red-500 text-sm">{error}</p>}
                                {isContentFetching && <p className="text-blue-500 text-sm">Scaning the food...</p>}
                                {isAnalysing && <p className="text-green-500 text-sm">Analysing the food...</p>}
                                {
                                    foodUrl && (
                                        <div className='w-1/3 h-15 mb-5 mgt-2'>
                                            <Image
                                                width={200}
                                                height={15}
                                                src={foodUrl}
                                                alt="Image Uploaded"
                                                className="object-cover w-full h-20"
                                            />
                                        </div>
                                    )
                                }
                            </div>
                        </div>

                        <Button
                            className="gap-2 bg-blue-600 hover:bg-blue-700"
                            onClick={foodAnalysis}
                            disabled={isUploading || !food}
                        >
                            {isUploading ? "Processing..." : "Verify"}
                            <Verified className="h-4 w-4" />
                        </Button>

                    </div>
                </div>
                <div className="w-full">
                    <div className='grid grid-cols-1 mx-auto gap-5'>
                        {
                            isContentFetching ? <CardLoader /> : (foodContents && !foodContents.error) && (
                                <Content foodData={foodContents} />
                            )
                        }
                        {
                            isAnalysing ? <CardLoader /> : analysisResult && (
                                <Summary data={analysisResult} />
                            )
                        }
                    </div>
                </div>
            </main>
        </div>
    )
}

export default FoodVerify