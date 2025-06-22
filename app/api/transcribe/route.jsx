import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(req) {
  const formData = await req.formData();
  const audioBlob = formData.get('audio');
  
  try {
    const elevenlabs = new ElevenLabsClient({
      apiKey: process.env.ELEVENLABS_API_KEY
    });

    const result = await elevenlabs.speechToText.convert({
      file: audioBlob,
      modelId: "scribe_v1",
      languageCode: "eng"
    });
    console.log(result)

    return Response.json({ text: result.text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}