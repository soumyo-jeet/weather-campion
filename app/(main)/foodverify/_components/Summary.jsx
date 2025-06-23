import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCheckIcon, CheckCircle2Icon, VerifiedIcon, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import React from 'react'

function Summary({ data }) {
    return (
        <Card className="bg-white/90 backdrop-blur-sm border-amber-400">
            <CardHeader>
                {
                    data?.stat === 'healthy' && (
                        <CardTitle className="flex items-center gap-2 text-lg text-green-500">
                            <CheckCircle2Icon className="h-5 w-5 text-green-500" />
                            The food is {data.stat}.
                        </CardTitle>
                    )
                }
                {
                    data?.stat === 'unhealthy' && (
                        <CardTitle className="flex items-center gap-2 text-lg text-red-500">
                            <XCircle className="h-5 w-5 text-red-500" />
                            The food is {data.stat}.
                        </CardTitle>
                    )
                }
                {
                    data?.stat === 'ok' && (
                        <CardTitle className="flex items-center gap-2 text-lg text-blue-900">
                            <CheckCheckIcon className="h-5 w-5 text-blue-900" />
                            The food is {data.stat}.
                        </CardTitle>
                    )
                }
            </CardHeader>



            {
                data ?

                    <CardContent className="grid gap-6">

                        {/* Activity Sections */}
                        <div className="space-y-2">
                            <div className='w-full h-1.5 rounded-full bg-indigo-200 overflow-hidden'>
                                <motion.div
                                    initial={{opacity:0, width:0}}
                                    whileInView={{opacity:1, width: `${data.percentage}%`}}
                                    transition={{duration: 0.5}}
                                    className={`h-full rounded-full ${data.percentage >= 50 ? 'bg-green-500' : 'bg-red-500' }`}

                                >
                                </motion.div>
                            </div>
                            <div className='text-left'>
                                <p className="text-gray-500">
                                    *It is <span className='text-indigo-600 font-bold'>{data.percentage}%</span> fit for today.
                                </p>
                            </div>
                        </div>

                        {/* Health Tip */}
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                            <p className="text-sm italic text-purple-700">
                                <span className="font-medium">Analysis summary: </span>
                                {data.reason}
                            </p>
                        </div>
                    </CardContent>

                    : <div className='flex justify-center w-full text-indigo-500 animate-pulse'>Loading...</div>
            }
        </Card>
    )
}

export default Summary