import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

export async function POST(request) {
  try {
    const { text, voiceId = 'JBFqnCBsd6RMkjVDRZzb' } = await request.json();
    
    const elevenlabs = new ElevenLabsClient({
      apiKey: process.env.ELEVENLABS_API_KEY
    });

    const audio = await elevenlabs.textToSpeech.convert(voiceId, {
      text,
      modelId: 'eleven_multilingual_v2',
      outputFormat: 'mp3_44100_128',
    });

    return new Response(audio, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });
  } catch (error) {
    console.error('Text-to-speech error:', error);
    return Response.json(
      { error: error.message || 'Text-to-speech conversion failed' },
      { status: 500 }
    );
  }
}