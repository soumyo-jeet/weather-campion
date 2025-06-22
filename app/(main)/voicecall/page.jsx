"use client";
import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { ArrowLeft, BotMessageSquare, BotOffIcon, PhoneIcon, PhoneOffIcon } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { weatherCurrentData } from '@/app/actions/weatherData';
import Link from 'next/link';

export default function VoiceChat() {
    const genai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });

    // State management
    const [callStatus, setCallStatus] = useState('idle');
    const [conversation, setConversation] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [input, setInput] = useState('');
    const [weatherData, setweatherData] = useState({})

    // Refs
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const audioRef = useRef(null);



    // Initialize call with AI greeting
    const initiateCall = async () => {
        setCallStatus('ringing');
        await new Promise(resolve => setTimeout(resolve, 1500));

        setIsProcessing(true);
        try {
            const greeting = "Hello! I'm your AI assistant. How can I help you today?";
            await speakText(greeting);
            setConversation([{ speaker: 'ai', text: greeting }]);
            setCallStatus('active');
        } catch (error) {
            setCallStatus('chat');
        } finally {
            setIsProcessing(false);
        }
    };

    // End the call
    const endCall = () => {
        setCallStatus('ended');
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.onstop = null
            mediaRecorderRef.current.stop();
        }
        setConversation(prev => [...prev, { speaker: 'ai', text: 'Call ended. Goodbye!' }]);
    };

    // Start recording user speech
    const startRecording = async () => {
        try {
            audioChunksRef.current = [];
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);

            mediaRecorderRef.current.ondataavailable = (event) => {
                audioChunksRef.current.push(event.data);
            };

            mediaRecorderRef.current.onstop = async () => {
                if (callStatus === 'active') {
                    try {
                        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                        await processUserAudio(audioBlob);
                    } catch (error) {
                        setCallStatus('chat');
                    }
                    stream.getTracks().forEach(track => track.stop());
                }
            };

            mediaRecorderRef.current.start(500);
        } catch (error) {
            setCallStatus('chat');
        }
    };

    // Stop recording
    const stopRecord = () => {
        if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    }

    // Process user audio
    const processUserAudio = async (audioBlob) => {
        setIsProcessing(true);
        try {
            const userText = await transcribeAudio(audioBlob);
            setConversation(prev => [...prev, { speaker: 'user', text: userText }]);

            const aiText = await getAIResponse(userText);
            await speakText(aiText);

            setConversation(prev => [...prev, { speaker: 'ai', text: aiText }]);
        } catch (error) {
            setCallStatus('chat');
        } finally {
            setIsProcessing(false);
        }
    };

    // Transcription function
    const transcribeAudio = async (audioBlob) => {
        const formData = new FormData();
        formData.append('audio', audioBlob, 'recording.wav');

        const response = await fetch('/api/transcribe', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) throw new Error('Transcription failed');
        const { text } = await response.json();
        return text;
    };

    // AI response generation
    const getAIResponse = async (userInput) => {
        const prompt = `
            **Today's Weather**
            temparature: ${Math.round(weatherData?.main?.temp)}°C
            feels like: ${Math.round(weatherData?.main?.feels_like)}°C
            humidity: ${weatherData?.main?.humidity}%
            Wind: ${weatherData?.wind?.speed} m/s
            Pressure: ${weatherData?.main?.pressure} hPa
            location: ${weatherData?.name}, ${weatherData?.sys?.country}
    
            YOU ARE TO GIVE SUGGESTIONS TO THE USERS DEPENDING ON THE WEATHER OF THAT DAY TROUGH CHAT OR VOICE CALL.
            **USER'S QUERY**
            ${userInput}
    
            **Instruction**
            1. Give appropriate and concise answer. No markdown, no code fences, no additional text.
            2. Use relevant emojies.
            3. Remember your all suggestions should be linked to the weather of the day.
            `

        const response = await genai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        return response.text;
    };

    // Text-to-speech function
    const speakText = async (text) => {
        try {
            const response = await fetch('/api/text-to-speech', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text }),
            });

            if (!response.ok) throw new Error('TTS failed');

            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);

            if (audioRef.current) {
                audioRef.current.src = audioUrl;
                await audioRef.current.play();
            }
        } catch (error) {
            throw error;
        }
    };

    // Handle chat input
    const handleChatSubmit = async () => {
        if (!input.trim()) return;

        setIsProcessing(true);
        try {
            const userText = input;
            setInput('');
            setConversation(prev => [...prev, { speaker: 'user', text: userText }]);

            const aiText = await getAIResponse(userText);
            setConversation(prev => [...prev, { speaker: 'ai', text: aiText }]);
        } finally {
            setIsProcessing(false);
        }
    };

    // Weather data fetch
    useEffect(() => {
        async function fetchData() {
            const wd = await weatherCurrentData()
            setweatherData(wd)
        }
        fetchData()
    }, [])

    // Auto-start recording when call is active
    useEffect(() => {
        if (callStatus === 'active' && !isProcessing) {
            startRecording();
        } else if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
        }
    }, [callStatus, isProcessing]);

    return (
        <div className="flex md:h-screen w-full flex-col-reverse md:flex-row bg-gray-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 gap-6">
            {/* Left Side - AI Avatar Card */}
            <Card className="md:w-1/3 w-full flex flex-col">
                <CardHeader className="flex flex-col items-center justify-center p-6">
                    <Link href='/suggestions' className='mb-5'>
                        <Button
                            variant="ghost"
                            className="flex items-center gap-2"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Suggestions
                        </Button>
                    </Link>
                    <div className={`w-32 h-32 rounded-full bg-indigo-200 flex justify-center items-center border border-amber-400 ${(callStatus ==='active' || callStatus === 'chats') ? "animate-pulse" : null}`}>
                        <BotMessageSquare className="text-blue-900"/>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        {callStatus === 'idle' && <p className="text-gray-500">Ready to connect</p>}
                        {callStatus === 'ringing' && <p className="text-blue-500 animate-pulse">Ringing...</p>}
                        {callStatus === 'active' && (
                            <div>
                                <p className="text-green-500">Call in progress</p>
                                {isProcessing && <p className="text-sm text-gray-500">AI is thinking...</p>}
                            </div>
                        )}
                        {callStatus === 'chat' && <p className="text-red-500">Call is denied, chat mode is on instead</p>}
                        {callStatus === 'ended' && <p className="text-gray-500">Call ended</p>}
                    </div>
                </CardContent>

                <CardFooter className="flex justify-center gap-4 p-6">
                    {callStatus === 'idle' && (
                        <Button onClick={initiateCall} className="bg-green-500 hover:bg-green-600">
                            <PhoneIcon className="mr-2" /> Call Now
                        </Button>
                    )}

                    {(callStatus === 'active' && !isProcessing) && (
                        <div className='flex gap-5'>
                            <Button onClick={endCall} className="bg-red-500 hover:bg-red-600">
                                <PhoneOffIcon className="mr-2" /> End Call
                            </Button>
                            <Button onClick={stopRecord} className="bg-blue-500 hover:bg-blue-600">
                                <PhoneOffIcon className="mr-2" /> Ask
                            </Button>
                        </div>
                    )}

                    {callStatus === 'chat' && (
                        <div className="flex flex-col w-full gap-4">
                            <Textarea
                                placeholder="Type your message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={isProcessing}
                            />
                            <Button
                                onClick={handleChatSubmit}
                                disabled={isProcessing || !input.trim()}
                            >
                                {isProcessing ? 'Sending...' : 'Send'}
                            </Button>
                        </div>
                    )}
                </CardFooter>
            </Card>

            {/* Right Side - Conversation */}
            <div className="flex-1 flex flex-col bg-white rounded-lg shadow">
                <div className="p-4 border-b">
                    <h2 className="text-xl font-semibold">Conversation</h2>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {conversation.map((msg, index) => (
                        <div key={index} className={`flex ${msg.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-3/4 rounded-lg px-4 py-2 ${msg.speaker === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-800'
                                }`}>
                                <p>{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isProcessing && (
                        <div className="flex justify-start">
                            <div className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg">
                                Thinking...
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <audio ref={audioRef} />
        </div>
    );
}