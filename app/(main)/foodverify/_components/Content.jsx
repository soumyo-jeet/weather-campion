import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Droplet, Flame, GlassWater, HeartPulse, IceCreamBowlIcon, Wheat } from 'lucide-react'
import React from 'react'

function Content({foodData}) {
    return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                    <IceCreamBowlIcon className="h-5 w-5 text-indigo-900" />
                    This food contains
                </CardTitle>
            </CardHeader>


            {
                foodData ?
                    <CardContent>
                        {/* Nutrition Summary */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                            <div className="flex items-center gap-2">
                                <Flame className="h-4 w-4 text-orange-500" />
                                <div>
                                    <p className="text-sm font-medium">Calories</p>
                                    <p className="text-lg font-bold">{foodData.calories}cal</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Wheat className="h-4 w-4 text-green-500" />
                                <div>
                                    <p className="text-sm font-medium">Proteins</p>
                                    <p className="text-lg font-bold">{foodData.protein}g</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Wheat className="h-4 w-4 text-amber-600" />
                                <div>
                                    <p className="text-sm font-medium">Carbs</p>
                                    <p className="text-lg font-bold">{foodData.carbs}g</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Droplet className="h-4 w-4 text-blue-500" />
                                <div>
                                    <p className="text-sm font-medium">Fats</p>
                                    <p className="text-lg font-bold">{foodData.fat}g</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <GlassWater className="h-4 w-4 text-cyan-500" />
                                <div>
                                    <p className="text-sm font-medium">Water</p>
                                    <p className="text-lg font-bold">{foodData.water}g</p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    : <div className='flex justify-center w-full text-indigo-500 animate-pulse'>Loading...</div>
            }
        </Card>
    )
}

export default Content